/* Strength Lab browser entry point. Read this after README.md and docs/ARCHITECTURE.md.
 * This file connects screens and user actions to the small modules loaded in index.html.
 * E = movement/progression engine; Q = workout coach; N = notebook; T = timer.
 * State is the saved training record. Draft is an unfinished workout, not completed work.
 * Changes must go through the storage transaction helpers below: writing only one of
 * state/draft could otherwise credit a workout twice or lose an interrupted workout.
 * Rendering and ticking a timer must never manufacture completed repetitions.
 */
/* Strength Lab v33. All training data stays in the browser. */
"use strict";
const Y = window.StrengthYinYoga,
  I = window.StrengthIntroduction,
  X = window.StrengthComplexes,
  Q = window.StrengthCoach,
  C = Q.calendar(window.RollingCalendar),
  E = window.StrengthEngine,
  T = window.SessionTimer,
  N = Q.notebook(window.TrainingNotebook),
  Learning = window.StrengthLearn.create(window.StrengthEngine, window.MovementInstruction),
  P = window.TrainingSettings,
  KEY = "sl-dev-preview-data-v33",
  DRAFT = "sl-dev-preview-draft-v33",
  JOURNAL = "sl-dev-preview-transaction-v33";
const $ = (s) => document.querySelector(s),
  esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
const today = () => new Date().toLocaleDateString("sv-SE");
const fresh = () => ({
  version: 33,
  defaultMinutes: 45,
  sessions: [],
  weights: {},
  equipment: { kb: [], pairs: [], club: [], clubPairs: [] },
  nextWeights: {},
  trainingPreferences: { daysPerWeek: 3 },
  introduction: { version: 1, status: "active", started: today(), visits: [], trials: [] },
  created: today(),
});
let storageRecoveryIssue = false,
  recoverySnapshot = null,
  storageReady = false,
  storageWritable = false,
  storageConflict = false,
  storageLockUnavailable = false,
  storageExpected = null;
function read(k, f) {
  try {
    const raw = recoverySnapshot
      ? k === KEY
        ? recoverySnapshot.state
        : k === DRAFT
          ? recoverySnapshot.draft
          : localStorage.getItem(k)
      : localStorage.getItem(k);
    const v = JSON.parse(raw);
    if (k === DRAFT && v?.guided && !T.validateGuided(v.guided))
      throw Error("Invalid saved guided timer");
    return v && typeof v === "object"
      ? k === KEY && Array.isArray(v.sessions)
        ? window.TrainingJournal.unpackState(v)
        : v
      : f;
  } catch (error) {
    if (k === KEY || k === DRAFT) {
      storageRecoveryIssue = true;
      try {
        recoverySnapshot ??= {
          version: 1,
          state: localStorage.getItem(KEY),
          draft: localStorage.getItem(DRAFT),
        };
      } catch {}
    }
    return f;
  }
}
let state = read(KEY, fresh());
if (state.version !== 33 || !Array.isArray(state.sessions)) state = fresh();
state.nextWeights = state.nextWeights || {};
state.defaultMinutes = Number(state.defaultMinutes) || 45;
state.deferredIds = Array.isArray(state.deferredIds) ? state.deferredIds : [];
let todayMinutes = state.defaultMinutes;
let draft = read(DRAFT, null),
  tab = "today",
  readiness = E.readinessFor(state, today()),
  phase = "warmup",
  timerEnd = 0,
  timerInterval = null,
  search = "",
  sourceData = null,
  sourceCache = {},
  openSource = null,
  searchFull = false,
  fullMatches = null;
let selectedWorkout = 0,
  cyclePage = 0,
  finishPanel = false,
  historyEdit = null,
  historyView = null,
  correctionNotice = "";
let notebookVisibleRows = 60,
  movementVisibleRows = 60;
let historyDateFrom = "",
  historyDateTo = "",
  historyRangePreset = "all";
let selectedDate = today(),
  weekStart = C.monday(today()),
  activityEdit = null;
const openEditors = new Set(),
  panelState = new Map();
let focusExpanded = false;
let trainOverview = true;
// Viewing the introduction is navigation only; recorded trials live in state.
let introductionWorkoutOpen = false;
let storageAccessRetrying = false;
const newIdentity = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
// A browser-managed lock owns writes for this page's lifetime, including recovery.
// Other tabs can read/export; they must close the writer and reload to edit.
function storageNotice() {
  if (storageConflict)
    return "Saved data changed outside this tab. Editing is blocked to protect newer history. Export any unsaved work, then close other Strength Lab tabs and reload.";
  if (storageLockUnavailable)
    return "This browser cannot safely coordinate saved writes. Use a current browser over HTTPS or localhost. Reading and export remain available.";
  if (!storageWritable)
    return "Another browser tab or installed app window has editing access. This copy is read-only. Close the other copy, then tap Try editing again to load the latest saved data.";
  return "";
}
// Read and validate stored records before the UI is allowed to save.
function loadTrainingSnapshot() {
  if (!storageWritable) {
    recoverySnapshot = null;
    try {
      const journal = window.TrainingJournal.decode(localStorage.getItem(JOURNAL));
      if (journal) recoverySnapshot = journal;
    } catch {}
  }
  state = read(KEY, fresh());
  if (state.version !== 33 || !Array.isArray(state.sessions)) state = fresh();
  state.nextWeights = state.nextWeights || {};
  state.defaultMinutes = Number(state.defaultMinutes) || 45;
  state.deferredIds = Array.isArray(state.deferredIds) ? state.deferredIds : [];
  todayMinutes = state.defaultMinutes;
  draft = read(DRAFT, null);
  syncTrainingControls();
  try {
    storageExpected = { state: localStorage.getItem(KEY), draft: localStorage.getItem(DRAFT) };
  } catch {
    storageRecoveryIssue = true;
  }
}
function checkWriter() {
  if (!storageReady || !storageWritable || storageConflict || storageRecoveryIssue) {
    alert(
      storageRecoveryIssue
        ? "Storage recovery is pending; saved writes are blocked."
        : storageNotice() || "Training storage is still loading.",
    );
    return false;
  }
  try {
    if (
      storageExpected &&
      (localStorage.getItem(KEY) !== storageExpected.state ||
        localStorage.getItem(DRAFT) !== storageExpected.draft ||
        localStorage.getItem(JOURNAL) !== null)
    ) {
      storageConflict = true;
      alert(storageNotice());
      render();
      return false;
    }
  } catch {
    alert("Could not check saved data. No write was attempted; export a backup before closing.");
    return false;
  }
  return true;
}
function rememberStorage() {
  storageExpected = { state: localStorage.getItem(KEY), draft: localStorage.getItem(DRAFT) };
}
async function initializeStorage() {
  const ready = () => {
    loadTrainingSnapshot();
    recoverMobilityCheckpoint();
    storageReady = true;
    if (storageWritable && !storageConflict && !storageRecoveryIssue) recoverSimpleTimer();
    render();
  };
  if (!navigator.locks?.request) {
    storageLockUnavailable = true;
    ready();
    return;
  }
  try {
    await navigator.locks.request(
      "sl-dev-preview-v33-writer",
      { mode: "exclusive", ifAvailable: true },
      async (lock) => {
        if (!lock) {
          // Never roll back another tab's in-flight transaction; read its prior snapshot.
          try {
            const journal = window.TrainingJournal.decode(localStorage.getItem(JOURNAL));
            if (journal) recoverySnapshot = journal;
          } catch {}
          ready();
          return;
        }
        storageWritable = true;
        // A retry can arrive with an older read-only fallback snapshot. Once the
        // lock is ours, recover/read the current stored pair, never that fallback.
        recoverySnapshot = null;
        recoverTrainingStorage();
        ready();
        await new Promise(() => {}); // Released by the browser when the page is destroyed.
      },
    );
  } catch {
    storageWritable = false;
    storageLockUnavailable = true;
    ready();
  }
}
// An unfinished journal is rolled back before loading state on the next page load.
function restoreTrainingPair(previous) {
  for (const [key, value] of [
    [KEY, previous.state],
    [DRAFT, previous.draft],
  ]) {
    if (localStorage.getItem(key) === value) continue;
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
}
function recoverTrainingStorage() {
  try {
    const raw = localStorage.getItem(JOURNAL);
    if (raw === null) return;
    const previous = window.TrainingJournal.decode(raw);
    recoverySnapshot = previous;
    restoreTrainingPair(previous);
    localStorage.removeItem(JOURNAL);
    recoverySnapshot = null;
  } catch {
    storageRecoveryIssue = true;
    alert(
      "Storage recovery could not finish. Saved data has not been discarded. Writes are blocked; keep this page open and export a backup before closing.",
    );
  }
}
// Commit state and draft together with a rollback journal; never partially save earned work.
function persistTraining(nextState, nextDraft) {
  if (!checkWriter()) return false;
  let previous,
    journalWritten = false;
  try {
    previous = { version: 1, state: localStorage.getItem(KEY), draft: localStorage.getItem(DRAFT) };
    localStorage.setItem(JOURNAL, window.TrainingJournal.encode(previous));
    journalWritten = true;
    localStorage.setItem(KEY, JSON.stringify(window.TrainingJournal.packState(nextState)));
    if (nextDraft) localStorage.setItem(DRAFT, JSON.stringify(nextDraft));
    else localStorage.removeItem(DRAFT);
    localStorage.removeItem(JOURNAL);
    rememberStorage();
    return true;
  } catch {
    let restored = true;
    if (journalWritten) {
      try {
        restoreTrainingPair(previous);
        localStorage.removeItem(JOURNAL);
      } catch {
        restored = false;
        storageRecoveryIssue = true;
        recoverySnapshot = previous;
      }
    }
    alert(
      restored
        ? "Could not save both training data and draft. Previous saved data was preserved; keep this page open and export a backup."
        : "Storage failed and recovery is pending. Saved writes are blocked; keep this page open and export a backup before closing.",
    );
    return false;
  }
}
function save() {
  const saved = persistTraining(state, draft);
  if (!saved && storageExpected) {
    try {
      state = JSON.parse(storageExpected.state) || fresh();
    } catch {}
  }
  return saved;
}
function saveDraft() {
  if (!checkWriter()) return false;
  try {
    if (draft) localStorage.setItem(DRAFT, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT);
    rememberStorage();
    return true;
  } catch {
    alert("Could not save the workout draft. Export your data before closing this page.");
    return false;
  }
}
// Every shared control reads the saved snapshot; local aliases are display caches only.
function syncTrainingControls() {
  todayMinutes = state.defaultMinutes;
  readiness = E.readinessFor(state, today());
  if (
    state.intervalPreferences &&
    Object.keys(state.intervalPreferences).some(
      (key) => simpleTimer[key] !== state.intervalPreferences[key],
    )
  ) {
    Object.assign(simpleTimer, state.intervalPreferences, {
      index: 0,
      running: false,
      editing: true,
    });
    delete simpleTimer.endAt;
    simpleTimer.remaining = simpleSequence()[0]?.seconds || 0;
  }
}
function commitSharedPreferences(next, renderNow = true) {
  E.timeBudget(next.defaultMinutes);
  E.validateProgramming(next);
  if (!persistTraining(next, draft)) return false;
  state = next;
  syncTrainingControls();
  if (renderNow) render();
  return true;
}
function durationOptions(compact = false) {
  return [...new Set([30, 45, 60, state.defaultMinutes])]
    .sort((a, b) => a - b)
    .map(
      (n) =>
        `<option value="${n}" aria-label="${n} minutes" ${state.defaultMinutes === n ? "selected" : ""}>${compact ? `${n}m` : durationLabel(n)}</option>`,
    )
    .join("");
}
function readinessOptions(compact = false) {
  return [
    ["normal", "Normal"],
    ["low", "Pretty beat"],
    ["great", "Feeling great"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}" ${readiness === v ? "selected" : ""}>${compact ? { normal: "Ready", low: "Low", great: "Great" }[v] : label}</option>`,
    )
    .join("");
}
function pacingOptions() {
  return T.MODES.map(
    (mode) =>
      `<option value="${mode}" ${(state.timerMode || "manual") === mode ? "selected" : ""}>${mode[0].toUpperCase() + mode.slice(1)}</option>`,
  ).join("");
}
function saveStyleFrom(prefix) {
  if (draft) throw Error("Finish or discard your current workout before changing workout style");
  const train = prefix === "train",
    next = P.style(state, {
      focus: $(train ? "#train-style-focus" : "#training-focus").value,
      variety: $(train ? "#train-style-variety" : "#training-variety").value,
      conditioning: $(train ? "#train-style-conditioning" : "#training-conditioning").checked,
      skillSessions: $(train ? "#train-style-skill" : "#training-skill-days").checked,
    });
  return commitSharedPreferences(next);
}
function changeSharedControl(id, value) {
  try {
    if (!checkWriter()) {
      render();
      return;
    }
    if (["today-minutes", "today-readiness", "settings-readiness"].includes(id) && draft)
      throw Error("Finish or discard the active workout before changing its target or readiness");
    const next =
      id === "today-minutes"
        ? P.schedule(state, { minutes: Number(value) })
        : id === "train-timer-mode"
          ? { ...state, timerMode: value }
          : P.forToday(state, value, today());
    if (!commitSharedPreferences(next)) render();
  } catch (error) {
    alert("Cannot update training preference: " + error.message);
    render();
  }
}
// Ask the active coach for today's prescription; merely viewing it earns nothing.
function currentPlan() {
  if (draft) return draft.plan;
  if (I.active(state)) return I.plan(state, today(), todayMinutes);
  if (tab === "today") {
    const next = C.project(state, today(), undefined, {
      minutes: todayMinutes,
      readiness,
      limit: 1,
    })[0];
    if (next?.date !== today() && next?.plan?.items.length) return next.plan;
  }
  return E.plan(state, { readiness, minutes: todayMinutes });
}
// Interval pacing uses wall-clock deadlines; logging remains independent.
function activeTimer() {
  return draft?.clock || null;
}
function changeTimer(mutate) {
  if (!checkWriter() || !draft) return false;
  const previousClock = draft.clock ? JSON.parse(JSON.stringify(draft.clock)) : draft.clock;
  mutate();
  if (!saveDraft()) {
    draft.clock = previousClock;
    updateTimer();
    return false;
  }
  updateTimer();
  return true;
}
function timer(seconds, label = "Rest") {
  changeTimer(() => T.custom(draft, seconds, label, Date.now(), true));
}
function timerRemaining(c) {
  return T.remaining(c);
}
function pauseTimer() {
  changeTimer(() => T.pause(draft));
}
function resumeTimer() {
  changeTimer(() => T.resume(draft));
}
function clearTimer() {
  if (!checkWriter() || !draft) return;
  const previousClock = draft.clock;
  draft.clock = null;
  if (!saveDraft()) {
    draft.clock = previousClock;
    updateTimer();
    return;
  }
  clearInterval(timerInterval);
  updateTimer();
}
function formatTime(sec) {
  sec = Math.ceil(Math.max(0, sec));
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}
let timerPanelOpen = false;
const SIMPLE_TIMER_KEY = "sl-preview-interval-timer-v1";
function readSimpleTimer() {
  const defaults = {
    prepare: 10,
    work: 20,
    rest: 10,
    sets: 8,
    index: 0,
    remaining: 10,
    running: false,
    editing: true,
  };
  try {
    const v = JSON.parse(localStorage.getItem(SIMPLE_TIMER_KEY));
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const next = { ...defaults, ...v };
      for (const key of ["prepare", "work", "rest", "sets"])
        if (
          !Number.isInteger(next[key]) ||
          next[key] < (key === "sets" ? 1 : 0) ||
          next[key] > (key === "sets" ? 100 : 3600)
        )
          next[key] = defaults[key];
      if (!Number.isInteger(next.index) || next.index < 0 || next.index > next.sets * 2)
        next.index = 0;
      if (!Number.isFinite(next.remaining) || next.remaining < 0 || next.remaining > 3600)
        next.remaining = next.prepare;
      // Reload pauses playback, but must not refill a running interval. Freeze
      // its remaining time without advancing into rounds nobody reported doing.
      if (next.running === true && Number.isFinite(next.endAt))
        next.remaining = Math.min(
          next.remaining,
          Math.max(0, Math.ceil((next.endAt - Date.now()) / 1000)),
        );
      if (typeof next.editing !== "boolean") next.editing = true;
      return next;
    }
  } catch {}
  return defaults;
}

let simpleTimer = readSimpleTimer();
let simpleTimerExpanded = false;
// A reload never silently resumes an interval; playback requires an explicit press.
simpleTimer.running = false;
delete simpleTimer.endAt;
function simpleSequence() {
  const t = simpleTimer,
    q = [{ phase: "PREPARE", seconds: t.prepare, set: 0 }];
  for (let i = 1; i <= t.sets; i++) {
    q.push({ phase: "WORK", seconds: t.work, set: i });
    if (i < t.sets) q.push({ phase: "REST", seconds: t.rest, set: i });
  }
  return q.filter((x) => x.seconds > 0);
}
function simpleCurrent() {
  return (
    simpleSequence()[Math.min(simpleTimer.index, simpleSequence().length - 1)] || {
      phase: "READY",
      seconds: 0,
      set: 0,
    }
  );
}
function simpleRemaining() {
  return simpleTimer.running
    ? Math.max(0, Math.ceil((simpleTimer.endAt - Date.now()) / 1000))
    : simpleTimer.remaining;
}
function saveSimpleTimer() {
  try {
    localStorage.setItem(SIMPLE_TIMER_KEY, JSON.stringify(simpleTimer));
    return true;
  } catch {
    return false;
  }
}
function recoverSimpleTimer() {
  // Only the editing owner may freeze the shared interval snapshot. Re-read
  // after acquiring its lock so a previously read-only window cannot save stale
  // timer settings. Persisting the pause prevents a second reload consuming more
  // time while the recovered clock is visibly paused.
  simpleTimer = readSimpleTimer();
  const wasRunning = simpleTimer.running === true;
  simpleTimer.running = false;
  delete simpleTimer.endAt;
  syncTrainingControls();
  if (wasRunning) saveSimpleTimer();
}
function simpleMove(index) {
  const q = simpleSequence();
  simpleTimer.index = Math.max(0, Math.min(q.length - 1, index));
  simpleTimer.remaining = q[simpleTimer.index]?.seconds || 0;
  simpleTimer.running = false;
  delete simpleTimer.endAt;
  saveSimpleTimer();
}
function simpleTimerAction(action) {
  const t = simpleTimer,
    q = simpleSequence();
  if (
    q.length &&
    draft?.clock?.running &&
    (action === "start" || (action === "pause" && !t.running))
  ) {
    const previous = N.copy(draft.clock);
    T.pause(draft);
    if (!saveDraft()) {
      draft.clock = previous;
      return;
    }
  }
  if (action === "start") {
    t.index = 0;
    t.remaining = q[0]?.seconds || 0;
    t.editing = false;
    t.running = t.remaining > 0;
    if (t.running) {
      t.endAt = Date.now() + t.remaining * 1000;
      intervalSound(simpleCurrent().phase);
    } else delete t.endAt;
  } else if (action === "pause") {
    if (t.running) {
      t.remaining = simpleRemaining();
      t.running = false;
      delete t.endAt;
    } else if (t.remaining > 0) {
      t.running = true;
      t.endAt = Date.now() + t.remaining * 1000;
      intervalSound(simpleCurrent().phase);
    }
  } else if (action === "previous") {
    if (simpleRemaining() < simpleCurrent().seconds) simpleMove(t.index);
    else simpleMove(t.index - 1);
  } else if (action === "next") simpleMove(t.index + 1);
  else if (action === "add") {
    t.remaining = simpleRemaining() + 30;
    if (t.running) t.endAt = Date.now() + t.remaining * 1000;
  } else if (action === "edit") {
    t.remaining = simpleRemaining();
    t.running = false;
    t.editing = true;
    delete t.endAt;
  }
  saveSimpleTimer();
}
let intervalAudio = null;
function intervalSound(kind) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    intervalAudio ??= new Audio();
    if (intervalAudio.state === "suspended") intervalAudio.resume().catch(() => {});
    const notes =
      kind === "WORK"
        ? [880, 1100]
        : kind === "REST"
          ? [660, 520]
          : kind === "DONE"
            ? [880, 880, 1100]
            : [550];
    notes.forEach((hz, i) => {
      const osc = intervalAudio.createOscillator(),
        gain = intervalAudio.createGain(),
        at = intervalAudio.currentTime + i * 0.15;
      osc.type = "sine";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.13, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
      osc.connect(gain);
      gain.connect(intervalAudio.destination);
      osc.start(at);
      osc.stop(at + 0.13);
    });
  } catch {}
}
function simpleTimerTick() {
  if (!storageReady || !storageWritable || storageConflict || storageRecoveryIssue) return;
  if (simpleTimer.editing || !simpleTimer.running) return;
  let changed = false,
    now = Date.now(),
    q = simpleSequence();
  while (simpleTimer.running && now >= simpleTimer.endAt) {
    if (simpleTimer.index >= q.length - 1) {
      simpleTimer.running = false;
      simpleTimer.remaining = 0;
      intervalSound("DONE");
      break;
    }
    const previousEnd = simpleTimer.endAt;
    simpleTimer.index++;
    simpleTimer.remaining = q[simpleTimer.index].seconds;
    simpleTimer.endAt = previousEnd + simpleTimer.remaining * 1000;
    intervalSound(q[simpleTimer.index].phase);
    changed = true;
  }
  if (changed || !simpleTimer.running) {
    saveSimpleTimer();
    render();
    return;
  }
  const remaining = $("#timer-current-time");
  if (remaining) remaining.textContent = formatTime(simpleRemaining());
  const total = $("#timer-total-time");
  if (total)
    total.textContent =
      "Total remaining " +
      formatTime(
        simpleRemaining() + q.slice(simpleTimer.index + 1).reduce((a, x) => a + x.seconds, 0),
      );
}
function intervalEditorFields() {
  return `<div class="simple-timer-settings">${[
    ["prepare", "Prepare"],
    ["work", "Work"],
    ["rest", "Rest"],
    ["sets", "Sets"],
  ]
    .map(
      ([key, label]) =>
        `<label>${label}<input type="number" inputmode="numeric" min="${key === "sets" ? 1 : 0}" max="${key === "sets" ? 100 : 3600}" value="${simpleTimer[key]}" data-simple-timer-setting="${key}"></label>`,
    )
    .join("")}</div>`;
}
function orangeTimer(label, left, total, position, running, buttons, title = "Interval timer") {
  return `<details class="simple-timer-disclosure" open><summary>${esc(title)} · ${formatTime(left)}</summary><section class="card simple-timer simple-timer-active">${title === "Interval timer" ? '<button class="timer-settings-gear" data-simple-timer-action="edit" aria-label="Edit intervals" title="Edit intervals">⚙</button>' : ""}<div class="timer-active-readout"><strong id="timer-phase">${esc(label)}</strong><strong id="timer-current-time" role="timer">${formatTime(left)}</strong><span id="timer-set">${esc(position)}</span><span id="timer-total-time">Total remaining ${formatTime(total)}</span></div><div class="timer-navigation">${buttons}</div></section></details>`;
}
function namedTimer(holder, attribute, title) {
  const c = holder.clock,
    g = holder.guided,
    action = (name, label, text, disabled = false) =>
      `<button class="button secondary" ${attribute}="${name}" aria-label="${label}" ${disabled ? "disabled" : ""}>${text}</button>`;
  return orangeTimer(
    c.label,
    T.remaining(c),
    T.timeLeft(holder),
    g.completed ? "Complete" : "Step " + (g.index + 1) + " of " + g.steps.length,
    c.running,
    action("previous", "Previous movement / restart", "◀") +
      action("primary", c.running ? "Pause" : "Resume", c.running ? "Ⅱ" : "▶Ⅱ", g.completed) +
      action("next", "Next movement / side", "▶", g.completed) +
      action("add", "Add 30 seconds", "+30s"),
    title,
  );
}
function pauseCustomIntervals() {
  if (simpleTimer.running) {
    simpleTimer.remaining = simpleRemaining();
    simpleTimer.running = false;
    delete simpleTimer.endAt;
    saveSimpleTimer();
  }
}
function loadPreparation(kind) {
  const warm = kind === "warmup" ? N.warmupMovements(state, draft.plan, { now: today() }) : null,
    rows = warm
      ? warm.rows
      : draft.cooldownRows || N.cooldownMovements(state, draft.plan, { now: today() }).rows,
    steps = [];
  if (warm) {
    for (let round = 0; round < warm.rounds; round++)
      rows.forEach((row, i) =>
        steps.push({
          label: row.name + " · round " + (round + 1),
          seconds: row.seconds,
          group: "warmup-" + i,
          sides: 1,
          side: 0,
        }),
      );
  } else
    rows.forEach((row, i) => {
      for (let side = 0; side < (row.sides || 1); side++)
        steps.push({
          label:
            row.name + (row.sides === 2 ? (side === 0 ? " · first side" : " · other side") : ""),
          seconds: row.secondsPerSide,
          maxSeconds: row.maxSecondsPerSide,
          group: "cooldown-" + i,
          sides: row.sides || 1,
          side,
        });
    });
  pauseCustomIntervals();
  T.startGuided(draft, kind, steps);
  simpleTimerExpanded = true;
}
function timerControls(title = "Interval timer") {
  if (draft?.clock?.guided && draft.guided)
    return namedTimer(draft, "data-clock", draft.stage === "warmup" ? "Warmup" : "Cooldown");
  const t = simpleTimer,
    c = simpleCurrent(),
    q = simpleSequence(),
    left = simpleRemaining(),
    total = left + q.slice(t.index + 1).reduce((a, x) => a + x.seconds, 0);
  if (t.editing)
    return `<details class="simple-timer-disclosure" ${simpleTimerExpanded ? "open" : ""}><summary>Interval timer · Setup</summary><section class="card simple-timer">${intervalEditorFields()}<button class="button" data-simple-timer-action="start" ${q.length ? "" : "disabled"}>Start</button>${q.length ? "" : '<p class="small muted">Choose a positive interval before starting playback.</p>'}</section></details>`;
  return orangeTimer(
    I.active(state) && ["warmup", "cooldown"].includes(simpleTimer.introKind)
      ? simpleTimer.introKind.toUpperCase()
      : c.phase,
    left,
    total,
    c.phase === "PREPARE" ? "Get ready" : "Set " + c.set + " of " + t.sets,
    t.running,
    `<button class="button secondary" data-simple-timer-action="previous" aria-label="Restart interval or previous interval">◀</button><button class="button secondary" data-simple-timer-action="pause" aria-label="${t.running ? "Pause" : "Resume"}">${t.running ? "Ⅱ" : "▶Ⅱ"}</button><button class="button secondary" data-simple-timer-action="next" aria-label="Next interval">▶</button><button class="button secondary" data-simple-timer-action="add" aria-label="Add 30 seconds">+30s</button>`,
    title,
  );
}

let timerCue = "",
  audioContext = null,
  lastSignal = "";
function unlockTimerAudio() {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume().catch(() => {});
  } catch {}
}
function timerBeep(complete = false) {
  try {
    if (!audioContext || audioContext.state !== "running") return;
    const o = audioContext.createOscillator(),
      gain = audioContext.createGain();
    o.type = "sine";
    o.frequency.value = complete ? 880 : 660;
    gain.gain.value = 0.12;
    o.connect(gain);
    gain.connect(audioContext.destination);
    o.start();
    o.stop(audioContext.currentTime + (complete ? 0.35 : 0.12));
  } catch {}
}
function updateTimer() {
  simpleTimerTick();
  if (!draft) return;
  const c = activeTimer(),
    remaining = timerRemaining(c);
  if (
    storageWritable &&
    !storageConflict &&
    c?.running &&
    (c.kind === "rest" || c.roundSeconds) &&
    remaining >= 1 &&
    remaining <= 3
  ) {
    const event = String(c.endAt) + ":" + remaining;
    if (lastSignal !== event) {
      lastSignal = event;
      timerCue = String(remaining);
      mobilitySound("count");
    }
  }
  const draftBeforeTick = JSON.stringify(draft);
  const changed = storageWritable && !storageConflict && !storageRecoveryIssue && T.tick(draft);
  let tickSaved = false;
  if (changed) {
    tickSaved = saveDraft();
    if (!tickSaved) draft = JSON.parse(draftBeforeTick);
  }
  if (activeTimer()?.guided) {
    const el = $("#timer-current-time");
    if (el) el.textContent = formatTime(T.remaining(activeTimer()));
    const total = $("#timer-total-time");
    if (total) total.textContent = "Total remaining " + formatTime(T.timeLeft(draft));
  }
  const face = $('#clock [role="timer"]');
  if (face)
    face.textContent = activeTimer()?.untimed ? "REPS" : formatTime(timerRemaining(activeTimer()));

  const summary = $("#timer-collapsed-time");
  if (summary)
    summary.textContent = activeTimer()?.running
      ? formatTime(timerRemaining(activeTimer())) + " remaining"
      : "optional";
  const cue = $("#timer-cue");
  if (cue) cue.textContent = timerCue;
  if (changed && tickSaved) render();
}
function start() {
  timerPanelOpen = false;
  if (!checkWriter()) return;
  if (draft) return;
  if (mobilityStartedAt) {
    alert("Finish or cancel the active mobility workout before starting strength training.");
    return;
  }
  const opportunity = C.project(state, today(), undefined, {
    minutes: todayMinutes,
    readiness,
    limit: 1,
  })[0];
  if (selectedDate !== today() || !opportunity || opportunity.date !== today()) {
    alert(
      "The next unfinished workout is not scheduled here. Move its opportunity if recovery allows.",
    );
    return;
  }
  trainOverview = false;
  openEditors.clear();
  panelState.clear();
  focusExpanded = false;
  finishPanel = false;
  const bundle = N.adjusted(state, { readiness, minutes: todayMinutes }),
    plan = bundle.plan;
  if (!plan.items.length) {
    alert("No complete movement fits today. Choose more time or adjust your training plan.");
    return;
  }
  draft = {
    calendarVersion: 1,
    timerVersion: 3,
    notebookVersion: 1,
    originalPlan: bundle.original,
    adjustments: bundle.adjustments,
    cycleSnapshot: N.cycle(state),
    id: "d" + newIdentity(),
    timerMode: "manual",
    plan,
    started: new Date().toISOString(),
    date: today(),
    stage: "warmup",
    cooldownRows: N.cooldownMovements(state, plan, { now: today() }).rows,
    items: N.newItems(plan),
    notes: "",
  };
  T.custom(draft, plan.budget.warmup * 60, "Warmup", Date.now(), false);
  let next;
  try {
    next = Q.prepare(state, plan, { now: today() });
  } catch (error) {
    draft = null;
    alert(error.message);
    return;
  }
  if (!persistTraining(next, draft)) {
    draft = null;
    return;
  }
  state = next;
  render();
}
function changed(i, j, field, value) {
  if (!checkWriter()) return;
  if (!draft) return;
  const previous = JSON.stringify(draft);
  const d = draft.items[i].sets[j];
  if (
    field === "done" &&
    value &&
    (!E.validWorkingWeight(draft.plan.items[i].id, d.weight) ||
      !Number.isInteger(Number(d.reps)) ||
      Number(d.reps) <= 0)
  ) {
    alert("Enter a positive weight and whole reps or seconds before completing this set.");
    return;
  }
  if (field === "done" && value && draft.notebookVersion === 1) {
    const rx = draft.plan.items[i];
    if (rx.side === 2) {
      if (d.bothSides === undefined) d.bothSides = true;
      const left = Number(d.leftReps),
        right = Number(d.rightReps);
      if (
        d.bothSides !== true ||
        !Number.isInteger(left) ||
        left <= 0 ||
        !Number.isInteger(right) ||
        right <= 0
      ) {
        alert(
          "Enter the actual left and right repetitions and confirm both sides before completing this set.",
        );
        return;
      }
    }
    if (rx.continuous && d.continuous === undefined) d.continuous = true;
    if (rx.roundSeconds && d.timingValid === undefined) d.timingValid = true;
  }
  if (field === "skipped" && value) d.done = false;
  d[field] = ["done", "bothSides", "timingValid", "continuous", "skipped"].includes(field)
    ? !!value
    : ["legPosition", "stepPattern"].includes(field)
      ? String(value)
      : Number(value);
  if (field === "done") T.logged(draft, i, j, value);
  if (!saveDraft()) {
    draft = JSON.parse(previous);
    return;
  }
  render();
}
function editDraft(i, key, value) {
  if (!checkWriter()) return;
  if (!draft) return;
  const previous = draft.items[i][key];
  draft.items[i][key] = value;
  if (!saveDraft()) {
    draft.items[i][key] = previous;
    return;
  }
  render();
}
function saveWorkout() {
  if (!checkWriter()) return;
  if (!draft) return;
  if (draft.id && state.sessions.some((session) => session.draftId === draft.id)) {
    alert(
      "This workout is already saved. Export a backup and discard the duplicate draft; no history entry was added.",
    );
    return;
  }
  const previous = JSON.stringify(state);
  let confirmed;
  try {
    E.validateDraft(draft, state);
    confirmed = draft.notebookVersion === 1 ? N.finishItems(draft, "partial") : draft.items;
  } catch (error) {
    alert(error.message);
    return;
  }
  const actual = N.records(draft.plan, confirmed);
  if (!actual.some((x) => x.actualSets > 0)) {
    alert(
      "No sets were recorded. Keep this workout as a draft or discard it; a zero-work session should not enter your training history.",
    );
    return;
  }
  const notes = $("#notes")?.value ?? draft.notes;
  state.deferredByBlock = E.deferredBlocksAfter(
    { ...state.deferredByBlock, abc: state.deferredByBlock?.abc || state.deferredIds || [] },
    draft.plan,
    actual,
  );
  state.deferredIds = state.deferredByBlock.abc || [];
  state.sessions.push(
    window.TrainingJournal.markSession({
      id: "s" + newIdentity(),
      draftId: draft.id || null,
      date: draft.date,
      slot: draft.plan.slot,
      block: draft.plan.block || "abc",
      programMode: draft.plan.composition ? "coordinated" : "single",
      title: draft.plan.day.name,
      sequenceNumber: state.sessions.length + 1,
      calendarVersion: draft.calendarVersion,
      notebookVersion: draft.notebookVersion,
      plan: N.copy(draft.plan),
      originalPlan: N.copy(draft.originalPlan || draft.plan),
      adjustments: draft.adjustments || null,
      finishOutcome: confirmed.every(
        (x) => x.sets.length && x.sets.every((y) => y.done && !y.skipped),
      )
        ? "complete"
        : "partial",
      status: N.status(
        actual,
        confirmed.every((x) => x.sets.length && x.sets.every((y) => y.done && !y.skipped))
          ? "complete"
          : "partial",
      ),
      items: actual,
      notes,
      started: draft.started,
      finished: new Date().toISOString(),
    }),
  );
  state.notebookOutlook = draft.cycleSnapshot || [];
  state = E.consumeLoadSelections(state, state.sessions.at(-1).id, { now: new Date() });
  state = Q.recordedLoads(state, state.sessions.at(-1).id, { now: today() });
  if (!persistTraining(state, null)) {
    state = JSON.parse(previous);
    return;
  }
  historyView = state.sessions.at(-1).id;
  correctionNotice = "Workout saved. Actual work now informs the next prescription.";
  draft = null;
  finishPanel = false;
  selectedWorkout = 0;
  cyclePage = 0;
  todayMinutes = state.defaultMinutes;
  readiness = "normal";
  clearInterval(timerInterval);
  tab = "progress";
  render();
}
function timeText(n) {
  return n > 0 ? `${n} min` : "—";
}
function loadText(rx) {
  const m = E.MOVES[rx.id];
  return rx.bodyweight
    ? "Bodyweight / no external load"
    : rx.weight
      ? rx.weight +
        " " +
        rx.unit +
        (m?.pair || m?.clubPair
          ? " (" + rx.weight * 2 + " " + (m.gear === "kb" ? "kg" : "lb") + " total)"
          : "")
      : "Choose load";
}
function dose(rx) {
  if (rx.ladder)
    return (
      rx.sets +
      " " +
      (rx.sets === 1 ? "ladder" : "ladders") +
      " · " +
      rx.ladder.join("–") +
      " (" +
      rx.reps +
      " / side)"
    );
  return `${rx.sets} × ${rx.reps}${rx.timed ? " sec" : ""}${rx.durationScope === "total" ? " total, alternating sides" : rx.side === 2 ? " / side" : ""}`;
}
function card(title, body) {
  return `<section class="card"><h2>${title}</h2>${body}</section>`;
}
function readinessButtons() {
  return `<div class="choice" aria-label="Readiness"><button data-ready="normal" class="${readiness === "normal" ? "active" : ""}">Ready</button><button data-ready="low" class="${readiness === "low" ? "active" : ""}">Low energy / sore</button></div>`;
}
function preparationCoaching(row, kind, index = 0) {
  const data = window.ProgrammingEducation.preparation,
    lesson =
      kind === "warmup"
        ? data.warmup[row.sourceId] || data.basicWarmup[index] || data.basicWarmup[0]
        : data.cooldown[row.sourceId];
  if (!lesson) return "";
  return `<h3>Why this movement</h3><p>${esc(lesson.why)}</p><h3>Setup</h3><p>${esc(lesson.setup)}</p><h3>How to move</h3><ol>${lesson.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h3>Breathing and control</h3><p>${kind === "warmup" ? "Breathe throughout; keep a light, steady brace without holding your breath. Rest within the station rather than turning preparation into hard work." : "Breathe calmly without forced holds. Ease out to rest and reset whenever needed; the timer includes transitions and rests."}</p><h3>A good ${kind === "warmup" ? "repetition" : "hold"}</h3><ul>${lesson.checks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><h3>Watch</h3><ul>${lesson.videos
    .map((id) => data.videos[id])
    .filter(Boolean)
    .map(
      (v) =>
        `<li><a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(v.title)}</a></li>`,
    )
    .join("")}</ul>`;
}
function warmup(plan) {
  const warm = N.warmupMovements(state, plan, { now: today() }),
    time = (seconds) => (seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " sec");
  return `<p class="small muted">${warm.rounds} rounds</p><div class="warmup-movements">${warm.rows.map((row, i) => `<div class="list-item compact-movement"><div><button class="movement-link" data-warmup-movement="${i}">${esc(row.name)}</button>: <strong>${time(row.seconds)}${row.weight ? " · " + row.weight + " " + esc(row.unit) : ""}</strong></div></div>`).join("")}</div>${draft && !trainOverview && draft.stage === "warmup" ? '<div class="two"><button class="button secondary" data-guided-kind="warmup">Start warmup timer</button><button class="button secondary" data-stage="work">Start main training</button></div>' : ""}`;
}
function cooldown(plan) {
  const cool = N.cooldownMovements(state, plan, { now: today() }),
    time = (seconds) => (seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " sec");
  return `<p class="small muted">Shorter holds fit the planned cooldown. Longer holds add optional time.</p><div class="cooldown-movements">${cool.rows.map((row, i) => `<div class="list-item compact-movement"><div><button class="movement-link" data-cooldown-movement="${i}">${esc(row.name)}</button>: <strong>${time(row.secondsPerSide)}${row.maxSecondsPerSide > row.secondsPerSide ? "–" + time(row.maxSecondsPerSide) : ""}${row.sides === 2 ? " / side" : " total"}</strong></div></div>`).join("")}</div>${draft && !trainOverview && draft.stage !== "cooldown" ? '<button class="button secondary" data-stage="cooldown">Start cooldown timer</button>' : ""}`;
}
function emptyPlanMessage(p) {
  if (p.paused) return "Training is paused. Resume training when you choose.";
  if (p.held?.length)
    return "No workout is ready. Review the pain holds in Progress; more time or lower readiness does not clear a hold.";
  if (p.prerequisite?.length || p.requirements?.length)
    return "No workout is ready because movement prerequisites are incomplete. Open Settings → Advanced & Data → Movement Programming to confirm the skills you can perform safely, and enter a push-up baseline if applicable. Review Learn for movement instructions. Do not mark skills complete until you can perform them.";
  if (p.scheduled?.length)
    return "No workout is ready under the current recovery schedule. Rest and return when the spacing or weekly limit permits; no catch-up volume is needed.";
  if (p.unavailable?.length)
    return "No workout is ready with the available equipment. Review your equipment and training block in Settings.";
  if (p.timeBlocked?.length)
    return "No complete strength movement fits this time window. The 20-minute Mobility & Movement option below is ready and tailored to the movement you would have trained. Your strength progression stays queued.";
  return "No strength workout is ready today. Review the training schedule or choose the optional 20-minute Mobility & Movement session below. No strength progression is credited for mobility.";
}
function trainingExplanation(plan) {
  const futureSessions = (state.sessions || []).filter(
    (x) => x.date > today() && x.items?.some((y) => y.actualSets > 0),
  );
  const sessions = (state.sessions || [])
    .filter((x) => x.date <= today() && x.items?.some((y) => y.actualSets > 0))
    .sort((a, b) => b.date.localeCompare(a.date));
  const recent = sessions.filter((x) => {
    const d = C.diff(today(), x.date);
    return d >= 0 && d < 28;
  });
  const days = new Set(recent.map((x) => x.date)).size;
  const p = plan || N.adjusted(state, { minutes: todayMinutes, readiness }).plan;
  const items = p.items || [],
    last = sessions[0];
  const reduced = items.filter((x) =>
    ["light", "recovery", "reentry", "rebuild", "deload"].includes(x.mode),
  );
  const practiced = Object.keys(E.MOVES).filter((id) =>
    E.records(state, id, { now: today() }).some((x) => x.actualSets > 0),
  );
  const stageCount = {};
  for (const id of practiced) {
    const stage = movementStage(id);
    stageCount[stage] = (stageCount[stage] || 0) + 1;
  }
  const stageText = Object.entries(stageCount)
    .map(([name, count]) => `${count} ${name.toLowerCase()}`)
    .join(" · ");
  const entries = [];
  if (futureSessions.length)
    entries.push({
      title: "Check recorded dates",
      points: [
        `${futureSessions.length} future-dated workout${futureSessions.length === 1 ? " is" : "s are"} retained in Training Log. They do not advance today’s targets or skills. Correct the recorded date if needed; unresolved pain still requires review.`,
      ],
    });
  entries.push({
    title: "Where you are",
    points: [
      last
        ? `${days} strength days in the last 28 days; most recent ${last.date}`
        : "Your first completed sessions will establish your starting point",
      practiced.length
        ? `${practiced.length} practiced movements: ${stageText}`
        : "You are learning the foundational movement patterns",
      "The goal is repeatable technique before adding more work, faster work, heavier load or harder skills",
    ],
  });
  entries.push({
    title: "Why this workout",
    points: [
      p.composition?.reason ||
        `The rolling rotation selected ${p.day?.name || "this session"} within your available equipment, skills and time`,
      reduced.length
        ? `${reduced.length} movement${reduced.length === 1 ? " is" : "s are"} scheduled as reduced practice rather than progression work`
        : "The current prescription is based on each movement’s own progression",
      p.spacingRecommended ? p.spacingReason || "Recovery spacing is recommended" : null,
      readiness !== "normal"
        ? `Your reported readiness is ${readiness}; check Today’s Adjustments for its effect on the plan`
        : null,
      todayMinutes !== state.defaultMinutes
        ? `You selected ${todayMinutes} minutes rather than your usual ${state.defaultMinutes}`
        : null,
    ].filter(Boolean),
  });
  if (items.length)
    entries.push({
      title: "What you are building",
      points: items
        .slice(0, 5)
        .map((x) => `${x.name}: ${movementStage(x.id).toLowerCase()}`)
        .concat(items.length > 5 ? [`And ${items.length - 5} more movements in today’s plan`] : []),
    });
  const curriculum = p.composition?.curriculum;
  if (curriculum && curriculum.mode !== "balanced") {
    const queued = curriculum.blocks.filter((x) => x.role === "queued"),
      added = curriculum.maintenance || [];
    entries.push({
      title: "Your training curriculum",
      points: [
        `Foundations: ${E.BLOCKS[curriculum.coreBlock].name}`,
        curriculum.activeBlock
          ? `Learning focus: ${E.BLOCKS[curriculum.activeBlock].name}. Finish its current eligible movement cycles before starting more programs`
          : queued.length
            ? "Developing programs are waiting for training capacity"
            : "Maintain the cycles you have earned",
        queued.length
          ? `Waiting for room: ${queued
              .slice(0, 3)
              .map((x) => E.BLOCKS[x.block].name)
              .join(", ")}${queued.length > 3 ? " and others" : ""}`
          : null,
        ...queued
          .filter((x) => x.cycleTimeBarriers?.length)
          .slice(0, 3)
          .map(
            (x) =>
              `${E.BLOCKS[x.block].name}: full cycle needs at least ${Math.max(...x.cycleTimeBarriers.map((y) => y.minimumTotalMinutes))} minutes including preparation and cooldown. Your selection and history are saved`,
          ),
        added.length
          ? `Earned maintenance included: ${added.map((x) => E.MOVES[x.id].name).join(", ")}`
          : null,
        items.some((x) => x.earnedMaintenance)
          ? "Reduced maintenance does not advance a cycle. New full endpoint work is required before a progression review"
          : null,
      ].filter(Boolean),
    });
  }
  if (p.day?.cycleStandby?.length)
    entries.push({
      title: "Program time",
      points: p.day.cycleStandby.map(
        (x) =>
          `${x.name.replace(/^C · /, "")}: new cycle waits for at least ${x.minimumTotalMinutes} minutes per session to fit its full targets. Foundational work continues; your choices and history are saved.`,
      ),
    });
  if (p.requirements?.length)
    entries.push({
      title: "Skills to learn next",
      points: [
        `Prerequisites affect which advanced movements the engine can prescribe: ${p.requirements
          .slice(0, 4)
          .map((x) => E.MOVES[x.id]?.name || x.id)
          .join(", ")}${p.requirements.length > 4 ? " and others" : ""}`,
      ],
    });
  if (p.optionalStandby?.length)
    entries.push({
      title: "Additional practice",
      points: [
        "Automatic skill additions are waiting for room after the selected program work. Unfinished written work stays queued.",
      ],
    });
  if (p.composition?.cadence?.warning)
    entries.push({ title: "Rotation note", points: [p.composition.cadence.warning] });
  return { entries, days, practiced, items };
}
function explanationContent(plan, overview = false) {
  const info = trainingExplanation(plan);
  return `<div class="training-explanation">${overview ? '<p class="small muted">Your current training picture, calculated from saved workouts and today’s plan.</p>' : ""}${info.entries.map((entry) => `<section class="explanation-line"><h3>${esc(entry.title)}</h3><ul>${entry.points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul></section>`).join("")}</div>`;
}
function programDecision(p) {
  return `<details class="card" id="program-decision"><summary>Why this workout?</summary>${explanationContent(p)}</details>`;
}

function movementLink(id) {
  return `<button class="movement-link" data-instruction="${id}">${esc(E.MOVES[id].name)}</button>`;
}
function preparation(plan, kind) {
  // The active Train and draft panels share the source-linked, pattern-aware
  // routines. Keep the reserved time budget unchanged and do not award work.
  return kind === "warmup" ? warmup(plan) : cooldown(plan);
}
function durationDisclosure(plan) {
  const target = Number(plan?.budget?.total),
    planned = Number(plan?.total);
  return Number.isFinite(target) && Number.isFinite(planned) && planned > target
    ? ` · ${target}-min target extended to ~${planned} min`
    : ` · ~${planned} min`;
}
function prepSection(plan, kind, open = false) {
  return `<details class="preparation" data-panel="${kind}" ${(panelState.has(kind) ? panelState.get(kind) : open) ? "open" : ""}><summary>${kind === "warmup" ? "Warmup" : "Cooldown"} · ${plan.budget[kind]} min</summary>${preparation(plan, kind)}</details>`;
}
function compactPrescription(rx, showReturnHint = true) {
  const structure = N.structure(rx);
  const rest = structure.match(/(\d+)s rest between sets/i);
  const extra = structure
    .replace(/\d+s rest between sets/i, "")
    .replace(/straight (?:rep|timed|time) sets/gi, "")
    .replace(/^[\s·;,-]+|[\s·;,-]+$/g, "")
    .trim();
  const detail =
    extra && !/^[·;,-]+$/.test(extra) ? ` <span class="small muted">· ${esc(extra)}</span>` : "";
  return `<strong>${loadText(rx)} - ${dose(rx)}${rest ? " - " + rest[1] + "s Rest between sets" : structure && extra ? " - " + esc(extra) : ""}</strong>${rest ? detail : ""}${rx.setupDescription ? ` <span class="small muted">· ${esc(rx.setupDescription)}</span>` : ""}${rx.sequenceDescription ? ` <span class="small muted">· ${esc(rx.sequenceDescription)}</span>` : ""}${!rx.continuous && rx.betweenExercises ? ` <span class="small muted">· ${rx.betweenExercises}s transition</span>` : ""}${rx.mode === "time-fit" && (rx.conditioningDose || rx.supportingDose) ? '<span class="small muted"> · Supporting dose; full cycle target stays saved.</span>' : ""}${rx.returnLoadReview && showReturnHint ? ` <span class="small warning" role="status">· After a break: check weight.</span>` : ""}`;
}
function pauseControls() {
  const paused = E.trainingPaused(state, today());
  return `<details class="hub-tile" id="pause-training" ${paused ? "open" : ""}><summary><strong>${paused ? "Training paused" + (state.pauseUntil ? " until " + state.pauseUntil : "") : "Pause training"}</strong></summary><div class="hub-content">${paused ? '<p class="small">Your next unfinished workout is preserved. Activity logging remains available on Train.</p><button class="button secondary" id="resume-training">Resume training</button>' : `<label>Pause<select id="pause-kind"><option value="manual">Until I resume</option><option value="duration">For a number of days</option><option value="date">Until a date</option></select></label><div class="two"><label id="pause-days-field" hidden>Days<input id="pause-days" type="number" min="1" max="365" value="7"></label><label id="pause-date-field" hidden>Resume date<input id="pause-date" type="date" min="${today()}" value="${C.add(today(), 7)}"></label></div><button class="button secondary" id="apply-pause">Pause training</button>`}</div></details>`;
}
function activityReplacesStrength(date) {
  if (!date || Object.values(state.calendarRestDays || {}).includes(date)) return false;
  const movedHere = state.calendarMoves?.[C.key(state, 0, today())] === date;
  return (
    (movedHere || E.isTrainingDay(state, date)) &&
    !state.sessions.some((s) => s.date === date && s.items.some((x) => x.actualSets > 0))
  );
}
function activityForm() {
  const record = tab === "today",
    date = record ? today() : selectedDate;
  const a = activityEdit || {
    date,
    type: state.trainingPreferences?.activityTypes?.[0] || "hiking",
    duration: 45,
    effort: "easy",
    status: date > today() ? "planned" : "completed",
    replacesStrength: activityReplacesStrength(date),
    restNextDay: false,
  };
  const recovery = a.restNextDay === undefined ? "auto" : a.restNextDay ? "rest" : "schedule";
  return `<details class="card" id="activity-form" ${activityEdit ? "open" : ""}><summary>${activityEdit ? "Edit activity" : "Record alternative activity"}</summary><div class="two"><label>Activity<select id="activity-type">${Object.entries(
    C.TYPES,
  )
    .filter(([id]) => id !== "mobility" || a.type === "mobility")
    .map(
      ([id, name]) => `<option value="${id}" ${a.type === id ? "selected" : ""}>${name}</option>`,
    )
    .join(
      "",
    )}</select></label><label>Date<input id="activity-date" type="date" value="${a.date}"></label><label>Time (minutes)<input id="activity-duration" type="number" min="1" max="1440" value="${a.duration}"></label><label>Effort<select id="activity-effort">${["easy", "moderate", "hard"].map((v) => `<option ${a.effort === v ? "selected" : ""}>${v}</option>`).join("")}</select></label></div><label>After this activity<select id="activity-recovery"><option value="schedule" ${recovery === "schedule" ? "selected" : ""}>Stay on schedule</option><option value="rest" ${recovery === "rest" ? "selected" : ""}>Rest the next day</option>${recovery === "auto" ? '<option value="auto" selected>Automatic recovery (saved activity)</option>' : ""}</select></label><details><summary>Optional details</summary><label>Note<input id="activity-notes" value="${esc(a.notes || "")}"></label><div class="two"><label>Distance (km)<input type="number" min="0" step="0.1" id="activity-distance" value="${a.distance ?? ""}"></label><label>Elevation (m)<input type="number" min="0" id="activity-elevation" value="${a.elevation ?? ""}"></label></div><label>Status<select id="activity-status"><option value="planned" ${a.status === "planned" ? "selected" : ""}>Planned</option><option value="completed" ${a.status === "completed" ? "selected" : ""}>Completed</option></select></label><label class="row small"><input type="checkbox" id="activity-replaces" ${a.replacesStrength !== false ? "checked" : ""}>Replaces strength on this date</label></details><p class="small muted">No lifting progress is added. A next-day rest is a one-time change; your regular training days stay the same.</p><button class="button" id="save-activity">${activityEdit ? "Save changes" : "Save activity"}</button>${activityEdit ? '<button class="button secondary" id="cancel-activity">Cancel</button>' : ""}${activityEdit?.versions?.length ? '<button class="button secondary" id="restore-activity">Restore previous version</button>' : ""}</details>`;
}
// An off-day activity is additional activity unless the user says otherwise.
// It must not silently use up a planned strength opportunity next week.
document.addEventListener("change", (e) => {
  if (e.target.id === "activity-date" && !activityEdit) {
    const date = e.target.value;
    $("#activity-replaces").checked = activityReplacesStrength(date);
  }
});
function renderCycle() {
  const days = C.week(state, today(), weekStart, { minutes: todayMinutes, readiness });
  return `<section id="training-calendar" aria-label="Rolling seven-day calendar"><div class="calendar-header"><button class="button secondary smallbtn" data-week="-1" aria-label="Previous week">‹</button><div><strong>${esc(new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).formatRange(new Date(weekStart + "T12:00:00Z"), new Date(C.add(weekStart, 6) + "T12:00:00Z")))}</strong></div><button class="button secondary smallbtn" data-week="1" aria-label="Next week">›</button></div><div class="calendar-grid">${days
    .map((d) => {
      const rides = d.activities.some((a) =>
          ["mountain", "gravel", "road", "indoor"].includes(a.type),
        ),
        done =
          d.introDone ||
          d.sessions.some((s) => s.items.some((x) => x.actualSets > 0)) ||
          d.activities.some((a) => a.status === "completed");
      return `<button data-calendar-day="${d.date}" class="calendar-day ${d.workout ? "strength" : rides ? "cycling" : d.activities.length ? "activity" : "recovery"} ${done ? "completed" : ""} ${d.today ? "current-day" : ""} ${selectedDate === d.date ? "selected-day" : ""}" aria-pressed="${selectedDate === d.date}" aria-label="${d.date}: ${esc(d.label)}${d.activities.map((a) => ", " + activityLabel(a) + " " + a.status).join("")}"><small>${new Date(d.date + "T12:00:00Z").toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" })}</small><strong>${Number(d.date.slice(-2))}</strong><span class="calendar-label">${d.introDone ? "Intro" : d.sessions.some((x) => x.items.some((y) => y.actualSets > 0)) ? "Train" : d.activities.length ? (rides ? "Ride" : d.activities.some((a) => Y.isYin(a)) ? "Yin Yoga" : d.activities.some((a) => a.type === "mobility") ? "Mobility" : "Activity") : d.workout ? (d.workout.plan.coach?.kind === "introduction" ? "Intro" : d.workout.plan.coach?.kind === "conditioning" ? "Cond." : d.workout.index === 0 ? "Next" : "Plan") : d.paused ? "Paused" : "Rest"}</span><span class="calendar-completion" aria-label="${done ? "Completed" : "No completed activity"}">${done ? "✓" : ""}</span></button>`;
    })
    .join("")}</div></section>`;
}
const durationLabel = (n) => `${n} min`;
function renderAdjustments(bundle) {
  return `<details class="today-adjustments"><summary>Today's Adjustments</summary><div class="two"><label>Workout target (shared)<select id="today-minutes">${durationOptions()}</select></label><label>Readiness<select id="today-readiness">${readinessOptions()}</select></label><label>Workout pacing (new workouts)<select id="train-timer-mode">${pacingOptions()}</select></label></div><p class="small muted">Time updates the saved target in Settings and Training Plan. Readiness is shared for today and returns to Normal on a new day. Pretty beat reduces work; Feeling great follows normal progression.</p>${bundle.adjustments.changes.length ? `<p id="adjustment-explanation" class="small">${bundle.adjustments.changes.map(esc).join("; ")}</p>` : ""}<div class="adjustment-extras">${activityForm()}</div></details>`;
}
let mobilityStartedAt = 0,
  mobilityClock = null,
  mobilityActiveRoutine = null,
  mobilityPacing = null;
const MOBILITY_SESSION = "sl-dev-preview-mobility-active-v1";
function saveMobilityCheckpoint() {
  try {
    if (mobilityStartedAt && mobilityActiveRoutine)
      sessionStorage.setItem(
        MOBILITY_SESSION,
        JSON.stringify({
          version: mobilityPacing ? 2 : 1,
          startedAt: mobilityStartedAt,
          routine: mobilityActiveRoutine,
          pacing: mobilityPacing,
        }),
      );
    else sessionStorage.removeItem(MOBILITY_SESSION);
  } catch {}
}
function recoverMobilityCheckpoint() {
  try {
    const raw = sessionStorage.getItem(MOBILITY_SESSION);
    if (!raw) return;
    if (draft) {
      sessionStorage.removeItem(MOBILITY_SESSION);
      return;
    }
    const saved = JSON.parse(raw),
      routine = saved?.routine;
    if (
      ![1, 2].includes(saved.version) ||
      !Number.isFinite(saved.startedAt) ||
      saved.startedAt > Date.now() ||
      Date.now() - saved.startedAt > 24 * 60 * 60 * 1000 ||
      !Array.isArray(routine) ||
      routine.length < 1 ||
      routine.length > 12 ||
      !routine.every(
        (x) =>
          Number.isInteger(x.min) &&
          x.min > 0 &&
          x.min <= 120 &&
          typeof x.title === "string" &&
          typeof x.detail === "string" &&
          (x.sides === undefined || [1, 2].includes(x.sides)) &&
          (x.focus === undefined || typeof x.focus === "string"),
      ) ||
      routine.reduce((n, x) => n + x.min, 0) > 120
    )
      throw Error("Invalid mobility checkpoint");
    mobilityStartedAt = saved.startedAt;
    mobilityActiveRoutine = routine;
    if (saved.pacing) {
      if (!T.validateGuided(saved.pacing.guided) || saved.pacing.stage !== "mobility")
        throw Error("Invalid mobility timer");
      mobilityPacing = saved.pacing;
      T.tick(mobilityPacing);
      T.pause(mobilityPacing);
    }
    mobilityClock = setInterval(updateMobilityClock, 1000);
  } catch {
    mobilityStartedAt = 0;
    mobilityActiveRoutine = null;
    mobilityPacing = null;
    try {
      sessionStorage.removeItem(MOBILITY_SESSION);
    } catch {}
  }
}
function mobilityRoutine() {
  return E.mobilityFor(state, { now: today() }).stages;
}
// The external player never reports completion back to this app. Only the
// explicit actual-minutes form records a mobility activity through the journal.
let yinMinutes = 20,
  yinArea = "auto",
  yinRecordedDate = "",
  yinForm = {};
function rememberYinInput(e) {
  const key = {
    "yin-actual-minutes": "minutes",
    "yin-effort": "effort",
    "yin-replaces": "replaces",
    "yin-title": "title",
    "yin-url": "url",
    "yin-notes": "notes",
  }[e.target.id];
  if (key) yinForm[key] = key === "replaces" ? e.target.checked : e.target.value;
}
document.addEventListener("input", rememberYinInput);
document.addEventListener("change", rememberYinInput);
function activityLabel(a) {
  return Y.isYin(a) ? "Yin Yoga" : C.TYPES[a.type] || a.type;
}
function yinPanel() {
  const r = Y.recommend(state, { now: today(), minutes: yinMinutes, area: yinArea });
  return `<details class="yin-yoga" id="yin-yoga"><summary>Yin Yoga with Matt</summary><div class="two"><label>Time available<select id="yin-minutes">${Y.MINUTES.map((n) => `<option value="${n}" ${yinMinutes === n ? "selected" : ""}>${n} minutes</option>`).join("")}</select></label><label>Focus<select id="yin-area">${Object.entries(
    Y.AREAS,
  )
    .map(
      ([key, name]) =>
        `<option value="${key}" ${yinArea === key ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join(
      "",
    )}</select></label></div><p><strong>${esc(r.focus)} · ${r.minutes} minutes</strong></p><p class="small muted">${esc(r.reason)}</p>${r.held.length ? '<p class="small warning">A movement is on pain hold. Do not use stretching to work through pain; review that hold before resuming it.</p>' : ""}<p class="small">Choose a video from Matt’s channel. This suggests a focus, not a specific reviewed class. Keep holds comfortable; shorten or skip any pose that hurts. Check the video for props before starting.</p><div class="buttonrow"><a class="button secondary" href="${esc(r.search)}" target="_blank" rel="noopener noreferrer">Find this focus on Matt’s channel</a><a class="text-button" href="${Y.CHANNEL}" target="_blank" rel="noopener noreferrer">Browse all Matt’s videos</a></div><p class="small muted">Videos need an internet connection. Yoga does not replace the warmup or cooldown of a strength workout.</p>${
    yinRecordedDate === today()
      ? '<p role="status" id="yin-recorded">Yin Yoga recorded. Your strength cycles are unchanged.</p>'
      : `<details id="yin-report"><summary>Record what you did</summary><p class="small">Watching or opening a link records nothing. Enter the minutes you actually completed.</p><div class="two"><label>Actual minutes<input id="yin-actual-minutes" type="number" min="1" max="180" value="${esc(yinForm.minutes ?? yinMinutes)}"></label><label>How did it feel?<select id="yin-effort">${[
          ["easy", "Easy / comfortable"],
          ["moderate", "Moderate effort"],
          ["hard", "Hard / fatiguing"],
        ]
          .map(
            ([key, label]) =>
              `<option value="${key}" ${(yinForm.effort || "easy") === key ? "selected" : ""}>${label}</option>`,
          )
          .join(
            "",
          )}</select></label></div><label class="yin-replace"><input id="yin-replaces" type="checkbox" ${yinForm.replaces !== false ? "checked" : ""}>Use instead of today’s strength workout</label><p class="small muted">Uncheck for extra mobility alongside training. Recovery follows the effort you record.</p><details><summary>Video and notes · optional</summary><label>Video title<input id="yin-title" maxlength="160" value="${esc(yinForm.title || "")}"></label><label>YouTube video link<input id="yin-url" type="url" value="${esc(yinForm.url || "")}" placeholder="https://www.youtube.com/watch?v=…"></label><label>How you felt / notes<textarea id="yin-notes" maxlength="1000">${esc(yinForm.notes || "")}</textarea></label></details><button class="button full" id="record-yin" ${draft || mobilityStartedAt ? "disabled" : ""}>Record Yin Yoga</button>${draft || mobilityStartedAt ? '<p class="small muted">Finish or cancel the active workout before recording yoga.</p>' : ""}<p id="yin-error" role="status"></p></details>`
  }</details>`;
}
function mobilityPanel(timeBlocked = false) {
  const running = mobilityStartedAt > 0,
    routine = running && mobilityActiveRoutine ? mobilityActiveRoutine : mobilityRoutine(),
    duration = routine.reduce((n, x) => n + x.min, 0),
    time = (seconds) => (seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " sec");
  return `<details class="list-item" id="mobility-session" ${running || timeBlocked ? "open" : ""}><summary>Mobility & Movement</summary>${yinPanel()}<h3>Guided mobility · ${duration} minutes</h3><p class="small muted">Focus: ${esc(routine[0]?.focus || "Full body")}. Easy movement, then relaxed holds.</p><div class="mobility-movements">${routine.map((r, i) => `<div class="list-item compact-movement"><button class="movement-link" data-mobility-movement="${i}">${esc(r.title)}</button>: <strong>${time((r.min * 60) / (r.sides || 1))}${r.sides === 2 ? " / side" : ""}</strong></div>`).join("")}</div>${running ? `${mobilityPacing ? namedTimer(mobilityPacing, "data-mobility-clock", "Mobility") : `<p role="timer" id="mobility-clock">00:00 / ${formatTime(duration * 60)}</p>`}<button class="button full" id="finish-mobility">Record Mobility Session</button><button class="button secondary" id="cancel-mobility">Cancel</button>` : '<button class="button full mobility-start-button" id="start-mobility">Start Mobility Workout</button>'}</details>`;
}
let mobilitySignalKey = "",
  mobilityStageIndex = -1,
  mobilityLastRemaining = null;
function mobilitySound(kind) {
  try {
    if (!audioContext || audioContext.state !== "running") return;
    const now = audioContext.currentTime;
    const tones = kind === "mid" ? [0, 0.105, 0.21] : kind === "whistle" ? [0, 0.11] : [0];
    tones.forEach((offset, i) => {
      const o = audioContext.createOscillator(),
        g = audioContext.createGain();
      o.type = kind === "whistle" ? "triangle" : "sine";
      o.frequency.setValueAtTime(
        kind === "mid" ? 1060 : kind === "whistle" ? 1150 : 640,
        now + offset,
      );
      if (kind === "whistle") o.frequency.linearRampToValueAtTime(1550, now + offset + 0.13);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.13, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        now + offset + (kind === "whistle" ? 0.23 : 0.065),
      );
      o.connect(g);
      g.connect(audioContext.destination);
      o.start(now + offset);
      o.stop(now + offset + (kind === "whistle" ? 0.24 : 0.075));
    });
  } catch {}
}
function mobilitySpeak(message) {
  try {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(message);
    u.rate = 1;
    window.speechSynthesis.speak(u);
  } catch {}
}
function updateMobilityClock() {
  if (!mobilityStartedAt) return;
  if (mobilityPacing) {
    const changed = T.tick(mobilityPacing),
      c = mobilityPacing.clock;
    const face = $("#timer-current-time");
    if (face) face.textContent = formatTime(T.remaining(c));
    const total = $("#timer-total-time");
    if (total) total.textContent = "Total remaining " + formatTime(T.timeLeft(mobilityPacing));
    if (changed) {
      saveMobilityCheckpoint();
      mobilitySound("whistle");
      mobilitySpeak(c.label);
      render();
    }
    return;
  }
  const elapsed = Math.floor((Date.now() - mobilityStartedAt) / 1000),
    routine = mobilityActiveRoutine || mobilityRoutine(),
    totalSeconds = routine.reduce((n, x) => n + x.min * 60, 0);
  let begin = 0,
    index = routine.length,
    remaining = 0;
  for (let i = 0; i < routine.length; i++) {
    const end = begin + routine[i].min * 60;
    if (elapsed < end) {
      index = i;
      remaining = end - elapsed;
      break;
    }
    begin = end;
  }
  const el = $("#mobility-clock");
  if (el)
    el.textContent =
      formatTime(Math.min(elapsed, totalSeconds)) +
      " / " +
      formatTime(totalSeconds) +
      " · " +
      (index < routine.length ? routine[index].title + " · " + formatTime(remaining) : "Complete");
  if (index !== mobilityStageIndex) {
    const previousStage = mobilityStageIndex;
    mobilityStageIndex = index;
    mobilitySignalKey = "";
    mobilityLastRemaining = null;
    if (previousStage >= 0) mobilitySound("whistle");
    if (index < routine.length)
      mobilitySpeak(routine[index].title + ". " + routine[index].min + " minutes.");
    else mobilitySpeak("Mobility complete.");
  }
  if (index >= routine.length) return;
  const length = routine[index].min * 60,
    midpoint = Math.floor(length / 2);
  // Use crossed thresholds, not exact-second equality: delayed browser callbacks
  // otherwise silently miss midpoint or countdown cues.
  const previous = mobilityLastRemaining === null ? remaining : mobilityLastRemaining;
  if (previous > midpoint && remaining <= midpoint && remaining > 3) {
    mobilitySound("mid");
    if (routine[index].sides === 2) mobilitySpeak("Change sides.");
  }
  if (remaining >= 1 && remaining <= 3 && previous > remaining) mobilitySound("count");
  mobilityLastRemaining = remaining;
}
function rebuildLoadActions(id) {
  const review = E.rebuildLoadReview(state, id, { now: today() });
  if (!review.needed) return "";
  return `<p class="small muted" data-rebuild-load-review="${esc(id)}">${esc(review.reason)}</p>${review.eligible ? `<button type="button" class="button secondary smallbtn" data-rebuild-load="${esc(id)}">Review lighter working weight</button>` : ""}`;
}
function unavailableLoadActions(plan) {
  if (!plan?.items?.length) return "";
  return plan.items
    .filter(
      (rx) =>
        !rx.bodyweight &&
        rx.weight > 0 &&
        E.policyFor(rx.id, state).profile !== "wave" &&
        !E.availableWorkingLoads(state, rx.id).includes(
          E.stateFor(state, rx.id, { now: today() }).weight,
        ) &&
        E.availableWorkingLoads(state, rx.id).length > 0,
    )
    .map(
      (rx) =>
        `<div class="card"><p class="small warning">${esc(rx.name)}: ${esc(rx.weight)} ${esc(rx.unit)} is not available. Replacement loads: ${esc(E.availableWorkingLoads(state, rx.id).join(", ") || "none configured")}.</p><button class="button secondary smallbtn" data-replace-weight="${esc(rx.id)}">Choose replacement weight</button></div>`,
    )
    .join("");
}
function emphasisEditorFields(prefix) {
  const { levels, mobilityOnly } = E.trainingEmphasis(state),
    names = {
      bodyweight: "Bodyweight",
      kb: "Kettlebells",
      club: "Heavy clubs",
      complex: "Complexes",
    };
  return `${Object.entries(names)
    .map(
      ([id, label]) =>
        `<label>${label}<select data-emphasis-family="${id}" data-emphasis-editor="${prefix}">${[
          ["off", "Off"],
          ["minor", "Minor"],
          ["major", "Major"],
        ]
          .map(
            ([value, name]) =>
              `<option value="${value}" ${levels[id] === value ? "selected" : ""}>${name}</option>`,
          )
          .join("")}</select></label>`,
    )
    .join("")}
 <label class="gear-check"><input type="checkbox" data-mobility-editor="${prefix}" ${mobilityOnly ? "checked" : ""}> Mobility only (pause other training)</label>
 <p class="small muted">Priorities apply to equipment included in Equipment &amp; Training Time. Owned weights and priorities stay saved while equipment is excluded or mobility-only is active.</p>`;
}
function saveEmphasisFrom(editor) {
  if (draft)
    throw Error("Finish or discard your current workout before changing training emphasis.");
  const root =
    editor === "dialog"
      ? document.querySelector("#train-emphasis-dialog")
      : document.querySelector("#save-emphasis")?.closest("details");
  if (!root) throw Error("Training emphasis editor is unavailable");
  const levels = Object.fromEntries(
    [...root.querySelectorAll("[data-emphasis-family]")].map((el) => [
      el.dataset.emphasisFamily,
      el.value,
    ]),
  );
  const emphasis = E.validateTrainingEmphasis(levels),
    mobilityOnly = root.querySelector("[data-mobility-editor]")?.checked === true;
  const next = {
    ...state,
    trainingPreferences: { daysPerWeek: 3, ...state.trainingPreferences, emphasis, mobilityOnly },
  };
  E.validateBackup(next);
  if (!persistTraining(next, draft)) return false;
  state = next;
  render();
  return true;
}
function trainingStyleEditorFields() {
  const pref = state.trainingPreferences || {};
  return `<div class="plan-compact-fields">
 <label class="plan-field-row"><span>Training focus</span><select id="train-style-focus">${[
   ["balanced", "Balanced"],
   ["strength", "Strength"],
   ["capacity", "Work capacity"],
   ["skill", "Skill development"],
 ]
   .map(
     ([v, n]) =>
       `<option value="${v}" ${(pref.focus || "balanced") === v ? "selected" : ""}>${n}</option>`,
   )
   .join("")}</select></label>
 <label class="plan-field-row"><span>Variety</span><select id="train-style-variety">${[
   ["consistent", "Consistent"],
   ["moderate", "Moderate"],
   ["high", "High"],
 ]
   .map(
     ([v, n]) =>
       `<option value="${v}" ${(pref.variety || "moderate") === v ? "selected" : ""}>${n}</option>`,
   )
   .join("")}</select></label>
 <label class="plan-toggle-row"><span>Include conditioning / EMOM</span><input type="checkbox" id="train-style-conditioning" ${pref.conditioning !== false ? "checked" : ""}></label>
 <label class="plan-toggle-row"><span>Include skill practice</span><input type="checkbox" id="train-style-skill" ${pref.skillSessions !== false ? "checked" : ""}></label></div><p class="small muted">Variety and optional conditioning/skill choices apply to A/B/C. Source-specific blocks keep their own methods and stay selected.</p>`;
}
function trainEmphasisSummary(plan) {
  const names = {
      singleKb: "Single kettlebell",
      doubleKb: "Double kettlebell",
      singleClub: "Single club",
      doubleClub: "Double clubs",
      complex: "Complexes",
      support: "Supporting practice",
    },
    rows = Q.focusBreakdown(state, plan);
  const bars = rows
    .map(
      (row) =>
        `<div class="emphasis-bar-row" data-focus-family="${row.key}"><span class="small">${esc(names[row.key])}</span><span class="focus-track"><span style="width:${Math.round(row.share * 100)}%"></span></span><span class="small">${Math.round(row.share * 100)}%</span></div>`,
    )
    .join("");
  return `<details class="card train-emphasis-summary" id="training-focus"><summary>Training focus</summary>${bars || '<p class="small muted">No strength work selected for this date.</p>'}<div class="training-emphasis-footer"><button class="button secondary smallbtn" id="open-training-preferences">Training preferences</button></div></details>`;
}

function savedComplexes() {
  const groups = X.BUILDER_GROUPS,
    saved = state.customComplexes || [];
  return `<details class="card" id="saved-complexes"><summary>My complexes${saved.length ? " · " + saved.length : ""}</summary><p class="small muted">Save a familiar combination within one tool and handling style. It becomes available when component practice and equipment are ready. This is your combination, not a verified Wildman recipe. One rep is the whole sequence; its history stays separate.</p>${saved.map((d) => `<div class="list-item"><strong>${esc(d.name)}</strong><p class="small">${d.sequence.map((id) => esc(E.MOVES[id].name)).join(" → ")}</p><p class="small muted">${!X.available(d) ? "History only · legacy component" : d.enabled ? "Included when ready" : "Saved, not scheduled"} · ${E.records(state, d.id).filter((r) => r.actualSets > 0).length} recorded exposures</p><button class="button secondary smallbtn" data-toggle-complex="${esc(d.id)}" ${!X.available(d) ? "disabled" : ""}>${d.enabled ? "Pause this complex" : "Include when ready"}</button></div>`).join("")}<label>Name<input id="complex-name" maxlength="80" placeholder="My clean and press"></label><label>Tool and handling<select id="complex-style">${Object.entries(
    groups,
  )
    .map(
      ([id]) =>
        `<option value="${id}">${esc({ singleKb: "Single kettlebell", doubleKb: "Double kettlebell", twoHandClub: "One club · two-hand grip", singleArmClub: "One club · single-arm grip", doubleClub: "Double club" }[id])}</option>`,
    )
    .join(
      "",
    )}</select></label>${[0, 1, 2].map((i) => `<label>Component ${i + 1}${i === 2 ? " (optional)" : ""}<select data-complex-slot="${i}">${i === 2 ? '<option value="">None</option>' : ""}${groups.singleKb.map((id, j) => `<option value="${id}" ${i < 2 && j === i ? "selected" : ""}>${esc(E.MOVES[id].name)}</option>`).join("")}</select></label>`).join("")}<p class="small muted">Start kettlebell and double-club sequences with their clean/setup. Use only transitions you control; compatible equipment does not certify technique. Saving creates no practice credit. To change a sequence, pause it and save a new one so old records stay accurate.</p><button id="save-complex" class="button secondary">Save complex</button></details>`;
}
function contextualReviewButton(id) {
  return Q.contextualLoadReview(state, id, { now: today(), readiness })
    ? `<button class="button secondary smallbtn" data-contextual-load="${esc(id)}">Review familiar next weight</button>`
    : "";
}
function reviewContextualLoad(id) {
  if (draft) {
    alert("Finish or discard the active workout before changing its working weight.");
    return;
  }
  const r = Q.contextualLoadReview(state, id, { now: today(), readiness });
  if (!r) return;
  const answer = prompt(
    E.MOVES[id].name +
      ": current " +
      r.currentWeight +
      " " +
      E.MOVES[id].unit +
      ". " +
      r.reason +
      " Keep the current weight unless you have already practiced the next weight with stable control. Enter a familiar owned weight (" +
      r.options.join(", ") +
      ") to confirm that control, or Cancel to maintain. This starts a fresh cycle and grants no completed-work credit.",
    String(r.options[0]),
  );
  if (answer === null) return;
  try {
    const next = Q.chooseContextualLoad(state, id, Number(answer), {
      now: today(),
      readiness,
      confirmedControl: true,
    });
    if (!persistTraining(next, null)) return;
    state = next;
    render();
    if (document.getElementById("movement-history-dialog")?.open) openMovementHistory(id);
  } catch (error) {
    alert(error.message);
  }
}
function focusedLoadReviews() {
  const reviews = Object.keys(E.MOVES)
    .map((id) => Q.loadReview(state, id, { now: today() }))
    .filter(Boolean);
  return reviews.length
    ? card(
        "Review changed equipment",
        reviews
          .map(
            (r) =>
              `<p>${esc(E.MOVES[r.id].name)}: ${esc(r.missing.join(", "))} ${esc(E.MOVES[r.id].unit)} is no longer available.</p>${r.held ? "<p>Review the pain hold in the Training Log first.</p>" : r.options.length ? `<button class="button secondary smallbtn" data-replace-weight="${esc(r.id)}">Choose familiar owned weight</button>` : '<p class="small">Add suitable owned equipment in Settings to resume this movement.</p>'}${r.profile === "wave" ? '<p class="small muted">Selecting a replacement starts a fresh volume cycle. Previous heavy/light programming and actual work remain saved.</p>' : ""}`,
          )
          .join(""),
      )
    : "";
}
function developmentOpportunity() {
  const d = Q.development(state, { now: today(), readiness });
  return d
    ? card(
        "Develop when familiar",
        `<p>Your supporting practice opens an option: <strong>${esc(E.MOVES[d.id].name)}</strong>.</p><p class="small muted">Keep training as usual until the movement and a starting load are familiar. Its cycle fits into an existing movement slot.</p><button class="button secondary" data-instruction="${esc(d.id)}" data-development-option="${esc(d.id)}">Review this movement</button>`,
      )
    : "";
}
function focusedStartingLoads(open = false) {
  const ids = Q.starters(state);
  if (!ids.length) return "";
  const id = ids[0];
  return `<details class="card" id="focused-starting-loads" ${open ? "open" : ""}><summary>Finish setting starting loads</summary><p class="small muted">These enabled foundational movements still need a starting weight. Choose a weight you already control. Set each once; this prompt disappears when they are filled. Other movements get their own load review when introduced. You can also set these in Settings.</p><label>Movement<select id="coach-start-move">${ids.map((id) => `<option value="${id}">${esc(E.MOVES[id].name)}</option>`).join("")}</select></label><label>Owned load<select id="coach-start-weight">${E.availableWorkingLoads(
    state,
    id,
  )
    .map((w) => `<option value="${w}">${w} ${esc(E.MOVES[id].unit)}</option>`)
    .join(
      "",
    )}</select></label><button id="coach-save-start" class="button secondary">Use starting load</button></details>`;
}
// Introductory trials are separate from workout records. Only an explicit final
// confirmation sets provisional baselines, never earned sets or skill evidence.
function introductionReport() {
  if (!state.introduction?.trials.length) return "";
  const rows = I.recommendations(state, today());
  return `<details class="card" id="introduction-report"><summary>Introduction · ${state.introduction.visits.length} of 6 sessions</summary><p class="small muted">Practice reports establish provisional loads, not completed programming cycles.</p>${rows.map((r) => `<div class="list-item">${movementLink(r.id)} · <strong>${r.weight ? r.weight + " " + E.MOVES[r.id].unit + " provisional" : "More practice / load review"}</strong><p class="small muted">${esc(r.reason)}</p>${E.stateFor(state, r.id, { now: today() }).hold ? `<button class="button secondary smallbtn" data-resolve-pain="${esc(r.id)}">Review before resuming</button>` : ""}</div>`).join("")}${state.introduction.visits
    .map(
      (v) =>
        `<details><summary>Session ${v.session + 1} · ${v.date}</summary>${state.introduction.trials
          .filter((t) => t.session === v.session)
          .map(
            (t) =>
              `<p class="small">${esc(E.MOVES[t.id].name)} · ${t.weight} ${E.MOVES[t.id].unit} · ${t.reps} reps · ${esc(t.technique)} / ${esc(t.effort)}${t.notes ? " · " + esc(t.notes) : ""}</p>`,
          )
          .join("")}</details>`,
    )
    .join("")}</details>`;
}
// Train shows the queued learning visit; its forms open only on Start/Continue.
function introductionOverview() {
  const n = state.introduction.visits.length,
    complete = n === 6;
  const next = C.project(state, today(), undefined, { minutes: todayMinutes, limit: 1 })[0];
  const ready = complete || next?.date === today();
  const plan = next?.plan || I.plan(state, today(), todayMinutes, Math.min(n, 5));
  const tasks = I.tasks(state, Math.min(n, 5));
  const hasEquipment = tasks.some((t) => E.availableWorkingLoads(state, t.id).length);
  const started = state.introduction.trials.some((t) => t.session === n);
  return `<section class="hero"><h1>Train</h1></section><div id="introduction-next"><section class="selected-workout" id="selected-workout"><h2>${complete ? "Review starting weights" : `Intro Workout Session ${n + 1}/6`}</h2><p>${complete ? "Six sessions completed" : esc(next?.date || "Training paused")}</p><p class="small muted">Learn and establish starting weights</p>${!complete ? `${prepSection(plan, "warmup")}<div class="introduction-movements">${tasks.map((t) => `<div class="list-item">${movementLink(t.id)}<p class="rx">${t.id === "getup" ? "1 easy rep" : "3 easy reps"}${E.MOVES[t.id].side === 2 ? " per side" : ""} · establish weight during practice</p></div>`).join("")}</div>${prepSection(plan, "cooldown")}` : ""}<button class="button full" id="intro-open" ${ready && (hasEquipment || complete) ? "" : "disabled"}>${complete ? "Review starting weights" : started ? "Continue introduction workout" : "Start introduction workout"}</button>${!hasEquipment && !complete ? '<p>First add your equipment in Settings.</p><button class="text-button" id="intro-setup">Set up equipment</button>' : !ready ? '<p class="small muted">Your next practice stays queued while you recover.</p>' : ""}<button class="text-button" id="intro-calendar">View introduction calendar</button></section></div>${mobilityPanel()}${activityForm()}`;
}
function introductionSettings() {
  const i = state.introduction,
    active = I.active(state);
  const pairs = I.TASKS.map(
    (t, n) =>
      `<li><strong>Session ${n + 1}</strong> · ${esc(E.MOVES[t.kb].name)} + ${esc(E.MOVES[t.club].name)}</li>`,
  ).join("");
  return `<details class="card introduction-settings" id="introduction-settings"><summary>Learn and Establish Starting Weights</summary><p>Choose the guided introduction, or enter movements and weights you already know manually.</p><h3>Six sessions · about two weeks</h3><p class="small">Three days per week, with recovery between visits. Each visit pairs one kettlebell and one club movement when both tools are selected. Missed visits stay queued; soreness or fatigue adds rest.</p><ol class="introduction-pairings">${pairs}</ol><h3>Find a comfortable starting weight</h3><p class="small">Read the movement lesson. If it is new, start with unloaded preparation. For a familiar movement, try three easy reps (one for a get-up), rest about two minutes, and record the weight, actual reps, control and effort. Check both sides. Choose a lighter weight manually if it feels too hard. Keep it to a few short sets. Your lightest controlled, manageable trial becomes a provisional starting point—not a maximum.</p><p class="small">After six sessions, review the suggested starting points. Accepted results fill in familiar movements and starting weights under <strong>KB Fundamentals</strong> and <strong>Club Fundamentals</strong>. Movements needing more practice remain unqualified. Existing history and established working loads stay protected.</p>${i ? `<p class="small">${i.visits.length} of 6 sessions completed${i.status === "complete" ? " · starting points reviewed" : i.status === "skipped" ? " · manual setup selected" : ""}</p>` : ""}${active && i.trials.length ? '<details><summary>Introduction options</summary><button class="button secondary smallbtn" id="intro-begin">Restart introduction</button></details>' : ""}<div class="introduction-choices"><button class="button secondary" id="intro-manual">I’ll fill them in manually</button><button class="button" id="${active ? "intro-home" : "intro-begin"}">Yeah, let’s start here</button></div></details>`;
}
// Manual setup uses the existing fields; it does not invent practice or progress.
function openFundamentalSettings() {
  tab = "settings";
  render(false);
  document.querySelectorAll(".familiarity-controls").forEach((el) => (el.open = true));
  document.querySelector(".familiarity-controls")?.scrollIntoView({ block: "start" });
}
function introductionPage() {
  const i = state.introduction,
    n = i.visits.length,
    complete = n === 6,
    plan = I.plan(state, today(), todayMinutes);
  const opportunity = C.project(state, today(), undefined, { minutes: todayMinutes, limit: 1 })[0];
  const due = opportunity?.date || I.due(state),
    ready = !complete && !E.trainingPaused(state, today()) && due === today();
  if (
    !complete &&
    !I.tasks(state, Math.min(n, 5)).some((t) => E.availableWorkingLoads(state, t.id).length)
  )
    return `<section class="hero"><h1>Welcome to Strength Lab</h1></section><section class="card"><h2>Learn and establish starting weights</h2><p>Six easy sessions over two weeks, with one kettlebell and one club task when those tools are selected. First tell the app what equipment you have.</p><button class="button" id="intro-setup">Set up equipment</button><p class="small muted">You can skip the introduction in Settings. No past training is erased.</p></section>`;
  if (complete)
    return `<button class="text-button" id="intro-back">‹ Back to Train</button><section class="hero"><h1>Introduction complete</h1></section><section class="card"><p>Review these provisional starting points. Movements that need practice remain unqualified; paired tools and complexes still need their own demonstrated foundations.</p>${introductionReport()}${!I.recommendations(state, today()).some((r) => r.weight) ? '<p>No loaded starting points are confirmed yet. Keep using unloaded preparation or review equipment, then repeat the introduction when ready.</p><button class="button secondary" id="intro-begin">Repeat introduction</button>' : ""}<button class="button" id="intro-apply">Use these starting points</button><p class="small muted">No cycle progress is awarded. Existing training history is preserved; established loads only change through an eligible return-load reduction.</p></section>`;
  const task = I.TASKS[n],
    trials = i.trials.filter((t) => t.session === n);
  return `<button class="text-button" id="intro-back">‹ Back to Train</button><section class="hero"><h1>Intro Workout Session ${n + 1}/6</h1></section><section class="card"><h2>Learn and establish starting weights</h2><p>Three sessions per week · next: ${esc(due || "review in Settings")}</p><p>${esc(task.note)}</p><p class="small muted">Keep this easy. Preparation stays unloaded unless a genuinely easy familiar load is selected. Use a simpler task when the movement is new; stop if anything hurts.</p>${!ready ? "<p>Recovery day. The next practice stays queued; there is no catch-up workout.</p>" : ""}</section>${prepSection(plan, "warmup")}<button class="button secondary smallbtn" data-intro-time="480" ${ready ? "" : "disabled"}>Time warmup · 8 min</button>${simpleTimer.introKind === "warmup" && !simpleTimer.editing ? timerControls("Warmup") : ""}${I.tasks(
    state,
  )
    .map((t) => {
      const owned = E.availableWorkingLoads(state, t.id),
        rows = trials.filter((x) => x.id === t.id),
        pain = E.stateFor(state, t.id, { now: today() }).hold;
      return `<section class="card intro-task" data-intro-task="${t.id}"><h2>${movementLink(t.id)}</h2><p>Learn: ${movementLink(t.id)} · Easier preparation: ${movementLink(t.prep)}</p><p class="small muted">Start unloaded. For a familiar movement, try ${t.id === "getup" ? 1 : 3} easy repetitions${E.MOVES[t.id].side === 2 ? " per side" : ""}, then rest about two minutes. Use only a few short sets; do not chase a maximum. There is no need to fill the whole workout time.</p>${rows.map((r) => `<p class="small">${r.variant === "preparation" ? "Preparation" : r.weight + " " + E.MOVES[t.id].unit} · ${r.reps} reps · ${esc(r.technique)} · ${esc(r.effort)}</p>`).join("")}${rows.length ? `<p class="small">${rows.at(-1).technique === "pain" ? "Stop this movement. Review before resuming; do not try another weight today." : rows.at(-1).technique !== "controlled" || rows.at(-1).variant === "preparation" ? "Keep practicing the simpler version. Review the lesson before attempting a loaded full movement." : rows.at(-1).effort === "tooHard" ? "Rest, then choose a lighter owned weight or return to unloaded preparation. Do not test heavier today." : rows.at(-1).bothSides && rows.at(-1).reps > 0 && rows.at(-1).weight > 0 ? "This can be a provisional starting weight. You do not need to test heavier; repeat an easy set if useful." : "Confirm controlled repetitions on both sides before choosing a starting weight."}</p>` : ""}${pain ? `<p class="notice">${esc(pain)}</p><button class="button secondary smallbtn" data-resolve-pain="${esc(t.id)}">Review before resuming</button>` : ""}<fieldset ${!ready || pain || rows.length >= (todayMinutes < 45 ? 2 : 3) ? "disabled" : ""}><label>Practice<select data-intro-field="variant"><option value="preparation">Unloaded preparation / component</option><option value="target">The full movement</option></select></label><label class="row small"><input type="checkbox" data-intro-field="familiar">I know the full movement and its safe start/finish</label><div class="two"><label>Load (${E.MOVES[t.id].unit})<select data-intro-field="weight"><option value="0">Unloaded</option></select></label><label>Reps actually done${E.MOVES[t.id].side === 2 ? " per side" : ""}<input type="number" min="0" max="5" data-intro-field="reps" value="${t.id === "getup" ? 1 : 3}"></label></div><label class="row small"><input type="checkbox" data-intro-field="bothSides">Matched both sides, or this is a two-hand movement</label><label>Technique<select data-intro-field="technique"><option value="">Choose feedback</option><option value="controlled">Controlled and repeatable</option><option value="uncertain">Uncertain / needs practice</option><option value="pain">Pain — stop this movement</option></select></label><label>Effort<select data-intro-field="effort"><option value="">Choose feedback</option><option value="easy">Easy · several good reps left</option><option value="manageable">Manageable · a few good reps left</option><option value="tooHard">Too hard — reduce or stop</option></select></label><label>Optional note<input data-intro-field="notes" maxlength="1000"></label><button class="button secondary" data-intro-save="${t.id}">Record practice set</button></fieldset>${!owned.length ? "<p>No usable owned load is configured. Review equipment in Settings.</p>" : ""}</section>`;
    })
    .join(
      "",
    )}${prepSection(plan, "cooldown")}<button class="button secondary smallbtn" data-intro-time="600" ${ready ? "" : "disabled"}>Time cooldown · 10 min</button>${simpleTimer.introKind === "cooldown" && !simpleTimer.editing ? timerControls("Cooldown") : ""}<section class="card"><label>Recovery since the last session<select id="intro-recovery"><option value="recovered">Recovered / first session</option><option value="sore">Still sore</option><option value="fatigued">Unusually fatigued</option></select></label><label class="row small"><input type="checkbox" id="intro-prepared">I completed the warmup</label><label class="row small"><input type="checkbox" id="intro-cooled">I completed the cooldown</label><button class="button full" id="intro-finish" ${ready ? "" : "disabled"}>Finish introduction session</button><p class="small muted">Soreness or fatigue adds recovery time. Six sessions can take longer than two weeks.</p><p id="intro-message" role="status"></p></section>`;
}
document.addEventListener("change", (e) => {
  const card = e.target.closest("[data-intro-task]");
  if (!card) return;
  if (["variant", "familiar"].includes(e.target.dataset.introField)) {
    const id = card.dataset.introTask,
      full =
        card.querySelector('[data-intro-field="variant"]').value === "target" &&
        card.querySelector('[data-intro-field="familiar"]').checked;
    const weights = card.querySelector('[data-intro-field="weight"]');
    weights.innerHTML =
      '<option value="0">Unloaded</option>' +
      (full
        ? E.availableWorkingLoads(state, id)
            .map((w) => `<option value="${w}">${w}</option>`)
            .join("")
        : "");
  }
});

// One-time calendar changes never alter weekly preferences or completed work.
function updateChangeDayChoice() {
  const input = $("#change-day-date");
  $("#change-day-error").textContent = "";
  const valid = input.value && input.checkValidity();
  $("#save-change-day").disabled = !valid;
  if (!valid) return;
  const date = C.nextScheduledDay(state, input.value);
  $("#change-day-rest-label").textContent = date
    ? "Rest on " +
      new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(date + "T12:00:00Z")) +
      " instead"
    : "Rest on the following scheduled day instead";
}
document.addEventListener("change", (e) => {
  if (e.target.id === "change-day-date") updateChangeDayChoice();
});
function renderToday() {
  if (I.active(state) && !draft)
    return introductionWorkoutOpen ? introductionPage() : introductionOverview();
  if (draft && !trainOverview)
    return (
      '<button class="button secondary" id="back-to-train">‹ Back to Train</button>' +
      (draft.plan.coachVersion
        ? ""
        : '<section class="card"><p>Recovered workout from the previous app. Finish or discard it; new workouts use the focused coach.</p></section>') +
      renderNotebookWorkout()
    );
  const next = C.project(state, today(), undefined, {
      minutes: todayMinutes,
      readiness,
      limit: 1,
    })[0],
    bundle = N.adjusted(state, { minutes: todayMinutes, readiness }),
    p = draft
      ? draft.plan
      : next?.date !== today() && next?.plan?.items.length
        ? next.plan
        : bundle.plan,
    available = !draft && next?.date === today() && p.items.length;

  const returnIntro =
    !draft && I.shouldRecommend(state, today())
      ? '<details class="card"><summary>Returning after time away?</summary><p>Revisit fundamentals and comfortable weights with six easy introduction sessions. Your history stays saved.</p><button class="button secondary" id="intro-begin">Learn and establish starting weights</button></details>'
      : "";
  const resume = draft
    ? `<section class="card" id="saved-workout"><h2>Workout in progress</h2><p>Your written workout and recorded sets are saved. Resume without starting another workout.</p><button class="button full" id="resume-workout">Resume Workout</button></section>`
    : "";

  return `<section class="hero"><h1>Train</h1></section>${resume}${returnIntro}<section id="selected-workout" class="selected-workout"><div class="workout-date-row"><h2>${draft ? "Saved workout" : p.paused ? "Training paused" : p.restDay ? "Recovery today" : p.items.length ? "Your next workout" + (next?.date ? '<span class="next-workout-date">' + new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(next.date + "T12:00:00Z")) + "</span>" : "") : "Ready when you are"}</h2>${!draft && next && !p.paused ? `<button id="change-workout-day" class="text-button" ${mobilityStartedAt ? "disabled" : ""}>Change day</button>` : ""}</div><section class="train-quick-controls"><div class="train-control-row"><label><span>Time</span><select id="today-minutes" aria-label="Workout duration" ${draft ? "disabled" : ""}>${durationOptions(true)}</select></label><label><span>Readiness</span><select id="today-readiness" aria-label="Today's readiness" ${draft ? "disabled" : ""}>${readinessOptions(true)}</select></label></div></section>${p.items.length ? `<p class="small muted">Equipment and weights below · planned ${p.total} of ${p.budget.total} minutes</p>${prepSection(p, "warmup")}${p.items.map((rx) => `<div class="list-item compact-movement"><div>${movementLink(rx.id)}: <span class="rx">${compactPrescription(rx, false)}</span>${rx.role === "primer" && !rx.bodyweight ? '<p class="small muted">Supporting foundation for your selected tools.</p>' : ""}${contextualReviewButton(rx.id)}${rx.returnLoadReview ? `<button class="button secondary smallbtn return-weight-review" data-reentry-load="${esc(rx.id)}">It’s been a while, review weight</button>` : ""}</div></div>`).join("")}${prepSection(p, "cooldown")}${draft ? '<p class="small muted">This is your saved prescription. Use Resume Workout above to continue.</p>' : `<button id="start" class="button full" ${available && !mobilityStartedAt ? "" : "disabled"}>Start Workout</button>`}${!draft && !available && next ? `<p class="small">Next opportunity: ${esc(next.date)}. Mobility is available today.</p>` : ""}` : `${p.paused ? `<p>Training is paused. Your next unfinished workout is saved.</p><button class="button secondary" data-tab="settings">Resume in Settings</button>` : p.restDay ? "<p>Your recorded work is saved. Choose recovery or mobility today.</p>" : p.held.length ? '<p>A movement is on hold. Review it in the Training Log before resuming.</p><button class="button secondary" data-tab="progress">Review training</button>' : p.timeBlocked.some((x) => x.cannotFitAlone) ? "<p>The complete current prescription needs more time. Choose a longer workout; warmup and cooldown remain protected.</p>" : '<p>Set up your equipment and familiar starting loads, or choose mobility today.</p><button class="button" data-learn-settings>Training setup</button>'}${next ? `<p class="small">Next strength opportunity: ${esc(next.date)}</p>` : ""}`}</section>${p.timeBlocked
    .filter((x) => x.cannotFitAlone && x.role !== "maintenance")
    .slice(0, 1)
    .map(
      (x) =>
        `<p class="notice">${esc(E.MOVES[x.id].name)} needs at least ${x.minimumTotalMinutes} minutes with warmup and cooldown. Choose a longer workout to continue that goal; other suitable work remains available.</p>`,
    )
    .join(
      "",
    )}${!p.restDay && !p.paused ? developmentOpportunity() : ""}${focusedLoadReviews()}${focusedStartingLoads(!p.items.length && !p.restDay && !p.paused)}${mobilityPanel()}${correctionNotice?.startsWith("Activity saved") ? `<p class="small" role="status">${esc(correctionNotice)}</p>` : ""}${activityForm()}`;
}

function setEditor(rx, item, i, history = false) {
  const attr = history ? "data-hset" : "data-set",
    key = (history ? "history" : "active") + ":" + i,
    plan = history ? historyEdit.edit.plan : draft.plan,
    transition = i < plan.items.length - 1 ? rx.betweenExercises || rx.rest : 0;
  return `<details data-editor="${key}" ${openEditors.has(key) ? "open" : ""}><summary>Actual sets · tap to collapse</summary><p class="small muted">${rx.legacyTargetUnverified ? "Original target load was not saved in this older record." : "Written target stays " + dose(rx) + " · " + loadText(rx) + "."}</p><div class="simple-set-head"><span>Set</span><span>${esc(rx.unit)}</span><span>${rx.timed ? "Seconds" : "Reps"}</span><span>Rest, sec</span></div>${item.sets
    .map((set, j) => {
      const last = j === item.sets.length - 1,
        rest = last ? (set.transitionSeconds ?? transition) : (set.restSeconds ?? rx.rest),
        restKey = last ? "transitionSeconds" : "restSeconds";
      return `<div class="simple-set-row"><span>${j + 1}</span><label><span class="sr">Weight set ${j + 1}</span><input type="number" min="0" step="0.5" ${rx.bodyweight ? "readonly" : ""} ${attr}="${i}:${j}:weight" value="${set.weight}"></label><label><span class="sr">${rx.timed ? "Seconds" : "Reps"} set ${j + 1}</span><input type="number" min="0" ${attr}="${i}:${j}:reps" value="${set.reps}"></label><label><span class="sr">${last ? "Transition" : "Rest"} set ${j + 1}</span><input type="number" min="0" ${attr}="${i}:${j}:${restKey}" value="${rest}"></label></div>${last ? `<p class="small muted">Transition planned ${transition}s${set.transitionSeconds !== undefined ? " · actual " + set.transitionSeconds + "s · additional " + Math.max(0, set.transitionSeconds - transition) + "s" : ""}</p>` : ""}${rx.station?.kind === "rowBar" ? `<details class="method-fields"><summary>Row setup · set ${j + 1}</summary><label>Actual bar height (cm)<input type="number" min="1" max="250" step="0.5" ${attr}="${i}:${j}:stationHeightCm" value="${esc(set.stationHeightCm ?? rx.station.heightCm)}"></label><label>Actual leg position<select ${attr}="${i}:${j}:legPosition"><option value="bent" ${set.legPosition !== "straight" ? "selected" : ""}>Bent knees</option><option value="straight" ${set.legPosition === "straight" ? "selected" : ""}>Straight legs — modified work</option></select></label><p class="small muted">Changing setup records actual work without progression credit against the written setup.</p></details>` : ""}${rx.station?.kind === "stepPlatform" ? `<details class="method-fields"><summary>Platform setup · set ${j + 1}</summary><label>Actual platform height (cm)<input type="number" min="1" max="100" step="0.5" ${attr}="${i}:${j}:stationHeightCm" value="${esc(set.stationHeightCm ?? rx.station.heightCm)}"></label><label>Actual stepping pattern<select ${attr}="${i}:${j}:stepPattern"><option value="alternating" ${set.stepPattern !== "static" ? "selected" : ""}>Alternating lead</option><option value="static" ${set.stepPattern === "static" ? "selected" : ""}>Static foot</option></select></label><p class="small muted">Changed height or pattern records modified work without credit against the written setup. Record actual repetitions for both lead legs below.</p></details>` : ""}${rx.side === 2 || rx.roundSeconds || rx.continuous ? `<details class="method-fields" ${rx.durationScope === "total" ? "open" : ""}><summary>${rx.profile === "hipDropTimed" ? "Required actual hip touches per side" : rx.durationScope === "total" ? "Required actual get-ups per side" : "Sides / method details · set " + (j + 1)}</summary>${rx.side === 2 ? `<div class="two"><label>Left ${rx.profile === "hipDropTimed" ? "touches" : rx.durationScope === "total" ? "reps" : "actual"}<input type="number" min="0" ${attr}="${i}:${j}:leftReps" value="${set.leftReps ?? (rx.durationScope === "total" ? 0 : "")}"></label><label>Right ${rx.profile === "hipDropTimed" ? "touches" : rx.durationScope === "total" ? "reps" : "actual"}<input type="number" min="0" ${attr}="${i}:${j}:rightReps" value="${set.rightReps ?? (rx.durationScope === "total" ? 0 : "")}"></label></div><label class="row small">Both sides / directions<input type="checkbox" ${attr}="${i}:${j}:bothSides" ${set.bothSides !== false ? "checked" : ""}></label>` : ""}${rx.roundSeconds ? `<label>Actual round interval (sec)<input type="number" min="0" ${attr}="${i}:${j}:roundSeconds" value="${set.roundSeconds ?? rx.roundSeconds}"></label><label class="row small">Prescribed cadence maintained<input type="checkbox" ${attr}="${i}:${j}:timingValid" ${set.timingValid !== false ? "checked" : ""}></label>` : ""}${rx.continuous || rx.withinSetContinuous ? `<label class="row small">Continuous controlled work<input type="checkbox" ${attr}="${i}:${j}:continuous" ${set.continuous !== false ? "checked" : ""}></label>` : ""}</details>` : ""}<details class="partial-set"><summary>Skipped / partial set ${j + 1}</summary><label class="row small">Not performed<input type="checkbox" ${attr}="${i}:${j}:skipped" ${set.skipped ? "checked" : ""}></label><label class="row small">Performed<input type="checkbox" ${attr}="${i}:${j}:done" ${set.done ? "checked" : ""}></label>${!history ? `<button class="done" data-check="${i}:${j}">${set.done ? "✓" : "Record set performed"}</button>` : ""}<button class="button secondary smallbtn" data-remove-set="${history ? "history" : "active"}:${i}:${j}">Remove set ${j + 1}</button></details>`;
    })
    .join(
      "",
    )}<div class="buttonrow"><button class="button secondary smallbtn" data-add-set="${history ? "history" : "active"}:${i}">Add set</button><button class="button secondary smallbtn" data-movement-done="${history ? "history" : "active"}:${i}">Mark movement performed</button><button class="button secondary smallbtn" data-movement-skip="${history ? "history" : "active"}:${i}">Mark movement unperformed</button></div><details><summary>Technique / note</summary><label>Technique<select ${history ? "data-hquality" : "data-quality"}="${i}">${[
    ["clean", "Clean and repeatable"],
    ["minor", "Minor corrections"],
    ["hard", "Too hard / incomplete"],
    ["breakdown", "Technique broke down"],
    ["pain", "Pain / discomfort"],
  ]
    .map(([v, l]) => `<option value="${v}" ${item.quality === v ? "selected" : ""}>${l}</option>`)
    .join(
      "",
    )}</select></label><label class="row small">Pain or unusual discomfort<input type="checkbox" ${history ? "data-hpain" : "data-pain"}="${i}" ${item.pain ? "checked" : ""}></label><label>Note<input ${history ? "data-hnote" : "data-item-note"}="${i}" value="${esc(item.note || "")}"></label></details></details>`;
}
function prescribedPacing() {
  if (!draft || T.mode(draft) === "manual" || draft?.clock?.guided) return "";
  const clock = activeTimer();
  return `<details id="optional-timer" ${timerPanelOpen ? "open" : ""}><summary>Prescribed pacing · ${esc(T.mode(draft))}</summary><section id="clock" class="card"><p class="small">Follows this workout’s preparation, work and rests. Repetition sets stay untimed. Starting prescribed pacing pauses custom intervals, and starting custom intervals pauses prescribed pacing. Neither timer checks sets or saves physical work.</p><p>${esc(clock?.label || "Workout pacing")}</p>${clock?.cooldownRow !== undefined && draft.cooldownRows?.[clock.cooldownRow]?.sides === 2 ? '<p class="small muted">Extend on the first side; the other side matches.</p>' : ""}<strong role="timer">${clock?.untimed ? "REPS" : formatTime(timerRemaining(clock))}</strong><div class="two"><button class="button" data-clock="primary">${clock?.untimed ? "Next pacing step" : clock?.running ? "Pause pacing" : clock?.completed ? "Continue pacing" : "Start / resume pacing"}</button>${T.canExtendCooldown(draft) ? '<button class="button secondary" data-clock="add">Add 30 seconds</button>' : ""}<button class="button secondary" data-clock="next">${draft.stage === "cooldown" ? "Next movement / side" : "Next pacing step"}</button><button class="button secondary" data-clock="previous">Previous pacing step</button><button class="button secondary" data-clock="restart">Restart pacing step</button></div></section></details>`;
}
function renderNotebookWorkout() {
  const p = draft.plan,
    legacy = draft.notebookVersion !== 1;
  return `${timerControls()}${prescribedPacing()}<div class="workout-title"><div class="eyebrow">${esc(draft.stage)}${durationDisclosure(p)}</div><h1>${esc(p.day.name)}</h1></div>${prepSection(p, "warmup", draft.stage === "warmup")}<div id="workout-overview">${p.items.map((rx, i) => `<section class="notebook-exercise"><div class="row"><label class="quick-complete-label quick-left">${""}<input type="checkbox" data-quick-complete="${i}" ${draft.items[i].sets.length && draft.items[i].sets.every((set) => set.done && !set.skipped) ? "checked" : ""} aria-label="Complete all prescribed sets for ${esc(rx.name)}"></label><div>${movementLink(rx.id)}<p class="rx">${compactPrescription(rx)}</p>${rx.timed && rx.side === 1 && !rx.roundSeconds && !rx.continuous ? `<button class="button secondary smallbtn" data-prescribed-timer="${i}">Use prescribed intervals</button>` : ""}</div><div class="quick-complete"><span class="quick-status">${draft.items[i].sets.length && draft.items[i].sets.every((set) => set.done && !set.skipped) ? "Done" : draft.items[i].sets.some((set) => set.done) ? "Partial" : "Pending"}</span><button class="button secondary smallbtn" data-edit-movement="active:${i}" aria-label="Edit ${esc(rx.name)}">Edit</button></div></div>${N.prescribedSets(rx, draft.items[i]).length ? `<button class="button secondary smallbtn" data-record-prescribed="${i}">Record ${N.prescribedSets(rx, draft.items[i]).length} prescribed set${N.prescribedSets(rx, draft.items[i]).length === 1 ? "" : "s"}</button><p class="small muted">Confirm only work you actually completed on both sides. Use Edit for changed or partial work.</p>` : ""}${setEditor(rx, draft.items[i], i)}</section>`).join("")}</div>${prepSection(p, "cooldown", draft.stage === "cooldown")}<label class="session-note-label">Session note<textarea id="notes">${esc(draft.notes || "")}</textarea></label><button class="button secondary smallbtn" id="discard">Discard Workout</button><p class="small muted">${legacy ? "Recovered older draft: only recorded sets are saved." : "Only checked or individually recorded sets count. Unchecked movements remain unperformed."}</p><button class="button full" id="save-workout">Finish Workout</button>`;
}
function renderHistory() {
  const sessions = (historyView ? state.sessions.filter((x) => x.id === historyView) : []).sort(
    (a, b) => b.date.localeCompare(a.date),
  );
  return `<section class="history-list"><h2>Training log</h2>${sessions.length ? sessions.map((x) => `<details data-history="${esc(x.id)}" ${historyEdit?.id === x.id || historyView === x.id ? "open" : ""}><summary>${esc(x.date)} · ${esc(x.title)}<span class="small muted history-summary">${esc(x.status || N.status(x.items))} · ${x.items.reduce((n, y) => n + y.actualSets, 0)} recorded sets</span></summary>${historyEdit?.id === x.id ? `<div id="history-editor"><label>Completion status<select id="history-outcome"><option value="complete" ${historyEdit.edit.outcome !== "partial" ? "selected" : ""}>Completed with recorded actuals</option><option value="partial" ${historyEdit.edit.outcome === "partial" ? "selected" : ""}>Partial / stopped early</option></select></label><label>Actual date<input type="date" id="history-date" value="${historyEdit.edit.date}"></label>${historyEdit.edit.plan.items.map((rx, i) => `<section class="notebook-exercise"><div class="row">${movementLink(rx.id)}<button class="button smallbtn secondary" data-edit-movement="history:${i}">Edit</button></div><p class="rx">${rx.legacyTargetUnverified ? "Historical reference (original load unknown)" : "Written"}: ${compactPrescription(rx)}</p>${setEditor(rx, historyEdit.edit.items[i], i, true)}</section>`).join("")}<label>Session note<textarea id="history-notes">${esc(historyEdit.edit.notes)}</textarea></label><label>Correction reason<input id="correction-reason" value="Correct recorded actuals"></label><p class="small">Saving replays progression and eligibility, rebuilds unfinished queues and removes affected pending load choices. Past workouts are preserved.</p><button class="button" id="save-correction">Save correction</button><button class="button secondary" id="cancel-correction">Cancel</button></div>` : `${x.items.map((y) => `<div class="list-item"><div>${movementLink(y.id)}<p class="small muted">${y.actualSets} × ${y.actualReps}${y.durationScope === "total" ? " sec total" : ""} · ${y.weight || "—"} ${esc(y.unit)}</p>${Array.isArray(y.sets) ? `<details><summary>Actual sets</summary><ol>${y.sets.map((set) => `<li class="small">${set.done && !set.skipped ? `${set.reps}${y.prescription?.timed ? " sec" : " reps"} · ${set.weight} ${esc(y.unit)}${set.leftReps !== undefined ? " · left " + set.leftReps + ", right " + set.rightReps : ""}${set.stationHeightCm !== undefined ? " · " + (y.prescription?.station?.kind === "stepPlatform" ? "platform " + esc(set.stationHeightCm) + " cm, " + esc(set.stepPattern) : "bar " + esc(set.stationHeightCm) + " cm, " + esc(set.legPosition) + " legs") : ""}${set.restSeconds !== undefined ? " · rest " + set.restSeconds + "s" : ""}${set.roundSeconds !== undefined ? " · round " + set.roundSeconds + "s" : ""}` : "Not performed"}</li>`).join("")}</ol></details>` : ""}${y.note ? `<p class="small">${esc(y.note)}</p>` : ""}</div></div>`).join("")}${x.notes ? `<p>${esc(x.notes)}</p>` : ""}<button class="button secondary smallbtn" data-edit-history="${esc(x.id)}">Correct workout</button>`}${x.adjustments ? `<details><summary>Original and adjusted plan</summary><p class="small">Normal ${x.adjustments.normalMinutes} min → ${x.adjustments.minutes} min · ${esc(x.adjustments.readiness)}</p>${(x.originalPlan?.items || []).map((rx) => `<p class="small">Originally: ${esc(rx.name)} · ${dose(rx)} · ${loadText(rx)}</p>`).join("")}${(x.plan?.items || []).map((rx) => `<p class="small">Adjusted: ${esc(rx.name)} · ${dose(rx)} · ${loadText(rx)}</p>`).join("")}${x.adjustments.changes.map((line) => `<p class="small">${esc(line)}</p>`).join("")}</details>` : ""}${x.corrections?.length ? `<details><summary>Correction history · ${x.corrections.length}</summary>${x.corrections.map((c) => `<p class="small">${esc(c.at)} · ${esc(c.reason)}</p>`).join("")}<p class="small">Last edited: ${esc(x.lastEdited)}</p><button class="button secondary smallbtn" data-undo-correction="${esc(x.id)}">Restore previous version</button></details>` : ""}<button class="button smallbtn danger" data-delete="${esc(x.id)}">Delete entry</button></details>`).join("") : '<p class="empty">No workouts recorded yet.</p>'}</section>`;
}
function lessonNotice(id, compact = false) {
  const entry = Learning.instruction(id);
  if (entry.coverage === "reviewed outline") return "";
  return compact
    ? `<span class="small warning" data-incomplete-lesson="${esc(id)}">Instruction incomplete</span>`
    : `<p class="notice" data-incomplete-lesson="${esc(id)}"><strong>Instruction incomplete.</strong> This is not a complete technique lesson. ${esc(entry.coverage)}</p>`;
}
function developmentReview(id) {
  const offered = Q.development(state, { now: today(), readiness }),
    d = offered?.id === id ? offered : Q.techniqueReview(state, id, { now: today() });
  if (!d || draft || !storageWritable) return "";
  return `<section id="development-review"><h3>${d.reconfirm ? "Review retained technique" : d.supporting ? "Supporting foundation for matched tools" : "Use when familiar"}</h3><p class="small">Confirm only what you already control at your chosen load. These are self-reports, not technique certification.</p><ul>${d.requirements.map((r) => `<li>${esc(r.name)}</li>`).join("")}</ul><label>Familiar owned starting weight<select id="development-load"><option value="">Choose a familiar owned weight</option>${d.loads.map((w) => `<option value="${w}">${w} ${esc(E.MOVES[id].unit)}</option>`).join("")}</select></label><label class="row small"><span>I have practiced this movement and control the conditions above at this weight.</span><input id="development-confirm" type="checkbox"></label><p class="small muted">This adds no workout, progression or component credit. Keep the current training until you are ready.</p><button class="button secondary" id="begin-development" data-movement="${esc(id)}" data-reconfirm="${!!d.reconfirm}" disabled>${d.reconfirm ? "Save technique review" : "Use in my training"}</button></section>`;
}
function openMovement(id, fromWeb = false) {
  if (!E.MOVES[id]) return;
  const m = E.MOVES[id],
    entry = Learning.coachingInstruction(id),
    dialog = $("#movement-dialog");
  $("#movement-dialog-title").textContent = m.name;
  $("#movement-dialog-body").innerHTML =
    `${fromWeb ? "" : lessonNotice(id)}<p>${esc(entry.purpose)}</p>${[
      ["Setup", entry.setup],
      ["Execution", entry.steps],
      ["Bracing", entry.bracing],
      ["Breathing", entry.breathing],
      ["Successful rep", entry.repChecks],
      ["Technique", m.cues],
      ["Common errors", entry.mistakes],
    ]
      .map(([label, lines]) =>
        lines?.length
          ? `<h3>${label}</h3><ul>${lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
          : "",
      )
      .join("")}<div class="buttonrow">${Learning.videos(id)
      .map(
        (v) =>
          `<a class="button secondary video-link" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(v.label || "Watch Wildman instruction")} ↗</a>`,
      )
      .join(
        "",
      )}</div>${fromWeb ? "" : `<p class="small muted">${esc(entry.coverage)}</p>`}${developmentReview(id)}`;
  if (!dialog.open) dialog.showModal();
}

function movementStage(id) {
  const m = E.MOVES[id],
    history = E.records(state, id, { now: today() }).filter((x) => x.actualSets > 0),
    st = E.stateFor(state, id, { now: today() });
  if (st.hold) return "Review needed";
  if (!history.length) return "Not started";
  if (st.phase === "ready") return "Cycle complete";
  if (st.phase === "density" || st.stagePhase === "density") return "Building density";
  if (st.phase === "volume" || st.stagePhase === "volume") return "Building volume";
  if (history.some((x) => x.completed && x.quality === "clean")) return "Building consistency";
  return "Learning movement";
}
function openMovementHistory(id) {
  if (!E.MOVES[id]) return;
  const dialog = document.getElementById("movement-history-dialog");
  if (!dialog) return;
  if (dialog.dataset.movementId !== id) movementVisibleRows = 60;
  if (!dialog.open) movementVisibleRows = 60;
  dialog.dataset.movementId = id;
  const m = E.MOVES[id],
    records = state.sessions
      .filter((session) => C.diff(today(), session.date) >= 0)
      .flatMap((session, sessionOrder) =>
        (session.items || [])
          .filter((item) => item.id === id && item.actualSets > 0)
          .map((item, itemOrder) => ({ session, item, sessionOrder, itemOrder })),
      )
      .sort(
        (a, b) =>
          b.session.date.localeCompare(a.session.date) ||
          b.sessionOrder - a.sessionOrder ||
          b.itemOrder - a.itemOrder,
      );
  const rows = records
    .slice(0, movementVisibleRows)
    .map(
      ({ session, item }) =>
        `<tr><td>${esc(session.date)}</td><td>${esc(N.workLoad(item))}</td><td>${esc(N.workReceipt(item))}${N.timingReceipt(item) ? " · " + esc(N.timingReceipt(item)) : ""}</td><td>${esc(N.receiptResult(item))}</td><td><button class="text-button" data-history-view="${esc(session.id)}">${esc(session.title || "View workout")}</button></td></tr>`,
    )
    .join("");
  const historyOpen =
    dialog.open &&
    dialog.dataset.renderedMovement === id &&
    dialog.querySelector("[data-movement-workouts]")?.open;
  dialog.dataset.renderedMovement = id;
  dialog.querySelector("#movement-history-content").innerHTML =
    `${movementInsight(id)}<details class="movement-workouts cycle-explanation" data-movement-workouts ${historyOpen ? "open" : ""}><summary>Workout history · ${new Set(records.map((r) => r.session)).size}</summary><p class="small muted">${new Set(records.map((r) => r.session)).size} workouts with this movement</p><div class="history-table-wrap" role="region" tabindex="0" aria-label="Movement history table"><table class="history-table"><thead><tr><th>Date</th><th>Load</th><th>Actual work</th><th>Result</th><th>Workout</th></tr></thead><tbody>${rows || '<tr><td colspan="5">No recorded work yet.</td></tr>'}</tbody></table></div>${records.length > movementVisibleRows ? '<button class="button secondary" data-more-movement-history="1">Show 60 more sessions</button>' : ""}<p class="small muted">Newest entries first.</p></details>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(".history-table-wrap")?.scrollTo({ top: 0, left: 0 });
  dialog.scrollTop = 0;
}
function homeCalendarPreview() {
  const day = C.week(state, today(), weekStart, { minutes: todayMinutes, readiness }).find(
    (d) => d.date === selectedDate,
  );
  if (!day) return "";
  if (day.workout?.plan?.coach?.kind === "introduction")
    return `<section class="card"><h3>${esc(day.date)} · Learn and establish starting weights</h3><p>${day.workout.plan.day.ids.map(movementLink).join(" · ")}</p><p class="small muted">Easy preparation and short practice sets. Starting loads depend on your feedback; no training progress is awarded.</p></section>`;
  const workout = day.workout?.plan,
    recorded = day.sessions || [],
    activities = day.activities || [],
    date = new Date(day.date + "T12:00:00Z").toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  const items = workout?.items || [],
    rows = items
      .slice(0, 6)
      .map(
        (rx) =>
          `<li><strong>${esc(E.MOVES[rx.id]?.name || rx.id)}</strong> · ${compactPrescription(rx)}</li>`,
      )
      .join("");
  const completed = recorded.flatMap((x) => x.items || []).filter((x) => x.actualSets > 0);
  const history = completed.length
    ? `<p class="small muted">Completed: ${completed.length} movements · ${completed.reduce((n, x) => n + x.actualSets, 0)} sets</p>`
    : "";
  const other = activities
    .map(
      (x) =>
        `<p class="small muted">${esc(activityLabel(x))} · ${esc(x.duration)} min · ${esc(x.status)}</p>`,
    )
    .join("");
  const title =
    workout?.day?.name || (recorded.length ? "Recorded workout" : "Recovery / flexible day");
  return `<details class="card home-calendar-preview" open><summary>${esc(date)} · ${esc(title)}</summary>${workout ? `<p class="small muted">${esc(workout.day?.focus || "Strength")} · approx. ${esc(workout.total || todayMinutes)} min${day.workout.provisional ? " · provisional" : ""}</p><ul class="home-preview-list">${rows || "<li>No strength movements scheduled</li>"}</ul>${items.length > 6 ? '<p class="small muted">Additional movements in Train</p>' : ""}` : '<p class="small muted">No strength workout scheduled for this date.</p>'}${history}${recorded.map((x) => `<button class="button secondary smallbtn" data-history-view="${esc(x.id)}">Review recorded workout</button>`).join("")}${other}</details>`;
}
function trainingReport() {
  const sessions = state.sessions || [],
    ids = Object.keys(E.MOVES).filter((id) => E.records(state, id).some((x) => x.actualSets > 0));
  if (!sessions.length)
    return '<section class="card"><h3>Training report</h3><p>Complete your first workout to start building a training report.</p></section>';
  const recent = sessions.slice(-12),
    performed = recent.flatMap((x) => x.items || []).filter((x) => x.performed);
  const clean = performed.filter((x) => E.successful(x)).length,
    rate = performed.length ? Math.round((clean / performed.length) * 100) : 0;
  const rows = ids
    .map((id) => {
      const m = E.MOVES[id],
        st = E.stateFor(state, id, { now: today() }),
        rx = E.prescription(state, id),
        history = E.records(state, id),
        last = history.filter((x) => x.performed).at(-1);
      const status = st.hold
        ? "Review before progressing"
        : st.phase === "ready"
          ? "Cycle ready"
          : last?.quality === "hard"
            ? "Repeat and consolidate"
            : st.track === "heavy"
              ? "Heavy exposure next"
              : st.track === "light"
                ? "Light exposure next"
                : st.track === "lower"
                  ? "60% lower-rep row exposure next"
                  : st.track === "higher"
                    ? "80% higher-rep row exposure next"
                    : "Building the current cycle";
      const dose = rx.timed
        ? rx.sets + " × " + rx.reps + " sec"
        : rx.sets + " × " + rx.reps + " reps";
      return (
        '<div class="stage-row"><div><strong>' +
        esc(m.name) +
        '</strong><div class="small muted">' +
        esc(status) +
        " · " +
        esc(rx.weight) +
        " " +
        esc(m.unit || "") +
        " · " +
        esc(dose) +
        "</div></div><span>" +
        esc(st.streak) +
        "/" +
        esc(st.policy.exposures) +
        "</span></div>"
      );
    })
    .join("");
  const swing = E.records(state, "swing").filter((x) => x.performed),
    lastSwing = swing.at(-1),
    nextSwing = ids.includes("swing") ? E.stateFor(state, "swing", { now: today() }) : null;
  const wave =
    nextSwing?.policy?.profile === "wave"
      ? '<p class="small"><strong>Heavy/light swing:</strong> Last recorded ' +
        esc(lastSwing?.track || "unknown") +
        " · next " +
        esc(nextSwing.track) +
        " exposure. Tracks alternate after qualifying work, not necessarily every calendar session.</p>"
      : "";
  return (
    '<section class="card" id="training-report"><h3>Training report</h3><p class="small muted">' +
    sessions.length +
    " recorded workouts · " +
    ids.length +
    " practiced movements</p><p><strong>Recent execution:</strong> " +
    clean +
    " of " +
    performed.length +
    " performed movement entries met their prescribed targets (" +
    rate +
    '%) across the last 12 workouts.</p><p class="small">Next priority: repeat incomplete or difficult prescriptions; progress only when clean work meets the configured exposure requirement.</p>' +
    wave +
    '<h4>Where each movement stands · next prescription</h4><div class="stage-overview">' +
    rows +
    '</div><p class="small muted">The fraction shows clean exposures toward the next progression decision. This report summarizes recorded work; it is not a substitute for technique assessment.</p></section>'
  );
}
function notebookHistoryTable(sessions) {
  const lines = [];
  const practicedIds = new Set();
  for (const session of sessions) {
    const items = session.items || [];
    for (const item of items) if (item.actualSets > 0 || item.performed) practicedIds.add(item.id);
    lines.push({ session, performed: items.filter((x) => x.actualSets > 0 || x.performed).length });
  }
  const filtered = lines.filter(
    ({ session }) =>
      (!historyDateFrom || session.date >= historyDateFrom) &&
      (!historyDateTo || session.date <= historyDateTo),
  );
  const rows = filtered
    .slice(0, notebookVisibleRows)
    .map(
      ({ session, performed }) =>
        `<tr><td>${esc(session.date)}</td><td><button class="text-button" data-history-view="${esc(session.id)}">${esc(session.title || "Workout")}</button></td><td>${performed}</td><td>${esc(session.status || N.status(session.items || []))}</td></tr>`,
    )
    .join("");
  return `<section class="card workout-history-card log-history-card"><details class="workout-history-disclosure" data-panel="workout-history" ${panelState.get("workout-history") ? "open" : ""}><summary>Full workout history <span>${sessions.length}</span></summary><div class="history-filters"><label>Show<select id="history-range-preset">${[
    ["all", "All time"],
    ["month", "This month"],
    ["lastmonth", "Last month"],
    ["90days", "Last 90 days"],
    ["custom", "Custom dates"],
  ]
    .map(
      ([v, n]) =>
        `<option value="${v}" ${historyRangePreset === v ? "selected" : ""}>${n}</option>`,
    )
    .join(
      "",
    )}</select></label><div class="history-date-fields"><label>From<input type="date" id="history-date-from" value="${esc(historyDateFrom)}"></label><label>Through<input type="date" id="history-date-to" value="${esc(historyDateTo)}"></label></div><button type="button" class="button secondary smallbtn" id="history-clear-dates">Clear dates</button></div><p class="small muted">${filtered.length} matching workouts · ${Math.min(notebookVisibleRows, filtered.length)} displayed. Dates inclusive.</p><div class="history-table-wrap" role="region" tabindex="0" aria-label="Workout history table"><table class="history-table notebook-table"><thead><tr><th>Date</th><th>Workout</th><th>Movements</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="4">No workouts in this date range.</td></tr>'}</tbody></table></div>${filtered.length > notebookVisibleRows ? '<button class="button secondary" data-more-notebook="1">Show 60 more workouts</button>' : ""}</details></section>`;
}
function rotationEntries() {
  const start = C.add(weekStart, -new Date(weekStart + "T12:00:00Z").getUTCDay()),
    end = C.add(start, 13),
    planned = C.project(state, today(), end, { minutes: todayMinutes, readiness });
  return Array.from({ length: 14 }, (_, i) => {
    const date = C.add(start, i),
      actual = state.sessions.filter(
        (x) => x.date === date && (x.items || []).some((r) => r.actualSets > 0),
      ),
      future = planned.find((x) => x.date === date),
      activities = (state.activities || []).filter((x) => x.date === date),
      plan = actual.length ? actual.at(-1).plan : future?.plan,
      items = actual.length
        ? actual.flatMap((x) => x.items.filter((r) => r.actualSets > 0))
        : plan?.items || [],
      kind = plan?.coach?.kind,
      done = actual.length || activities.some((x) => x.status === "completed");
    return {
      date,
      actual,
      activities,
      plan,
      items,
      done,
      label: items.length
        ? kind === "conditioning"
          ? "C · Conditioning"
          : plan?.coach?.foundationPair
            ? "Workout " + plan.coach.foundationPair
            : "Strength & skill"
        : activities.length
          ? activityLabel(activities[0])
          : "Rest",
    };
  });
}
function rotationBoard() {
  const days = rotationEntries();
  return `<details class="card rotation-disclosure" id="training-tetris"><summary>Tetris · two-week view</summary><button class="text-button" data-atlas-node="teachings:tetris">How Tetris of Training works</button><div class="rotation-board">${[
    0, 1,
  ]
    .map(
      (week) =>
        `<section class="rotation-week rotation-week-${week + 1}" aria-label="Week ${week + 1}"><h3>Week ${week + 1}</h3>${days
          .slice(week * 7, week * 7 + 7)
          .map(
            (d) =>
              `<div class="rotation-day ${d.done ? "recorded" : ""}"><strong>${esc(new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(d.date + "T12:00:00Z")))}</strong>${d.items.length ? `<button class="text-button rotation-prescription" data-rotation-workout="${d.date}">${esc(d.label)}${d.done ? " · ✓" : " · planned"}</button>` : `<span class="small muted">${esc(d.label)}${d.done ? " · ✓" : ""}</span>`}${d.items.map((rx) => `<button class="rotation-movement modality-${Q.modality(rx.id)}" data-instruction="${esc(rx.id)}">${esc(E.MOVES[rx.id]?.name || rx.id)}</button>`).join("")}</div>`,
          )
          .join("")}</section>`,
    )
    .join("")}</div></details>`;
}
function openRotationWorkout(date) {
  const d = rotationEntries().find((d) => d.date === date);
  if (!d?.items.length) return;
  const c = d.plan?.coach,
    onlyClubs = d.items.every((r) => E.MOVES[r.id]?.gear === "club"),
    why =
      c?.kind === "introduction"
        ? "A gentle learning and load-finding session. Use the guided practice report on Train; this preview does not prescribe weighted sets or earn cycle progress."
        : c?.kind === "conditioning" && d.plan?.budget?.total === 30
          ? "This shorter opportunity uses familiar conditioning work so warmup and cooldown fit. A complementary task is included when time allows. Any shortened dose preserves the full cycle target; only completed work counts."
          : c?.kind === "conditioning"
            ? `This is a conditioning opportunity${Number.isFinite(c.conditioningShare) ? " in your " + c.conditioningShare + "% mix" : ""}. Familiar snatches or complexes take the main slot; foundational strength continues on the A/B opportunities.`
            : onlyClubs
              ? "Club work uses its own timed or continuous rep cycles. Familiar movements take the available slots while recovery and current targets determine their dose."
              : c?.foundationPair === "A"
                ? "An A opportunity pairs hinge work with get-up practice as those skills become ready. Familiar developing versions occupy the same slots."
                : c?.foundationPair === "B"
                  ? "A B opportunity pairs clean-and-press work with a squat as those skills become ready. Familiar paired versions can occupy these slots."
                  : "This saved workout retains its original prescription. Earlier records may not include the selection context.";
  $("#movement-dialog-title").textContent = d.label + " · " + date;
  $("#movement-dialog-body").innerHTML =
    `<p>${esc(why)}</p><p class="small muted">${d.actual.length ? "Recorded work is shown below. Only actual completed work informs progress." : "These choices use your equipment, familiarity, recent work and available time. Future workouts can change as you train."}</p>${d.plan?.budget ? `<p>${d.plan.budget.total} min: ${d.plan.budget.warmup} min warmup · up to ${d.plan.budget.main} min training · ${d.plan.budget.cooldown} min cooldown.</p>` : ""}${d.items
      .map((item) => {
        const rx = item.prescription || item,
          m = E.MOVES[rx.id],
          reason =
            rx.supportingDose || rx.conditioningDose
              ? "A smaller supporting dose keeps practice within the time available; your full cycle target stays saved."
              : rx.mode === "reentry"
                ? "Reduced return work after time away; review the working weight."
                : rx.mode === "recovery" || rx.mode === "deload"
                  ? "Reduced work protects recovery; it earns no normal cycle step."
                  : rx.role === "maintenance"
                    ? "This keeps a previously developed movement in practice."
                    : m?.gear === "club"
                      ? "Club work keeps its own movement-specific cycle alongside the kettlebell foundations."
                      : m?.complex
                        ? "Familiar components are combined here. This combination has its own progression; it does not advance separate component cycles."
                        : "Its next target follows the work you have completed at this load.";
        return `<section><h3>${movementLink(rx.id)}</h3><p>${esc(reason)}</p><p>${esc(d.actual.length ? N.workReceipt(item) : compactPrescription(rx, false).replace(/<[^>]*>/g, ""))}</p></section>`;
      })
      .join("")}`;
  if (!$("#movement-dialog").open) $("#movement-dialog").showModal();
}
function logSchedule() {
  const selected = C.week(state, today(), weekStart, { minutes: todayMinutes, readiness }).find(
      (d) => d.date === selectedDate,
    ),
    plan = selected?.workout?.plan || (selectedDate === today() ? currentPlan() : null);
  return `<details class="card training-plan-disclosure" id="log-calendar-panel"><summary>Training calendar</summary>${renderCycle()}<button class="button secondary smallbtn" data-calendar-today>Today</button>${selectedDate !== today() ? homeCalendarPreview() : ""}</details>${rotationBoard()}${trainEmphasisSummary(plan)}`;
}
function renderProgress() {
  const sessions = [...state.sessions].sort((a, b) => b.date.localeCompare(a.date));
  const activities = [...(state.activities || [])].sort((a, b) => b.date.localeCompare(a.date));
  return `<section class="hero log-page-heading"><h1>Training Log</h1><button class="text-button log-help-link" data-atlas-node="teachings:reading-log">How to read this log</button></section>${correctionNotice ? `<p class="notice" role="status">${esc(correctionNotice)}</p>` : ""}${logSchedule()}${trainingDirection(true)}${introductionReport()}${movementProgress()}${savedComplexes()}${notebookHistoryTable(sessions)}${historyView ? `<section id="selected-history-workout" tabindex="-1">${renderHistory()}</section>` : ""}${activityEdit ? activityForm() : ""}${`<section class="card log-history-card"><details data-panel="other-history" ${panelState.get("other-history") ? "open" : ""}><summary>Other workouts logged <span>${activities.length}</span></summary><div class="history-table-wrap"><table class="history-table"><thead><tr><th>Date</th><th>Activity</th><th>Duration</th></tr></thead><tbody>${activities.map((a) => `<tr><td>${esc(a.date)}</td><td><button class="text-button" data-edit-activity="${esc(a.id)}">${esc(activityLabel(a))}</button></td><td>${esc(a.duration)} min</td></tr>`).join("")}</tbody></table></div>${activities.length ? "" : '<p class="small muted">No other workouts logged yet.</p>'}</details></section>`}`;
}
// Keep only one overview category and one movement expanded at a time.
document.addEventListener(
  "toggle",
  (event) => {
    const el = event.target;
    if (!(el instanceof HTMLDetailsElement) || !el.open) return;
    if (el.classList.contains("training-overview-group")) {
      document.querySelectorAll(".training-overview-group[open]").forEach((other) => {
        if (other !== el) other.open = false;
      });
    } else if (el.classList.contains("overview-movement")) {
      el.closest(".training-overview-group")
        ?.querySelectorAll(".overview-movement[open]")
        .forEach((other) => {
          if (other !== el) other.open = false;
        });
    }
  },
  true,
);
function movementWeightLine(id, info) {
  const m = E.MOVES[id],
    history = E.records(state, id, { now: today() }).filter((x) => x.actualSets > 0),
    actual = N.progressSummary(state, id, { now: today() }),
    weight = (w) => (m.bodyweight ? "Bodyweight" : w == null ? "—" : w + " " + m.unit);
  return `<div class="movement-weight-line" aria-label="Recorded and working weights"><span>Started <b>${esc(history.length ? N.workLoad(history[0]) : "—")}</b></span><span>Working <b>${esc(info.working ? weight(info.weight) : "Not active")}</b></span><span>Highest <b>${esc(weight(actual.peakWeight))}</b></span></div>`;
}
function movementCycleControls(id) {
  const st = E.stateFor(state, id, { now: today() }),
    support = !Q.trainingEnabled(state, id),
    canWrite = storageWritable && !storageConflict && !storageRecoveryIssue && !draft,
    review = canWrite && !support ? contextualReviewButton(id) : "";
  if (!review && !st.hold) return "";
  return `<details class="overview-movement" data-progress-movement="${esc(id)}"><summary>Training controls</summary>${review}${st.hold ? `<p class="warning">${esc(st.hold)}</p>${canWrite ? `<button class="button secondary" data-resolve-pain="${esc(id)}">Review before resuming</button>` : ""}` : ""}</details>`;
}

function movementLoadHistory(id) {
  const groups = N.loadHistory(state, id, { now: today() });
  if (!groups.length) return "";
  const shown = groups
      .slice(0, 12)
      .sort(
        (a, b) =>
          a.load.localeCompare(b.load, undefined, { numeric: true }) ||
          a.method.localeCompare(b.method) ||
          a.track.localeCompare(b.track),
      ),
    max = Math.max(...shown.map((g) => g.workouts)),
    color =
      { singleKb: "#70ccff", doubleKb: "#ffd278", singleClub: "#93e3ad", doubleClub: "#c4a5ff" }[
        Q.modality(id)
      ] || "#93e3ad";
  return `<details class="cycle-explanation" data-load-history="${esc(id)}"><summary>${esc(window.TrainingLanguage.labels.history)}</summary><figure class="load-history-chart" aria-label="Recorded workouts by load and method" style="--load-color:${color}"><figcaption>Recorded workouts</figcaption>${shown.map((g) => `<details class="load-chart-entry"><summary class="load-chart-bar" style="--load-fill:${Math.round((g.workouts / max) * 100)}%"><span class="load-chart-label">${esc(g.load)}</span><b>${g.workouts} ${g.workouts === 1 ? "workout" : "workouts"}</b><small>${esc(g.method)}${g.track && g.track !== "base" ? " · " + esc(g.track) : ""}</small></summary><div class="load-chart-receipt"><p class="small muted">${esc(g.firstDate)}${g.lastDate !== g.firstDate ? " → " + esc(g.lastDate) : ""}</p><p><strong>First:</strong> ${esc(g.first)}</p>${g.workouts > 1 ? `<p><strong>Latest:</strong> ${esc(g.latest)}</p>` : ""}</div></details>`).join("")}</figure>${groups.length > 12 ? '<p class="small muted">12 most recently used load/method groups. Earlier work is in Workout history.</p>' : ""}</details>`;
}

function movementInsight(id) {
  const info = N.cycleInsight(state, id, { now: today(), enabled: Q.trainingEnabled(state, id) }),
    plain = (x) =>
      String(x)
        .replace(/sets × /g, "sets of ")
        .replace(/rounds × /g, "rounds of ")
        .replace(/(\d+) × (\d+ (?:sec|min))/g, "$1 bouts of $2")
        .replace(/full dose/g, "full target")
        .replace(/this dose/g, "this target")
        .replace("After this dose is earned, the next step is ", "Then: ")
        .replace(
          /with control (\d+) more times to earn the next step\./,
          "with good form in $1 more workouts to move on.",
        )
        .replace(
          "with control once more to earn the next step.",
          "with good form in one more workout to move on.",
        ),
    advance = info.earn ? plain(info.earn) : "",
    next = info.earn
      ? plain(info.action).replace("After this target is earned, the next step is ", "Then: ")
      : info.action;
  const position = info.position;
  return `<section class="cycle-insight" data-cycle-insight="${esc(id)}"><header class="movement-cycle-heading"><h2>${esc(E.MOVES[id].name)}</h2><span aria-hidden="true">→</span><button class="text-button cycle-method-link" data-atlas-node="teachings:${esc(info.lesson)}">${esc(info.method)}</button></header>${info.context ? `<p class="small muted">${esc(info.context)}</p>` : ""}${position ? `<div class="cycle-position"><p>${esc(position.label)}</p><div class="cycle-target-track" role="meter" aria-label="Current prescribed target within cycle" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(position.value * 100)}" aria-valuetext="${esc(position.label)}"><span style="width:${Math.round(position.value * 100)}%"></span></div></div>` : ""}<details class="cycle-explanation"><summary>How this cycle works</summary><p>${esc(info.principle)}</p><p><strong>${esc(window.TrainingLanguage.labels.goal)}:</strong> ${esc(plain(info.endpoint))}</p>${info.built ? `<p>${esc(info.built)}</p>` : ""}${advance || next ? `<p><strong>${esc(window.TrainingLanguage.labels.advance)}:</strong> ${esc(advance)} ${esc(next)}</p>` : ""}</details>${movementWeightLine(id, info)}<dl class="cycle-clear-steps"><div><dt>${esc(window.TrainingLanguage.labels.last)}:${info.last ? ` <time datetime="${esc(info.last.date)}">${esc(info.last.date)}</time>` : ""}</dt><dd>${info.last ? esc(info.last.work.replace(/^L /, "Left ").replace(" / R ", " / Right ")) + " · " + esc(info.last.load) : "No performed work recorded"}</dd>${info.last ? `${!["Full target", "Recorded work"].includes(info.last.result) ? `<p class="small muted last-workout-note">${esc(info.last.result)}</p>` : ""}${(info.last.notes || []).map((note) => `<p class="small last-workout-note">${esc(note)}</p>`).join("")}` : ""}</div>${!position?.fullPrescription ? `<div><dt>${esc(window.TrainingLanguage.labels.next)}</dt><dd>${esc(plain(info.target))}</dd></div>` : ""}</dl>${movementLoadHistory(id)}${movementCycleControls(id)}</section>`;
}

function movementProgress() {
  const ids = Object.keys(E.MOVES).filter((id) =>
    E.records(state, id, { now: today() }).some((x) => x.actualSets > 0),
  );
  if (!ids.length)
    return card(
      "Your movements",
      "Complete your first workout to start building your training record.",
    );
  const modes = [
    ["singleKb", "Single kettlebell", "#70ccff"],
    ["doubleKb", "Double kettlebells", "#ffd278"],
    ["singleClub", "Single club", "#93e3ad"],
    ["doubleClub", "Double clubs", "#c4a5ff"],
    ["other", "Other recorded work", "#b9c5c7"],
  ];
  return `<section class="compact-progress" aria-label="Movement cycles">${modes
    .map(([mode, label, color]) => {
      const moves = ids.filter(
        (id) =>
          (["singleKb", "doubleKb", "singleClub", "doubleClub"].includes(Q.modality(id))
            ? Q.modality(id)
            : "other") === mode,
      );
      if (!moves.length) return "";
      return `<details class="movement-chart compact-movement-group" data-progress-group="${mode}" style="--movement-color:${color}"><summary>${label}<span class="small">${moves.length}</span></summary>${moves
        .map((id) => {
          const m = E.MOVES[id],
            info = N.cycleInsight(state, id, {
              now: today(),
              enabled: Q.trainingEnabled(state, id),
            }),
            load = m.bodyweight ? "Bodyweight" : info.weight + " " + m.unit;
          return `<button class="movement-progress-bar compact-movement-bar" data-progress-bar="${esc(id)}" data-movement-history="${esc(id)}" aria-label="${esc(m.name + " · " + load + " · " + info.short + " · view cycle and history")}"><span class="compact-bar-name">${esc(m.name)}</span><b>${esc(load)}</b><small>${esc(info.short)}</small></button>`;
        })
        .join("")}</details>`;
    })
    .join("")}</section>`;
}

function renderLearn() {
  return `<div class="hub-page learn-hub">${window.TrainingAtlas.render(E)}</div>`;
}
function atlasExtras(key) {
  const targets = {
      "single-kb:cleanpress": "singleKb",
      "one-club:linked": "singleClub",
      "double-kb:csp": "doubleKb",
      "double-club:technical": "doubleClub",
    },
    mode = targets[key];
  if (!mode) return "";
  const ids = (state.customComplexes || [])
    .map((d) => d.id)
    .filter((id) => Q.modality(id) === mode);
  return ids.length
    ? `<section><h3>Your saved combinations</h3><p class="small muted">Your combinations are Strength Lab adaptations, not verified Wildman recipes.</p>${ids.map((id) => `<p>${movementLink(id)}</p>`).join("")}</section>`
    : "";
}
function movementProgramming(id) {
  const lessons = {
    swing:
      "Build ten one-minute sets of ten swings, then build repetitions toward twenty per set. The starting set count and repeat requirement adapt to your recorded work. A shortened conditioning session maintains practice without completing the full volume target.",
    complexCleanPress:
      "One reverse ladder is one set: alternate sides through 3–2–1 without parking the bell within the ladder, then rest. Build toward five ladders before the longer 4–3–2–1 and 5–4–3–2–1 ladders. Five of the longest ladders total 75 repetitions each side. Your starting dose and repeat requirement adapt to completed work.",
    doublePress:
      "With small matched weight increases, one programming option builds from three to ten sets of five in two-minute rounds. Both bells count toward the load. Existing cycles retain their own method; selecting doubles does not establish readiness.",
    doubleSquat:
      "With small matched weight increases, one programming option builds from three to ten sets of five in two-minute rounds. Both bells count toward the load. Existing cycles retain their own method; selecting doubles does not establish readiness.",
    snatch:
      "Build four to twenty one-minute sets of five each side before the separate density cycle. Keep the next day free of lifting after snatch training. Shortened sessions record what you did without awarding the full target.",
    getup:
      "Build total time under load through controlled alternating singles. Start with manageable work and build toward ten minutes. The clock guides the session; record the repetitions you actually completed.",
  };
  return lessons[id] ? `<h4>Programming</h4><p>${esc(lessons[id])}</p>` : "";
}
function atlasInstruction(id) {
  const m = E.MOVES[id],
    entry = Learning.coachingInstruction(id);
  return `<section class="atlas-instruction" data-atlas-instruction="${esc(id)}"><h3>${esc(m.name)}</h3><p>${esc(entry.purpose)}</p>${[
    ["Setup", entry.setup],
    ["How to do it", entry.steps],
    ["Bracing", entry.bracing],
    ["Breathing", entry.breathing],
    ["Successful rep", entry.repChecks],
    ["Technique", entry.repChecks?.length ? [] : m.cues],
    ["Common errors", entry.mistakes],
  ]
    .map(([label, lines]) =>
      lines?.length
        ? `<h4>${label}</h4><ul>${lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
        : "",
    )
    .join(
      "",
    )}${movementProgramming(id)}${developmentReview(id) ? `<button class="button secondary" data-instruction="${esc(id)}">Review training readiness</button>` : ""}</section>`;
}

function sourceResults() {
  const q = search.toLowerCase().trim();
  const found = sourceData.filter((x) =>
    fullMatches === null ? !q || x.title.toLowerCase().includes(q) : fullMatches.has(x.id),
  );
  return `<p class="small muted">${found.length} matching sources · showing first 80</p>${found
    .slice(0, 80)
    .map(
      (x) =>
        `<div class="list-item"><div><button class="source-open" data-open-source="${x.id}">${esc(x.title)}</button><div class="small muted">${esc(x.group)} · ${x.words.toLocaleString()} words</div></div></div>`,
    )
    .join(
      "",
    )}${found.length > 80 ? '<p class="muted small">Narrow your search to show more.</p>' : ""}`;
}
async function sourceDocument(id) {
  const chunk = Math.floor(id / 30);
  if (!sourceCache[chunk]) {
    const r = await fetch(`sources-${String(chunk).padStart(2, "0")}.json`);
    if (!r.ok) throw Error("Transcript not available");
    sourceCache[chunk] = await r.json();
  }
  return sourceCache[chunk].find((x) => x.id === id);
}
async function openTranscript(id) {
  try {
    const d = await sourceDocument(id);
    openSource = d;
    const dialog = $("#transcript-dialog");
    $("#transcript-title").textContent = d.title;
    $("#transcript-meta").textContent = `${d.group} · full transcript · source #${id}`;
    $("#transcript-body").textContent = d.text;
    $("#transcript-link").href = d.url || "#";
    if (!dialog.open) dialog.showModal();
  } catch (err) {
    alert("Could not open transcript: " + err.message);
  }
}
async function searchTranscriptBodies() {
  if (!sourceData) return;
  const q = search.trim().toLowerCase();
  if (!q) {
    alert("Enter a phrase to search across the transcripts.");
    return;
  }
  const button = $("#search-full");
  if (button) {
    button.disabled = true;
    button.textContent = "Searching 720 transcripts…";
  }
  try {
    const found = new Set();
    for (let chunk = 0; chunk < 24; chunk++) {
      if (!sourceCache[chunk]) {
        const r = await fetch(`sources-${String(chunk).padStart(2, "0")}.json`);
        if (!r.ok) throw Error("Transcript archive unavailable");
        sourceCache[chunk] = await r.json();
      }
      for (const d of sourceCache[chunk])
        if (d.title.toLowerCase().includes(q) || d.text.toLowerCase().includes(q)) found.add(d.id);
    }
    fullMatches = found;
    const el = $("#sources");
    if (el) el.innerHTML = sourceResults();
  } catch (err) {
    alert("Full-text search failed: " + err.message);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Search inside all transcripts";
    }
  }
}
async function loadSources() {
  if (sourceData) return;
  try {
    const r = await fetch("source-index.json");
    sourceData = await r.json();
  } catch {
    const x = $("#sources");
    if (x)
      x.innerHTML =
        '<p class="warning">Source inventory is not available offline yet. Reconnect once to cache it.</p>';
  }
}
function trainingDirection() {
  const p = state.trainingPreferences || {},
    share = Q.conditioningShare(state),
    goal = "Strength & skill " + (100 - share) + "% · Conditioning " + share + "%",
    tools = [
      p.useKb !== false ? "Single KB" : "",
      p.useDoubleKb ? "Double KB" : "",
      p.clubRole !== "warmup" && p.useClub !== false ? "Single club" : "",
      p.clubRole !== "warmup" && p.useDoubleClub ? "Double clubs" : "",
    ].filter(Boolean);
  return `<details class="log-training-direction" data-training-direction><summary><strong>${goal}</strong><span>${p.daysPerWeek || 3} days/week · ${state.defaultMinutes || 45} min</span></summary><p>${esc(tools.join(" · ") || "Select your training tools in Settings.")}</p><p>${p.clubRole === "warmup" ? "Clubs are used for warmup only." : "Enabled clubs have their own training progression."}</p>${Q.trainingEnabled(state, "snatch") ? `<p data-snatch-cycle-preference>Next completed snatch volume cycle: ${Q.snatchCyclePreference(state) === "density" ? "favor density at the current weight." : "favor an earned load increase; use density when no suitable increase is available."} Current cycles continue until completed.</p>` : ""}<button class="text-button" data-learn-settings>Change training setup</button></details>`;
}

const SETTING_HELP = {
  "conditioning-share": [
    "Strength & skill versus conditioning",
    [
      "Choose how often to emphasize familiar snatches or compatible complexes alongside foundational strength work. For example, 25% means about two of eight training opportunities when suitable movements are ready.",
      "This also guides the next completed snatch volume cycle. Above 50% Conditioning, favor supported density at the current weight. At 50/50 or toward Strength & skill, favor the smallest earned, suitable owned load increase; density remains available when no suitable increase is available.",
      "Current volume and density cycles continue until completed. Changing this slider never awards progress or changes an unfinished workout. Other movements keep their own programming methods.",
      "A shorter conditioning session counts toward the mix. Missed days and unfamiliar movements never create catch-up debt or award training credit. This percentage is your preference, not a prescribed universal schedule.",
    ],
  ],
  "schedule-mode": [
    "Training schedule",
    [
      "Choose the weekdays you can train, or use a repeating two-days-on, one-day-off rotation. The rotation averages four to five training days per week.",
      "Automatic spacing preserves the previous flexible schedule. Missed workouts never count as completed work; recovery and logged activities can still require rest.",
    ],
  ],
  "coach-goal": [
    "Training emphasis",
    [
      "Balanced strength & skill develops the foundations alongside appropriate skills and complexes. Conditioning emphasis gives familiar snatches and compatible complexes more opportunities.",
      "Both retain foundational work, recovery, technique requirements, warmup and cooldown. Choosing conditioning does not qualify an unfamiliar movement.",
    ],
  ],
  "training-experience": [
    "Training experience",
    [
      "Choose Starting out if you are learning the basics, Familiar if you already practise them, or Experienced if you have substantial training experience.",
      "This guides starting opportunities. It does not certify technique, overwrite completed work or automatically increase your weights.",
    ],
  ],
  "training-days": [
    "Training days per week",
    [
      "Choose how often you can usually train. Opportunities adapt around your recorded workouts, recovery, mobility and other activities.",
      "Missed days do not count as completed work or create catch-up workouts. Change this when your regular availability changes.",
    ],
  ],
  "default-minutes": [
    "Default workout duration",
    [
      "Choose your usual strength-workout duration. Warmup, main work, transitions and cooldown must fit within that time.",
      "You can choose a different duration on Train. Changing time does not award progression or shorten protected preparation and cooldown.",
    ],
  ],
  "gear-kb": [
    "Single kettlebell training",
    [
      "Enable training with one kettlebell. Add the weights you can actually assemble under Owned equipment.",
      "Movements are selected from your equipment, familiar skills and completed work.",
    ],
  ],
  "gear-double": [
    "Double kettlebell training",
    [
      "Enable matched double-kettlebell work when you have two bells available at the same working weight.",
      "List those matched loads separately under Owned equipment. Double movements keep their own technique and progression records.",
    ],
  ],
  "club-role": [
    "How to use your clubs",
    [
      "Training only includes enabled club movements in main work with their own progression. Preparation uses unloaded movement.",
      "Warmup only keeps clubs out of main strength work. Select a familiar, genuinely easy preparation weight or leave preparation unloaded. Warmup work earns no strength-cycle credit.",
    ],
  ],
  "gear-club": [
    "Single heavy-club training",
    [
      "Enable main training with one club, using the appropriate two-hand or single-arm method for each movement.",
      "Club use must be Training only. Different handling methods retain their own progression.",
    ],
  ],
  "gear-double-club": [
    "Double heavy-club training",
    [
      "Enable training with two separate matched clubs when you own a suitable pair and are familiar with the movement.",
      "List matched club weights under Owned equipment. Two hands on one club is single-club equipment, not a matched double-club pair.",
    ],
  ],
  "club-warmup-weight": [
    "Warmup club weight",
    [
      "Use a weight you already control for easy two-hand shield casts. Owning a club does not make its working weight suitable for warmup.",
      "Leave Unloaded preparation selected unless this movement and weight are familiar and easy. This preparation does not advance club training.",
    ],
  ],
  "club-warmup-confirm": [
    "Familiar, easy preparation",
    [
      "Confirm only if you already control easy two-hand shield casts at the selected weight.",
      "This is your familiarity check for preparation, not technique certification or training credit. Leave it unchecked to use unloaded preparation.",
    ],
  ],
  "owned-kb-weights": [
    "Owned kettlebell weights",
    [
      "Enter the kettlebell weights you can actually assemble, in kilograms, separated by commas. Fixed and adjustable bells are supported.",
      "The adjustable preset fills 12–32 kg in 2 kg steps. Available matched pairs are listed separately so a single bell is not treated as two.",
    ],
  ],
  "matched-kb-pairs": [
    "Matched kettlebell weights",
    [
      "Enter weights at which you can have two matching kettlebells ready at the same time, in kilograms per bell, separated by commas.",
      "For example, 12 means two 12 kg bells, not 12 kg shared between them. Leave blank if you have no matched pair.",
    ],
  ],
  "owned-club-weights": [
    "Owned club weights",
    [
      "Enter only the club weights you can actually assemble, in pounds, separated by commas. Fixed and adjustable clubs are supported.",
      "No weight increment is assumed. Club progression uses these available loads rather than inventing heavier equipment.",
    ],
  ],
  "matched-club-pairs": [
    "Matched club weights",
    [
      "Enter weights at which you have two matching clubs, in pounds per club, separated by commas.",
      "Leave blank if you have one club. A club held with two hands does not require a matched pair.",
    ],
  ],
  "starting-kb": [
    "Kettlebell starting reference",
    [
      "Optional: enter a familiar, controlled kettlebell weight for basic movements that have not yet started. Leave 0 to choose individually on Train.",
      "Existing working weights, independent methods and completed work are preserved. New technical movements still need their relevant familiarity review.",
    ],
  ],
  "starting-club": [
    "Club starting reference",
    [
      "Optional: enter a familiar, controlled club weight for basic movements that have not yet started. Leave 0 to choose individually on Train.",
      "This does not change existing working loads or qualify unfamiliar club techniques. Warmup weight is a separate easy-load choice.",
    ],
  ],
};
function settingRow(id, label, control) {
  const input = control.replace(/<(select|input) /, `<$1 aria-labelledby="${id}-label" `),
    toggle = control.includes('type="checkbox"');
  return `<div class="setting-choice"><button type="button" class="text-button setting-help" id="${id}-label" data-setting-help="${id}">${label}</button><div class="setting-choice-control">${toggle ? `<label class="setting-toggle" for="${id}">${input}</label>` : input}</div></div>`;
}
function scheduleControls(pref) {
  const schedule = E.trainingSchedule(state),
    mode = schedule.mode,
    days = schedule.weekdays || E.defaultTrainingWeekdays(pref.daysPerWeek || 3);
  return (
    settingRow(
      "schedule-mode",
      "Schedule",
      `<select id="schedule-mode"><option value="flexible" ${mode === "flexible" ? "selected" : ""}>Automatic spacing</option><option value="weekdays" ${mode === "weekdays" ? "selected" : ""}>Chosen weekdays</option><option value="twoOnOneOff" ${mode === "twoOnOneOff" ? "selected" : ""}>Two on / one off</option></select>`,
    ) +
    `<div class="schedule-controls"><fieldset id="training-weekdays" ${mode !== "weekdays" ? "hidden" : ""}><legend class="sr-only">Training weekdays</legend><div class="weekday-options">${[
      [1, "Mon", "Monday"],
      [2, "Tue", "Tuesday"],
      [3, "Wed", "Wednesday"],
      [4, "Thu", "Thursday"],
      [5, "Fri", "Friday"],
      [6, "Sat", "Saturday"],
      [0, "Sun", "Sunday"],
    ]
      .map(
        ([n, label, full]) =>
          `<label class="weekday-choice"><input type="checkbox" data-training-weekday="${n}" aria-label="${full}" ${days.includes(n) ? "checked" : ""}><span>${label}</span></label>`,
      )
      .join(
        "",
      )}</div></fieldset><label id="rotation-start-field" ${mode !== "twoOnOneOff" ? "hidden" : ""}>Rotation starts<input id="rotation-start" type="date" value="${esc(schedule.anchor || today())}"><span class="small muted">Two training days, then one rest day. This rolls across weeks.</span></label></div>`
  );
}
function chosenSchedule() {
  const mode = $("#schedule-mode").value;
  return mode === "weekdays"
    ? {
        mode,
        weekdays: [...document.querySelectorAll("[data-training-weekday]:checked")].map((x) =>
          Number(x.dataset.trainingWeekday),
        ),
      }
    : mode === "twoOnOneOff"
      ? { mode, anchor: $("#rotation-start").value }
      : { mode: "flexible" };
}
function familiarityControls() {
  const known = Q.familiarFoundations(state);
  return [
    ["kb", "KB Fundamentals"],
    ["club", "Club Fundamentals"],
  ]
    .map(
      ([gear, label]) =>
        `<details class="familiarity-controls"><summary>${label}</summary><p class="small muted">Check movements you already control. Enter a starting load for each new movement; completed training and working loads are preserved.</p><div class="familiarity-grid">${Q.FOUNDATIONS.filter(
          (f) => f.gear === gear,
        )
          .map((f) => {
            const recorded = E.records(state, f.id).some((r) => r.actualSets > 0),
              weight = E.stateFor(state, f.id, { now: today() }).weight;
            return `<div class="foundation-setup-row"><label><input type="checkbox" data-familiar-foundation="${f.id}" ${known.includes(f.id) ? "checked" : ""}><span>${esc(f.label)}</span></label><label class="foundation-load">${recorded ? "Working" : "Start"} · ${gear === "kb" ? "kg" : "lb"}<input type="number" min="0" max="100" step="0.5" data-foundation-load="${f.id}" aria-label="${esc(f.label)} ${recorded ? "working" : "starting"} load" value="${weight || ""}" placeholder="Choose" ${recorded ? "disabled" : ""}></label></div>`;
          })
          .join("")}</div></details>`,
    )
    .join("");
}
function renderSettings() {
  const pref = state.trainingPreferences || {},
    role = pref.clubRole || "training",
    section = (name, body) =>
      `<details class="hub-tile"><summary><strong>${name}</strong></summary><div class="hub-content">${body}</div></details>`,
    row = settingRow;
  const share = pref.conditioningShare ?? (pref.coachGoal === "conditioning" ? 75 : 25);
  const checked = (key, def) => ((pref[key] ?? def) ? "checked" : "");
  const setup = `<div class="setting-choices">

 <div class="training-mix-setting"><button class="setting-help text-button" data-setting-help="conditioning-share"><output id="conditioning-share-value" for="conditioning-share">Strength & skill ${100 - share}% ↔ Conditioning ${share}%</output></button><input id="conditioning-share" type="range" min="0" max="100" step="5" value="${share}" aria-label="Conditioning percentage"></div>

 ${familiarityControls()}
 ${row("training-days", "Days per week", `<select id="training-days" ${pref.schedule?.mode === "twoOnOneOff" ? "disabled" : ""}>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<option ${n === (pref.daysPerWeek || 3) ? "selected" : ""}>${n}</option>`).join("")}</select>`)}
 ${scheduleControls(pref)}
 ${row("default-minutes", "Default duration", `<select id="default-minutes">${durationOptions()}</select>`)}
 ${row("gear-kb", "Single kettlebell", `<input id="gear-kb" type="checkbox" ${checked("useKb", true)}>`)}
 ${row("gear-double", "Double kettlebells", `<input id="gear-double" type="checkbox" ${checked("useDoubleKb", false)}>`)}
 ${row("club-role", "Club use", `<select id="club-role"><option value="training" ${role === "training" ? "selected" : ""}>Training only</option><option value="warmup" ${role === "warmup" ? "selected" : ""}>Warmup only</option></select>`)}
 <fieldset id="club-training-options" ${role === "warmup" ? "hidden disabled" : ""}><legend class="sr-only">Club training</legend>
 ${row("gear-club", "Single heavy club", `<input id="gear-club" type="checkbox" ${checked("useClub", true)}>`)}
 ${row("gear-double-club", "Double heavy clubs", `<input id="gear-double-club" type="checkbox" ${checked("useDoubleClub", false)}>`)}
 </fieldset>
 <fieldset id="club-warmup-options" ${role !== "warmup" ? "hidden disabled" : ""}><legend class="sr-only">Light club preparation</legend>
 ${row("club-warmup-weight", "Warmup load (lb)", `<select id="club-warmup-weight"><option value="0">Unloaded</option>${(state.equipment?.club || []).map((w) => `<option value="${w}" ${pref.clubWarmup?.weight === w ? "selected" : ""}>${w} lb</option>`).join("")}</select>`)}
 ${row("club-warmup-confirm", "Familiar & easy", `<input id="club-warmup-confirm" type="checkbox" ${pref.clubWarmup?.confirmed ? "checked" : ""}>`)}
 </fieldset></div>
 <details class="warmup-settings"><summary>Familiar kettlebell warmup drills</summary><p class="small muted">Select drills you already control. Around half your working load is a useful starting guide; choose an owned bell that feels genuinely easy. If the selected bell is not lighter than today's work, preparation is unloaded.</p>${[
   ["aroundWorld", "Around the world"],
   ["halo", "Alternating halo"],
   ["standingPullover", "Standing pullover"],
   ["gobletSquat", "Goblet squat"],
 ]
   .map(
     ([id, label]) =>
       `<label class="row small"><input type="checkbox" data-warmup-familiar="${id}" ${pref.warmupKb?.movements?.includes(id) ? "checked" : ""}>${label}</label>`,
   )
   .join(
     "",
   )}<label>Easy warmup bell (kg)<input id="warmup-kb-weight" type="number" min="0" max="100" step="0.5" value="${pref.warmupKb?.weight || 0}"></label><p class="small muted">Use 0 for unloaded preparation. Warmup earns no strength progression.</p></details>
 <details class="setup-equipment"><summary>Owned equipment</summary><div class="setting-choices">
 ${row("owned-kb-weights", "Kettlebells (kg)", `<input id="owned-kb-weights" value="${esc((state.equipment?.kb || []).join(", "))}">`)}
 ${row("matched-kb-pairs", "Matched pairs (kg)", `<input id="matched-kb-pairs" value="${esc((state.equipment?.pairs || []).join(", "))}">`)}
 ${row("owned-club-weights", "Clubs (lb)", `<input id="owned-club-weights" value="${esc((state.equipment?.club || []).join(", "))}">`)}
 ${row("matched-club-pairs", "Matched pairs (lb)", `<input id="matched-club-pairs" value="${esc((state.equipment?.clubPairs || []).join(", "))}">`)}
 </div></details>
<button id="save-focused-setup" class="button full">Save training setup</button>`;
  return `<div class="hub-page settings-hub"><section class="hero"><h1>Settings</h1></section>${introductionSettings()}<section class="card training-setup-card"><h2>Training setup</h2>${setup}</section>${pauseControls()}${section("Backup and restore", `<button class="button" id="export">Export JSON backup</button><button class="button secondary" id="export-csv">Export CSV</button><label>Restore JSON backup<input id="import" type="file" accept=".json,application/json"></label>`)}${section("App update", `<button class="button secondary" id="check-app-update">Check for App Update</button><p id="app-update-status" role="status"></p>`)}${section("Clear local data", `<button class="button danger" id="reset">Clear All Data</button><dialog id="reset-confirm-dialog"><h2>Clear all Strength Lab data?</h2><p>Export and verify your backup first. This permanently clears local history and drafts.</p><button class="button secondary" id="reset-download-backup">Download Backup</button><label><input id="reset-backup-confirmed" type="checkbox"> My backup is saved, or I accept permanent loss.</label><button class="button secondary" id="reset-cancel">Cancel</button><button class="button danger" id="reset-confirm" disabled>Clear All Data</button></dialog>`)}</div>`;
}

function controlDisclosureKey(el) {
  if (el.id) return "id:" + el.id;
  if (el.dataset.programMovement) return "movement:" + el.dataset.programMovement;
  if (el.classList.contains("today-adjustments")) return "today-adjustments";
  if (el.classList.contains("training-plan-disclosure")) return "training-plan";
  if (el.classList.contains("training-plan-option"))
    return (
      "plan-option:" + Array.from(document.querySelectorAll(".training-plan-option")).indexOf(el)
    );
  if (el.classList.contains("simple-timer-disclosure")) return "custom-intervals";
  if (el.closest(".settings-hub"))
    return "settings:" + el.querySelector(":scope > summary")?.textContent;
  return null;
}
// Redraw the active screen and reconnect controls; do not perform training bookkeeping here.
function render(preserveControls = true) {
  try {
    E.useState?.(state);
  } catch (error) {
    storageRecoveryIssue = true;
    $("#app").innerHTML = card(
      "Saved data needs review",
      `<p>${esc(error.message)}</p><p>Saved data is unchanged. Export it for recovery before making changes.</p><button id="export" class="button">Export saved data</button>`,
    );
    return;
  }
  const oldMain = $("#app"),
    sameView =
      preserveControls &&
      oldMain.dataset.activeTab === tab &&
      (tab !== "today" ||
        !!oldMain.querySelector(".notebook-exercise") === !!(draft && !trainOverview)),
    openControls = new Map(
      sameView
        ? [...oldMain.querySelectorAll("details")]
            .map((el) => [controlDisclosureKey(el), el.open])
            .filter((x) => x[0])
        : [],
    );
  syncTrainingControls();
  if ($("#workout-focus")) focusExpanded = $("#workout-focus").open;
  document
    .querySelectorAll("[data-editor][open]")
    .forEach((el) => openEditors.add(el.dataset.editor));
  const main = $("#app");
  main.dataset.activeTab = tab;
  main.innerHTML =
    (storageReady && storageNotice()
      ? '<div class="notice warning" role="alert" id="storage-notice">' +
        esc(storageNotice()) +
        "</div>"
      : "") +
    (storageRecoveryIssue
      ? '<div class="notice warning" role="alert">Storage recovery is pending. Saved writes are blocked; export a backup before closing.</div>'
      : "") +
    (tab === "today"
      ? renderToday()
      : tab === "progress"
        ? renderProgress()
        : tab === "learn"
          ? renderLearn()
          : renderSettings());
  if (storageReady && (!storageWritable || storageConflict || storageRecoveryIssue)) {
    main.querySelectorAll("input,select,textarea,button").forEach((el) => {
      if (el.closest("#learn-browser") && !el.hasAttribute("data-confirm-learned")) return;
      if (
        ![
          "back-to-train",
          "resume-workout",
          "export",
          "export-csv",
          "intro-calendar",
          "intro-back",
          "intro-home",
          "intro-setup",
          "check-app-update",
          "retry-storage-access",
          "search-full",
          "clear-source",
          "source-search",
          "yin-minutes",
          "yin-area",
          "import",
        ].includes(el.id) &&
        el.dataset.editActivity === undefined &&
        el.dataset.calendarDay === undefined &&
        el.dataset.week === undefined &&
        !el.hasAttribute("data-calendar-today") &&
        el.dataset.openSource === undefined &&
        el.dataset.instruction === undefined &&
        el.dataset.prep === undefined &&
        el.dataset.warmupMovement === undefined &&
        el.dataset.cooldownMovement === undefined &&
        el.dataset.mobilityMovement === undefined &&
        !el.hasAttribute("data-learn-settings") &&
        el.dataset.settingHelp === undefined &&
        el.dataset.rotationWorkout === undefined &&
        el.dataset.atlasNode === undefined &&
        el.dataset.atlasOpen === undefined &&
        el.dataset.cyclePage === undefined &&
        el.dataset.selectWorkout === undefined &&
        el.dataset.movementHistory === undefined &&
        el.dataset.moreMovementHistory === undefined &&
        el.dataset.moreNotebook === undefined &&
        el.dataset.historyView === undefined &&
        el.dataset.learn === undefined
      )
        el.disabled = true;
    });
  }
  if (
    storageReady &&
    !storageWritable &&
    !storageConflict &&
    !storageRecoveryIssue &&
    !storageLockUnavailable
  ) {
    const notice = main.querySelector("#storage-notice");
    if (notice)
      notice.insertAdjacentHTML(
        "beforeend",
        `<p><button class="button secondary smallbtn" id="retry-storage-access" ${storageAccessRetrying ? "disabled" : ""}>Try editing again</button></p>`,
      );
  }
  main.querySelectorAll("details").forEach((el) => {
    const key = controlDisclosureKey(el);
    if (key && openControls.has(key)) el.open = openControls.get(key);
  });
  document
    .querySelectorAll("[data-tab]")
    .forEach((x) => x.classList.toggle("active", x.dataset.tab === tab));
  updateTimer();
  if (mobilityStartedAt) updateMobilityClock();
  if (tab === "learn") requestAnimationFrame(() => window.TrainingAtlas?.layout(document));
}
// Call only after a replacement snapshot has been saved successfully. Old live
// timers and mobility checkpoints must never spill into restored training data.
function stopRuntimeSessionsAfterRestore() {
  clearInterval(timerInterval);
  if (mobilityClock) clearInterval(mobilityClock);
  mobilityClock = null;
  mobilityStartedAt = 0;
  mobilityActiveRoutine = null;
  mobilityPacing = null;
  saveMobilityCheckpoint();
  try {
    window.speechSynthesis?.cancel();
  } catch {}
  if (simpleTimer.running) simpleTimer.remaining = simpleRemaining();
  simpleTimer.running = false;
  delete simpleTimer.endAt;
  simpleTimerExpanded = false;
  timerPanelOpen = false;
  finishPanel = false;
  historyView = null;
  introductionWorkoutOpen = false;
  yinRecordedDate = "";
  yinForm = {};
  historyEdit = null;
  correctionNotice = "";
  historyDateFrom = "";
  historyDateTo = "";
  historyRangePreset = "all";
  notebookVisibleRows = movementVisibleRows = 60;
  selectedWorkout = cyclePage = 0;
  selectedDate = today();
  weekStart = C.monday(today());
  activityEdit = null;
  openEditors.clear();
  panelState.clear();
  syncTrainingControls();
  saveSimpleTimer();
}
function download(name, content, type) {
  const blob = new Blob([content], { type }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function replaceWeight(id) {
  if (draft) {
    alert("Finish or discard the active workout before changing its working weight.");
    return;
  }
  const options = E.availableWorkingLoads(state, id);
  if (!options.length) {
    alert("No available replacement loads. Configure your equipment in Settings.");
    return;
  }
  const answer = prompt(
    "Replacement weight for " +
      E.MOVES[id].name +
      " (" +
      E.MOVES[id].unit +
      "): " +
      options.join(", "),
    String(options[0]),
  );
  if (answer === null) return;
  try {
    const next = Q.replaceLoad(state, id, Number(answer), { now: today() });
    if (!persistTraining(next, draft)) return;
    state = next;
    render();
  } catch (error) {
    alert(error.message);
  }
}
function reviewReentryLoad(id) {
  if (draft) {
    alert("Finish or discard the active workout before changing its working weight.");
    return;
  }
  try {
    const rx = E.prescription(state, id, { now: today() });
    if (!rx.returnLoadReview || rx.mode !== "reentry") {
      alert("Return-load review is not currently required for this movement.");
      return;
    }
    const choices = E.availableWorkingLoads(state, id).filter((w) => w < rx.weight);
    if (!choices.length) {
      alert(
        "No lighter configured load for " +
          rx.name +
          ". You may keep your previous weight, or update owned equipment in Settings.",
      );
      return;
    }
    const answer = prompt(
      "Returning to " +
        rx.name +
        " after time away. Previous working weight: " +
        rx.weight +
        " " +
        rx.unit +
        ". Enter a lighter owned weight (" +
        choices.join(", ") +
        "), or Cancel to keep the previous weight. This starts a new progression cycle while retaining old sessions.",
      String(choices.at(-1)),
    );
    if (answer === null) return;
    const next = E.chooseReentryLoad(state, id, Number(answer), { now: today() });
    if (!persistTraining(next, draft)) return;
    state = next;
    render();
  } catch (error) {
    alert("Cannot change return load: " + error.message);
  }
}
function reviewRebuildLoad(id) {
  if (!checkWriter()) return;
  if (draft) {
    alert("Finish or discard the active workout before changing its working weight.");
    return;
  }
  try {
    const review = E.rebuildLoadReview(state, id, { now: today() });
    if (!review.eligible) {
      alert(review.reason);
      return;
    }
    const m = E.MOVES[id],
      unit = m.unit;
    const answer = prompt(
      "Review " +
        m.name +
        " after repeated difficulty. Current working weight: " +
        review.currentWeight +
        " " +
        unit +
        ". Choose a lighter familiar owned weight (" +
        review.options.join(", ") +
        "), or Cancel to keep the current weight. This starts a fresh comparison; old sessions stay intact and no progress is awarded.",
      String(review.options.at(-1)),
    );
    if (answer === null) return;
    const next = E.chooseRebuildLoad(state, id, Number(answer), { now: today() });
    E.validateBackup(next);
    if (!persistTraining(next, draft)) return;
    state = next;
    render();
  } catch (error) {
    alert("Cannot change rebuilding load: " + error.message);
  }
}
document.addEventListener("change", (e) => {
  const b = e.target;
  if (!b.matches("[data-quick-complete]")) return;
  if (!checkWriter() || !draft) {
    render();
    return;
  }
  const i = Number(b.dataset.quickComplete),
    item = draft.items[i],
    rx = draft.plan.items[i];
  if (!item || !rx) return;
  const before = JSON.stringify(item.sets),
    checked = b.checked;
  item.sets.forEach((set) => {
    set.done = checked;
    set.skipped = !checked;
    if (checked) {
      if (rx.side === 2 && set.bothSides === undefined) set.bothSides = true;
      if ((rx.continuous || rx.withinSetContinuous) && set.continuous === undefined)
        set.continuous = true;
      if (rx.roundSeconds && set.timingValid === undefined) set.timingValid = true;
    }
  });
  if (!saveDraft()) item.sets = JSON.parse(before);
  render();
});
document.addEventListener("change", (e) => {
  const id = e.target.id;
  if (!["history-range-preset", "history-date-from", "history-date-to"].includes(id)) return;
  if (id === "history-range-preset") {
    historyRangePreset = e.target.value;
    if (historyRangePreset === "all") {
      historyDateFrom = "";
      historyDateTo = "";
    } else if (historyRangePreset === "custom") {
      historyDateFrom = historyDateFrom || today();
      historyDateTo = historyDateTo || today();
    } else {
      const d = new Date(today() + "T12:00:00Z"),
        iso = (x) => x.toISOString().slice(0, 10);
      if (historyRangePreset === "month") {
        historyDateFrom = iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
        historyDateTo = today();
      }
      if (historyRangePreset === "lastmonth") {
        historyDateFrom = iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)));
        historyDateTo = iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0)));
      }
      if (historyRangePreset === "90days") {
        historyDateFrom = iso(new Date(d.getTime() - 89 * 86400000));
        historyDateTo = today();
      }
    }
  } else {
    historyRangePreset = "custom";
    historyDateFrom = document.querySelector("#history-date-from")?.value || "";
    historyDateTo = document.querySelector("#history-date-to")?.value || "";
  }
  notebookVisibleRows = 60;
  const wasOpen = document.querySelector(".workout-history-disclosure")?.open !== false;
  render();
  const section = document.querySelector(".workout-history-disclosure");
  if (section) section.open = wasOpen;
});
// Keep the editor usable when all saved durations were zero; settings are
// validated and persisted only by its explicit Start action.
document.addEventListener("input", (e) => {
  if (!e.target.dataset?.simpleTimerSetting) return;
  const fields = [...document.querySelectorAll("[data-simple-timer-setting]")];
  const button = document.querySelector('[data-simple-timer-action="start"]');
  if (button)
    button.disabled =
      fields.some((x) => x.value === "" || !x.checkValidity()) ||
      !fields.some((x) => x.dataset.simpleTimerSetting !== "sets" && Number(x.value) > 0);
});
document.addEventListener("change", (e) => {
  if (["yin-minutes", "yin-area"].includes(e.target.id)) {
    if (e.target.id === "yin-minutes") yinMinutes = Number(e.target.value);
    else yinArea = e.target.value;
    render();
    return;
  }
  if (
    ["today-minutes", "today-readiness", "settings-readiness", "train-timer-mode"].includes(
      e.target.id,
    )
  )
    changeSharedControl(e.target.id, e.target.value);
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (!storageReady) return;
  if (
    !(
      b.dataset.editActivity ||
      b.dataset.calendarDay ||
      b.dataset.week ||
      b.hasAttribute("data-calendar-today") ||
      b.dataset.tab ||
      b.dataset.instruction !== undefined ||
      b.dataset.prep !== undefined ||
      b.dataset.settingHelp !== undefined ||
      b.dataset.rotationWorkout !== undefined ||
      b.dataset.atlasNode !== undefined ||
      b.dataset.atlasOpen !== undefined ||
      b.closest('form[method="dialog"]') ||
      b.dataset.historyView !== undefined ||
      b.dataset.movementHistory !== undefined ||
      b.dataset.moreNotebook !== undefined ||
      b.dataset.moreMovementHistory !== undefined ||
      b.dataset.selectWorkout !== undefined ||
      b.dataset.cyclePage !== undefined ||
      b.dataset.openSource !== undefined ||
      b.dataset.learn ||
      b.dataset.learnMove !== undefined ||
      b.hasAttribute("data-learn-settings") ||
      b.id === "learn-back" ||
      [
        "export",
        "export-csv",
        "intro-calendar",
        "intro-back",
        "intro-home",
        "intro-setup",
        "check-app-update",
        "retry-storage-access",
        "search-full",
        "clear-source",
      ].includes(b.id)
    ) &&
    !checkWriter()
  )
    return;
  if (b.id === "retry-storage-access") {
    // Re-request only an available lock. Never steal from another live copy or
    // clear a conflict/recovery block. Acquisition reloads the authoritative pair.
    if (
      storageWritable ||
      storageAccessRetrying ||
      storageConflict ||
      storageRecoveryIssue ||
      storageLockUnavailable
    )
      return;
    storageAccessRetrying = true;
    b.disabled = true;
    initializeStorage().finally(() => {
      storageAccessRetrying = false;
      if (!storageWritable) render();
    });
    return;
  }
  if (b.id === "record-yin") {
    try {
      if (draft || mobilityStartedAt) throw Error("Finish or cancel the active workout first");
      if (yinRecordedDate === today()) return;
      const r = Y.recommend(state, { now: today(), minutes: yinMinutes, area: yinArea });
      const value = Y.activity({
        id: "a" + newIdentity(),
        date: today(),
        minutes: Number($("#yin-actual-minutes").value),
        effort: $("#yin-effort").value,
        replacesStrength: $("#yin-replaces").checked,
        area: r.key,
        title: $("#yin-title").value,
        url: $("#yin-url").value,
        notes: $("#yin-notes").value,
      });
      const next = C.activity(state, value);
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      yinRecordedDate = today();
      yinForm = {};
      render();
    } catch (error) {
      $("#yin-error").textContent = error.message;
    }
    return;
  }
  if (b.id === "start-mobility") {
    if (!checkWriter()) return;
    if (mobilityStartedAt) return;
    if (draft) {
      alert("Finish or discard the active strength workout first.");
      return;
    }
    unlockTimerAudio();
    pauseCustomIntervals();
    mobilityActiveRoutine = mobilityRoutine();
    mobilityPacing = { timerVersion: 3, timerMode: "manual", plan: { items: [] }, items: [] };
    const steps = mobilityActiveRoutine.flatMap((r, i) =>
      Array.from({ length: r.sides || 1 }, (_, side) => ({
        label: r.title + (r.sides === 2 ? (side === 0 ? " · first side" : " · other side") : ""),
        seconds: Math.round((r.min * 60) / (r.sides || 1)),
        group: "mobility-" + i,
        sides: r.sides || 1,
        side,
      })),
    );
    T.startGuided(mobilityPacing, "mobility", steps);
    mobilityStartedAt = Date.now();
    saveMobilityCheckpoint();
    mobilityStageIndex = -1;
    mobilitySignalKey = "";
    mobilityLastRemaining = null;
    if (mobilityClock) clearInterval(mobilityClock);
    mobilityClock = setInterval(updateMobilityClock, 1000);
    render();
    updateMobilityClock();
    return;
  }
  if (b.id === "cancel-mobility") {
    if (
      mobilityStartedAt &&
      Date.now() - mobilityStartedAt >= 60000 &&
      !confirm("Discard this mobility workout without recording it?")
    )
      return;
    mobilityStartedAt = 0;
    mobilityActiveRoutine = null;
    mobilityPacing = null;
    saveMobilityCheckpoint();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    if (mobilityClock) clearInterval(mobilityClock);
    mobilityClock = null;
    render();
    return;
  }
  if (b.id === "finish-mobility") {
    if (!mobilityStartedAt) return;
    const elapsedSeconds = Math.max(
        0,
        Math.floor(
          mobilityPacing
            ? T.guidedElapsed(mobilityPacing)
            : (Date.now() - mobilityStartedAt) / 1000,
        ),
      ),
      elapsed = Math.max(1, Math.ceil(elapsedSeconds / 60)),
      targetSeconds = (mobilityActiveRoutine || mobilityRoutine()).reduce(
        (n, x) => n + x.min * 60,
        0,
      ),
      partial = elapsedSeconds < targetSeconds;
    if (
      partial &&
      !confirm("Record " + formatTime(elapsedSeconds) + " as a partial mobility session?")
    )
      return;
    try {
      const value = {
        id: "a" + newIdentity(),
        date: today(),
        type: "mobility",
        duration: Math.min(1440, elapsed),
        effort: "easy",
        status: "completed",
        replacesStrength: true,
        notes:
          (partial ? "Partial guided mobility session. " : "Guided mobility session. ") +
          "Replaces today’s strength opportunity; current strength prescription remains unfinished. No lifting credit.",
      };
      const next = C.activity(state, value);
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      mobilityStartedAt = 0;
      mobilityActiveRoutine = null;
      mobilityPacing = null;
      saveMobilityCheckpoint();
      try {
        window.speechSynthesis?.cancel();
      } catch {}
      if (mobilityClock) clearInterval(mobilityClock);
      mobilityClock = null;
      correctionNotice =
        "Mobility recorded. Your next strength prescription remains queued; no lifting credit or catch-up workout was added.";
      render();
    } catch (error) {
      alert("Cannot record mobility: " + error.message);
    }
    return;
  }
  if (b.id === "open-training-preferences") {
    tab = "settings";
    render();
    return;
  }
  if (b.id === "back-to-train") {
    trainOverview = true;
    selectedDate = today();
    render();
    return;
  }
  if (b.id === "resume-workout") {
    if (!draft) return;
    trainOverview = false;
    render();
    return;
  }
  if (b.dataset.calendarDay) {
    const planOpen = document.querySelector(".training-plan-disclosure")?.open === true;
    const expandedOptions = [...document.querySelectorAll(".training-plan-option")].map(
      (el) => el.open,
    );
    selectedDate = b.dataset.calendarDay;
    activityEdit = null;
    render();
    const plan = document.querySelector(".training-plan-disclosure");
    if (plan) {
      plan.open = planOpen;
      plan.querySelectorAll(".training-plan-option").forEach((el, i) => {
        el.open = expandedOptions[i] === true;
      });
    }
    return;
  }
  if (b.dataset.week) {
    weekStart = C.add(weekStart, Number(b.dataset.week) * 7);
    selectedDate = weekStart;
    activityEdit = null;
    render();
    return;
  }
  if (b.hasAttribute("data-calendar-today")) {
    selectedDate = today();
    weekStart = C.monday(today());
    render();
    return;
  }
  if (b.id === "intro-calendar") {
    tab = "progress";
    selectedDate = today();
    weekStart = C.monday(today());
    render(false);
    const calendar = document.querySelector("#log-calendar-panel");
    if (calendar) {
      calendar.open = true;
      calendar.scrollIntoView({ block: "start" });
    }
    return;
  }
  if (["intro-open", "intro-back", "intro-home"].includes(b.id)) {
    if (!I.active(state)) return;
    introductionWorkoutOpen = b.id === "intro-open";
    if (
      storageWritable &&
      !storageConflict &&
      !storageRecoveryIssue &&
      !introductionWorkoutOpen &&
      simpleTimer.introKind &&
      simpleTimer.running
    ) {
      simpleTimerAction("pause");
    }
    tab = "today";
    render(false);
    window.scrollTo(0, 0);
    return;
  }
  if (b.id === "intro-setup") {
    tab = "settings";
    render();
    return;
  }
  if (b.id === "intro-manual" && !I.active(state)) {
    openFundamentalSettings();
    return;
  }
  if (["intro-begin", "intro-skip", "intro-manual"].includes(b.id)) {
    try {
      if (draft || mobilityStartedAt) throw Error("Finish the active session first");
      const next = b.id === "intro-begin" ? I.start(state, today()) : I.skip(state, today());
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      introductionWorkoutOpen = false;
      if (simpleTimer.running) simpleTimerAction("pause");
      if (b.id === "intro-skip" || b.id === "intro-manual") {
        simpleTimer.running = false;
        delete simpleTimer.endAt;
        syncTrainingControls();
        saveSimpleTimer();
      }
      if (b.id === "intro-manual") {
        openFundamentalSettings();
        return;
      }
      tab = b.id === "intro-begin" ? "today" : tab;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.dataset.introTime) {
    const values = { prepare: 0, work: Number(b.dataset.introTime), rest: 0, sets: 1 };
    if (!commitSharedPreferences(P.timerIntervals(state, values), false)) return;
    simpleTimer.introKind = Number(b.dataset.introTime) === 480 ? "warmup" : "cooldown";
    simpleTimerAction("start");
    simpleTimerExpanded = true;
    render(false);
    document.querySelector(".simple-timer-disclosure")?.scrollIntoView({ block: "center" });
    return;
  }
  if (b.dataset.introSave) {
    try {
      const card = b.closest("[data-intro-task]"),
        get = (k) => card.querySelector('[data-intro-field="' + k + '"]');
      const t = {
        session: state.introduction.visits.length,
        date: today(),
        id: b.dataset.introSave,
        variant: get("variant").value,
        familiar: get("familiar").checked,
        weight: Number(get("weight").value),
        reps: Number(get("reps").value),
        bothSides: get("bothSides").checked,
        technique: get("technique").value,
        effort: get("effort").value,
        notes: get("notes").value,
      };
      const next = I.trial(state, t, E.availableWorkingLoads(state, t.id));
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "intro-finish") {
    try {
      if (C.project(state, today(), undefined, { limit: 1 })[0]?.date !== today())
        throw Error("This practice is not scheduled today");
      const next = I.finishVisit(
        state,
        today(),
        $("#intro-recovery").value,
        $("#intro-prepared").checked,
        $("#intro-cooled").checked,
      );
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      introductionWorkoutOpen = next.introduction.visits.length === 6;
      simpleTimer.running = false;
      delete simpleTimer.endAt;
      saveSimpleTimer();
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "intro-apply") {
    try {
      let next = I.complete(state, today());
      const confirmed = [];
      for (const r of I.recommendations(state, today())) {
        const actual = E.records(next, r.id).some((x) => x.actualSets > 0);
        if (
          r.weight &&
          !E.stateFor(next, r.id, { now: today() }).hold &&
          E.availableWorkingLoads(next, r.id).includes(r.weight)
        ) {
          confirmed.push(r.id);
          if (!actual) {
            next = E.setInitialLoad(next, r.id, r.weight);
          } else {
            const rx = E.prescription(next, r.id, { now: today() });
            if (
              rx.mode === "reentry" &&
              rx.returnLoadReview &&
              r.weight < rx.weight &&
              rx.profile !== "wave"
            )
              next = E.chooseReentryLoad(next, r.id, r.weight, { now: today() });
          }
        } else if (!actual) {
          next = {
            ...next,
            weights: { ...next.weights, [r.id]: 0 },
            nextWeights: { ...next.nextWeights, [r.id]: 0 },
          };
        }
      }
      const assessed = new Set(I.recommendations(state, today()).map((r) => r.id));
      const familiar = [
        ...new Set([
          ...(
            state.trainingPreferences?.familiarFoundations || Q.familiarFoundations(state)
          ).filter((id) => !assessed.has(id)),
          ...confirmed,
        ]),
      ];
      const skills = { ...next.skills };
      for (const f of Q.FOUNDATIONS.filter((f) => confirmed.includes(f.id)))
        for (const key of f.skills) skills[key] = true;
      next = {
        ...next,
        skills,
        trainingPreferences: {
          ...next.trainingPreferences,
          familiarFoundations: familiar,
          experience: next.sessions.some((s) => s.items.some((x) => x.actualSets > 0))
            ? next.trainingPreferences?.experience || "familiar"
            : "beginner",
        },
      };
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      simpleTimer.running = false;
      delete simpleTimer.endAt;
      syncTrainingControls();
      saveSimpleTimer();
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "change-workout-day") {
    if (draft || mobilityStartedAt) return;
    const next = C.project(state, today(), undefined, {
      minutes: todayMinutes,
      readiness,
      limit: 1,
    })[0];
    if (!next) return;
    const dialog = $("#change-day-dialog");
    dialog.dataset.queueKey = C.key(state, 0, today());
    $("#change-day-date").min = today();
    $("#change-day-date").max = C.add(today(), 83);
    $("#change-day-date").value = next.date;
    const choice = state.calendarRestDays?.[dialog.dataset.queueKey] ? "rest" : "keep";
    dialog.querySelector(`[value="${choice}"]`).checked = true;
    updateChangeDayChoice();
    dialog.showModal();
    return;
  }
  if (b.id === "save-change-day") {
    try {
      if (draft || mobilityStartedAt)
        throw Error("Finish the active session before changing days.");
      const dialog = $("#change-day-dialog"),
        key = dialog.dataset.queueKey;
      if (key !== C.key(state, 0, today()))
        throw Error("Your next workout changed. Close and reopen Change day.");
      const date = $("#change-day-date").value;
      const rest =
        dialog.querySelector('[name="change-day-choice"]:checked').value === "rest"
          ? C.nextScheduledDay(state, date)
          : null;
      const next = C.reschedule(state, key, date, today(), rest);
      E.validateBackup(next);
      const opportunity = C.project(next, today(), undefined, {
        minutes: todayMinutes,
        readiness,
        limit: 1,
      })[0];
      if (opportunity?.date !== date)
        throw Error(
          "That day is unavailable under your current training or recovery limits. Choose another day.",
        );
      if (!persistTraining(next, draft)) {
        $("#change-day-error").textContent =
          "The change could not be saved. Your schedule is unchanged.";
        return;
      }
      state = next;
      selectedDate = date;
      weekStart = C.monday(date);
      dialog.close();
      render();
    } catch (error) {
      $("#change-day-error").textContent = error.message;
    }
    return;
  }
  if (b.dataset.moveWorkout || b.dataset.moveHere) {
    try {
      const date = b.dataset.moveHere ? selectedDate : $("#move-workout-date").value,
        next = C.reschedule(state, b.dataset.moveWorkout || b.dataset.moveHere, date, today());
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      selectedDate = date;
      weekStart = C.monday(date);
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "apply-pause") {
    if (draft) {
      alert("Finish or discard the active workout before pausing the queue.");
      return;
    }
    try {
      const kind = $("#pause-kind").value,
        days = Number($("#pause-days").value);
      if (kind === "duration" && (!Number.isInteger(days) || days < 1 || days > 365))
        throw Error("Choose 1–365 pause days");
      const until =
        kind === "manual"
          ? null
          : kind === "duration"
            ? C.add(today(), days)
            : $("#pause-date").value;
      if (until && until <= today()) throw Error("Choose a future resume date");
      const next = { ...state, paused: true, pauseStarted: today(), pauseUntil: until };
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "resume-training") {
    const next = { ...state, paused: false, pauseUntil: null, resumeDate: today() };
    if (!persistTraining(next, draft)) return;
    state = next;
    selectedDate = today();
    weekStart = C.monday(today());
    render();
    return;
  }
  if (b.dataset.editActivity) {
    activityEdit = N.copy(state.activities.find((x) => x.id === b.dataset.editActivity));
    selectedDate = activityEdit.date;
    if (tab === "progress") render();
    else render();
    $("#activity-form").scrollIntoView({ block: "start" });
    return;
  }
  if (b.id === "cancel-activity") {
    activityEdit = null;
    render();
    return;
  }
  if (b.id === "save-activity" || b.id === "restore-activity") {
    try {
      let value;
      if (b.id === "restore-activity") {
        value = { ...activityEdit.versions.at(-1).before, versions: activityEdit.versions };
      } else {
        const date = $("#activity-date").value,
          status = $("#activity-status").value;
        if (status === "completed" && date > today())
          throw Error("Use Planned for a future activity");
        value = {
          id: activityEdit?.id || "a" + newIdentity(),
          date,
          type: $("#activity-type").value,
          duration: Number($("#activity-duration").value),
          effort: $("#activity-effort").value,
          status,
          replacesStrength: $("#activity-replaces").checked,
          ...($("#activity-recovery").value === "auto"
            ? {}
            : { restNextDay: $("#activity-recovery").value === "rest" }),
          notes: $("#activity-notes").value,
        };
        for (const k of ["distance", "elevation"])
          if ($("#activity-" + k).value !== "") value[k] = Number($("#activity-" + k).value);
      }
      const next = C.activity(state, value);
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      activityEdit = null;
      correctionNotice = "Activity saved. Your next workout has been updated.";
      render();
    } catch (error) {
      alert("Cannot save activity: " + error.message);
    }
    return;
  }
  if (b.id === "save-training-plan-schedule") {
    if (draft) {
      alert("Finish or discard the current workout before changing your schedule.");
      return;
    }
    try {
      commitSharedPreferences(
        P.schedule(state, {
          daysPerWeek: Number($("#plan-training-days").value),
          minutes: Number($("#plan-default-minutes").value),
        }),
      );
    } catch (error) {
      alert("Cannot save schedule: " + error.message);
    }
    return;
  }
  if (b.id === "save-training-style-inline") {
    try {
      saveStyleFrom("train");
    } catch (error) {
      alert("Cannot save workout style: " + error.message);
    }
    return;
  }
  if (b.id === "open-emphasis-settings") {
    const root = document.querySelector("#train-emphasis-dialog");
    if (!root) return;
    const { levels, mobilityOnly } = E.trainingEmphasis(state);
    root.querySelectorAll("[data-emphasis-family]").forEach((el) => {
      el.value = levels[el.dataset.emphasisFamily] || "minor";
    });
    const check = root.querySelector("[data-mobility-editor]");
    if (check) check.checked = mobilityOnly;
    root.showModal();
    return;
  }
  if (b.id === "save-emphasis-dialog") {
    try {
      saveEmphasisFrom("dialog");
    } catch (error) {
      alert("Cannot save training emphasis: " + error.message);
    }
    return;
  }
  if (b.id === "save-emphasis") {
    try {
      saveEmphasisFrom("settings");
    } catch (error) {
      alert("Cannot save training emphasis: " + error.message);
    }
    return;
  }
  if (b.id === "save-training-focus") {
    try {
      saveStyleFrom("settings");
    } catch (error) {
      alert("Cannot save training focus: " + error.message);
    }
    return;
  }
  if (b.id === "save-pushup-baseline") {
    if (draft) {
      alert("Finish or discard the current workout before changing the baseline.");
      return;
    }
    try {
      const baseline = Number($("#pushup-baseline").value);
      if (!Number.isInteger(baseline) || baseline < 3 || baseline > 200)
        throw Error("Enter 3–200 controlled repetitions");
      const next = E.retestPushup(state, baseline);
      E.validateBackup(next);
      if (!persistTraining(next, draft)) return;
      state = next;
      render();
    } catch (error) {
      alert("Cannot save push-up baseline: " + error.message);
    }
    return;
  }
  if (b.id === "begin-development") {
    if (draft) {
      alert("Finish or discard the active workout before introducing a movement.");
      return;
    }
    try {
      const next = (b.dataset.reconfirm === "true" ? Q.confirmTechnique : Q.beginDevelopment)(
        state,
        b.dataset.movement,
        Number($("#development-load").value),
        { now: today(), readiness, confirmedTechnique: $("#development-confirm").checked },
      );
      if (!persistTraining(next, null)) return;
      state = next;
      $("#movement-dialog").close();
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "save-complex") {
    if (draft) return;
    try {
      const sequence = [...document.querySelectorAll("[data-complex-slot]")]
          .map((el) => el.value)
          .filter(Boolean),
        next = X.save(state, {
          id: "customComplex_" + newIdentity(),
          name: $("#complex-name").value.trim(),
          sequence,
          enabled: true,
        });
      if (!persistTraining(next, null)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.dataset.toggleComplex) {
    if (draft) return;
    try {
      const id = b.dataset.toggleComplex,
        next = X.toggle(state, id, !state.customComplexes.find((x) => x.id === id).enabled);
      if (!persistTraining(next, null)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "coach-save-start") {
    if (draft) return;
    try {
      const next = E.setInitialLoad(
        state,
        $("#coach-start-move").value,
        Number($("#coach-start-weight").value),
      );
      if (!persistTraining(next, null)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "save-focused-setup") {
    if (draft) {
      alert("Finish or discard the active workout before changing setup.");
      return;
    }
    try {
      const loads = (id) =>
          $(id)
            .value.split(",")
            .filter((x) => x.trim())
            .map((x) => Number(x.trim())),
        confirmations = {};
      const next = Q.configure(state, {
        kb: loads("#owned-kb-weights"),
        pairs: loads("#matched-kb-pairs"),
        club: loads("#owned-club-weights"),
        clubPairs: loads("#matched-club-pairs"),
        experience: [...document.querySelectorAll("[data-familiar-foundation]:checked")].length
          ? "familiar"
          : "beginner",
        daysPerWeek: Number($("#training-days").value),
        schedule: chosenSchedule(),
        minutes: Number($("#default-minutes").value),
        useKb: $("#gear-kb").checked,
        useClub: $("#gear-club").checked,
        useDoubleKb: $("#gear-double").checked,
        useDoubleClub: $("#gear-double-club").checked,
        startKb: 0,
        startClub: 0,
        warmupKb: {
          weight: Number($("#warmup-kb-weight").value),
          movements: [...document.querySelectorAll("[data-warmup-familiar]:checked")].map(
            (el) => el.dataset.warmupFamiliar,
          ),
        },
        startingLoads: Object.fromEntries(
          [...document.querySelectorAll("[data-foundation-load]:not(:disabled)")].map((el) => [
            el.dataset.foundationLoad,
            Number(el.value),
          ]),
        ),
        clubRole: $("#club-role").value,
        coachGoal: Number($("#conditioning-share").value) > 50 ? "conditioning" : "balanced",
        conditioningShare: Number($("#conditioning-share").value),
        familiarFoundations: [
          ...document.querySelectorAll("[data-familiar-foundation]:checked"),
        ].map((el) => el.dataset.familiarFoundation),
        clubWarmup: {
          weight: Number($("#club-warmup-weight").value),
          confirmed: $("#club-warmup-confirm").checked,
        },
        confirmations,
      });
      if (!persistTraining(next, draft)) return;
      state = next;
      todayMinutes = state.defaultMinutes;
      render();
    } catch (error) {
      alert("Cannot save training setup: " + error.message);
    }
    return;
  }
  if (b.id === "save-foundation-skills") {
    if (draft) {
      alert("Finish or discard the current workout before changing prerequisites.");
      return;
    }
    const skills = { ...state.skills };
    document
      .querySelectorAll("[data-foundation-skill]")
      .forEach((el) => (skills[el.dataset.foundationSkill] = el.checked));
    const next = { ...state, skills };
    if (!persistTraining(next, draft)) return;
    state = next;
    render();
    return;
  }

  if (b.dataset.setInitialLoad) {
    if (draft) {
      alert("Finish or discard the active workout before choosing a starting load.");
      return;
    }
    try {
      const id = b.dataset.setInitialLoad,
        weight = Number(document.querySelector('[data-initial-load-choice="' + id + '"]').value),
        next = E.setInitialLoad(state, id, weight);
      E.validateBackup(next);
      if (!persistTraining(next, null)) return;
      state = next;
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.dataset.settingHelp !== undefined) {
    const help = SETTING_HELP[b.dataset.settingHelp];
    if (!help) return;
    $("#movement-dialog-title").textContent = help[0];
    $("#movement-dialog-body").innerHTML = help[1].map((line) => `<p>${esc(line)}</p>`).join("");
    if (!$("#movement-dialog").open) $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.atlasOpen !== undefined) {
    window.TrainingAtlas.openMap(document, b.dataset.atlasOpen);
    return;
  }
  if (b.dataset.rotationWorkout) {
    openRotationWorkout(b.dataset.rotationWorkout);
    return;
  }
  if (b.dataset.atlasNode !== undefined) {
    const info = window.TrainingAtlas.detail(b.dataset.atlasNode, E, atlasInstruction, atlasExtras);
    if (!info) return;
    $("#movement-dialog-title").textContent = info.title;
    $("#movement-dialog-body").innerHTML = info.html;
    if (!$("#movement-dialog").open) $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.mobilityMovement !== undefined) {
    const row = (mobilityActiveRoutine || mobilityRoutine())[Number(b.dataset.mobilityMovement)];
    if (!row) return;
    const seconds = (row.min * 60) / (row.sides || 1),
      time = seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " sec";
    $("#movement-dialog-title").textContent = row.title;
    $("#movement-dialog-body").innerHTML =
      `<p>${time}${row.sides === 2 ? " each side" : ""}</p><p>${esc(row.detail)}</p><p class="small muted">Move or hold comfortably; rest as needed. Stop if painful.${row.sides === 2 ? " Use equal time on both sides." : ""}</p>`;
    $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.cooldownMovement !== undefined) {
    const index = Number(b.dataset.cooldownMovement),
      base = N.cooldownMovements(state, currentPlan(), { now: today() }).rows[index],
      row =
        b.dataset.cooldownAlternative === undefined
          ? base
          : base?.alternatives[Number(b.dataset.cooldownAlternative)];
    if (!row) return;
    const time = (seconds) => (seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " sec");
    $("#movement-dialog-title").textContent = row.name;
    $("#movement-dialog-body").innerHTML =
      `<p>${time(row.secondsPerSide)}${row.maxSecondsPerSide > row.secondsPerSide ? "–" + time(row.maxSecondsPerSide) : ""}${row.sides === 2 ? " each side" : " total"}</p><p>${esc(row.instructions)}</p>${preparationCoaching(row, "cooldown")}<p class="small muted">Time includes getting into position and rests. Use comfortable shorter holds; stop if painful.</p>${row.note ? `<p class="small muted">${esc(row.note)}</p>` : ""}${row.alternatives.length ? `<h3>Alternatives</h3>${row.alternatives.map((x, j) => `<button class="movement-link" data-cooldown-movement="${index}" data-cooldown-alternative="${j}">${esc(x.name)}</button>`).join("")}` : ""}`;
    if (!$("#movement-dialog").open) $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.warmupMovement !== undefined) {
    const row = N.warmupMovements(state, currentPlan(), { now: today() }).rows[
      Number(b.dataset.warmupMovement)
    ];
    if (!row) return;
    $("#movement-dialog-title").textContent = row.name;
    $("#movement-dialog-body").innerHTML =
      `<p>${row.seconds % 60 === 0 ? row.seconds / 60 + " min" : row.seconds + " sec"} each round${row.weight ? " · " + row.weight + " " + esc(row.unit) : ""}</p><p>${esc(row.instructions)}</p>${preparationCoaching(row, "warmup", Number(b.dataset.warmupMovement))}<p class="small muted">Move easily and stop if painful.</p>`;
    $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.instruction) {
    openMovement(b.dataset.instruction, tab === "learn");
    return;
  }
  if (b.dataset.prep) {
    const info = {
      walk: [
        "Easy walking in place",
        "Take relaxed steps in clear space at a comfortable pace. No breath holds or loaded work.",
      ],
      mobility: [
        "Gentle joint movement",
        "Five slow shoulder circles each direction and five ankle rocks each side. Stay in a comfortable pain-free range, pause and repeat as time permits.",
      ],
      breathing: [
        "Relaxed breathing",
        "Stand or sit comfortably; let breathing settle without forced holds or stretching.",
      ],
    };
    const x = info[b.dataset.prep];
    $("#movement-dialog-title").textContent = x[0];
    $("#movement-dialog-body").textContent = x[1] + " Strength Lab preparation default.";
    $("#movement-dialog").showModal();
    return;
  }
  if (b.dataset.cyclePage) {
    cyclePage =
      b.dataset.cyclePage === "current"
        ? 0
        : b.dataset.cyclePage === "back"
          ? Math.max(0, cyclePage - 3)
          : Math.min(90, cyclePage + 3);
    selectedWorkout = cyclePage;
    render();
    return;
  }
  if (b.dataset.selectWorkout !== undefined) {
    selectedWorkout = Number(b.dataset.selectWorkout);
    render();
    $("#selected-workout").scrollIntoView({ block: "start" });
    return;
  }
  if (b.id === "history-clear-dates") {
    historyDateFrom = "";
    historyDateTo = "";
    historyRangePreset = "all";
    notebookVisibleRows = 60;
    render();
    return;
  }
  if (b.dataset.moreNotebook) {
    notebookVisibleRows += 60;
    render();
    return;
  }
  if (b.dataset.moreMovementHistory) {
    movementVisibleRows += 60;
    openMovementHistory(document.getElementById("movement-history-dialog")?.dataset.movementId);
    return;
  }
  if (b.dataset.movementHistory) {
    movementVisibleRows = 60;
    openMovementHistory(b.dataset.movementHistory);
    return;
  }
  if (b.dataset.historyView) {
    document.getElementById("movement-history-dialog")?.close();
    historyView = b.dataset.historyView;
    tab = "progress";
    render();
    document.getElementById("selected-history-workout")?.focus({ preventScroll: true });
    document.getElementById("selected-history-workout")?.scrollIntoView({ block: "start" });
    return;
  }

  if (b.dataset.recordPrescribed !== undefined) {
    if (!checkWriter() || !draft) return;
    const i = Number(b.dataset.recordPrescribed),
      item = draft.items[i],
      rx = draft.plan.items[i];
    if (!item || !rx) return;
    const indices = N.prescribedSets(rx, item);
    if (!indices.length) return;
    const message = `Record actual work for ${rx.name}?\n${indices.length} sets: ${rx.reps} repetitions on EACH side at ${rx.weight} ${rx.unit}.\n${N.structure(rx)}.\nConfirm only if you completed this work as shown. Changed, skipped and previously recorded sets will stay untouched.`;
    if (!confirm(message)) return;
    draft.items[i] = N.confirmPrescribedSets(rx, item, { confirmed: true });
    if (!saveDraft()) draft.items[i] = item;
    render();
    return;
  }
  if (b.dataset.editMovement) {
    const requested = b.dataset.editMovement;
    const node = document.querySelector(`[data-editor="${b.dataset.editMovement}"]`);
    if (node?.open) {
      node.open = false;
      openEditors.delete(b.dataset.editMovement);
    } else {
      document.querySelectorAll("[data-editor][open]").forEach((el) => (el.open = false));
      openEditors.clear();
      openEditors.add(requested);
    }
    render();
    if (openEditors.has(b.dataset.editMovement))
      document
        .querySelector(`[data-editor="${b.dataset.editMovement}"]`)
        .scrollIntoView({ block: "center" });
    return;
  }
  if (b.dataset.addSet || b.dataset.removeSet || b.dataset.movementDone || b.dataset.movementSkip) {
    const [context, index, setIndex] = (
        b.dataset.addSet ||
        b.dataset.removeSet ||
        b.dataset.movementDone ||
        b.dataset.movementSkip
      ).split(":"),
      i = Number(index),
      target = context === "history" ? historyEdit?.edit : draft;
    if (!target) return;
    const item = target.items[i],
      rx = target.plan.items[i];
    if (b.dataset.addSet) {
      if (item.sets.length >= 200) return;
      item.sets.push({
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
      });
    }
    if (b.dataset.removeSet) item.sets.splice(Number(setIndex), 1);
    if (b.dataset.movementDone)
      item.sets.forEach((x) => {
        x.done = true;
        x.skipped = false;
        if (rx.side === 2 && x.bothSides === undefined) x.bothSides = true;
        if ((rx.continuous || rx.withinSetContinuous) && x.continuous === undefined)
          x.continuous = true;
        if (rx.roundSeconds && x.timingValid === undefined) x.timingValid = true;
      });
    if (b.dataset.movementSkip)
      item.sets.forEach((x) => {
        x.done = false;
        x.skipped = true;
      });
    if (context === "active") saveDraft();
    render();
    return;
  }
  if (b.dataset.editHistory) {
    if (draft) {
      alert(
        "Finish or discard the active workout before correcting history. Its written prescription must remain stable.",
      );
      return;
    }
    try {
      const session = state.sessions.find((x) => x.id === b.dataset.editHistory);
      historyEdit = {
        id: session.id,
        base: JSON.stringify(session),
        edit: N.historyDraft(session),
      };
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.id === "cancel-correction") {
    historyEdit = null;
    render();
    return;
  }
  if (b.id === "save-correction") {
    if (!historyEdit) return;
    const session = state.sessions.find((x) => x.id === historyEdit.id);
    if (JSON.stringify(session) !== historyEdit.base) {
      alert("This workout changed; reload the saved record before correcting it.");
      return;
    }
    try {
      const edit = historyEdit.edit;
      edit.outcome = $("#history-outcome").value;
      edit.date = $("#history-date").value;
      edit.notes = $("#history-notes").value;
      const before = E.plan(state),
        next = N.correct(
          state,
          historyEdit.id,
          edit,
          $("#correction-reason").value || "User correction",
        );
      E.validateBackup(next);
      if (!persistTraining(next, null)) return;
      state = next;
      const changes = N.differences(before, E.plan(state));
      correctionNotice =
        "Correction saved. Progression and eligibility recalculated; pending load choices reviewed. " +
        (changes.join("; ") || "Next working targets unchanged. No exposure was duplicated.");
      historyView = historyEdit.id;
      historyEdit = null;
      render();
    } catch (error) {
      alert("Cannot save correction: " + error.message);
    }
    return;
  }
  if (b.dataset.undoCorrection) {
    if (draft) {
      alert("Finish or discard the active workout before restoring history.");
      return;
    }
    try {
      const next = N.undo(state, b.dataset.undoCorrection);
      E.validateBackup(next);
      if (!persistTraining(next, null)) return;
      state = next;
      correctionNotice =
        "Previous version restored. Progression recalculated; restoration recorded in the audit trail.";
      render();
    } catch (error) {
      alert(error.message);
    }
    return;
  }
  if (b.hasAttribute("data-learn-settings")) {
    tab = "settings";
    render();
    return;
  }
  if (b.id === "save-timer-mode") {
    try {
      commitSharedPreferences({ ...state, timerMode: $("#timer-mode").value });
    } catch (error) {
      alert("Cannot save pacing: " + error.message);
    }
    return;
  }
  if (b.id === "toggle-pause") {
    state.paused = !state.paused;
    save();
    render();
    return;
  }
  if (b.dataset.resolvePain) {
    if (
      confirm(
        "Resume only when the painful movement has been reviewed and you are comfortable returning. This is your decision, not medical clearance. Resume with reduced work?",
      )
    ) {
      state = E.resolvePain(state, b.dataset.resolvePain);
      save();
      render();
      if (document.getElementById("movement-history-dialog")?.open)
        openMovementHistory(b.dataset.resolvePain);
    }
    return;
  }
  if (b.dataset.tab) {
    tab = b.dataset.tab;
    if (tab === "today") {
      trainOverview = true;
      selectedDate = today();
      weekStart = C.monday(today());
      activityEdit = null;
    }
    render();
    return;
  }
  if (b.dataset.openSource !== undefined) {
    openTranscript(Number(b.dataset.openSource));
    return;
  }
  if (b.id === "search-full") {
    searchTranscriptBodies();
    return;
  }
  if (b.id === "clear-source") {
    search = "";
    fullMatches = null;
    render();
    return;
  }
  if (b.dataset.ready) {
    changeSharedControl("today-readiness", b.dataset.ready);
    return;
  }
  if (b.dataset.movementTimer !== undefined) {
    const rx = draft?.plan.items[Number(b.dataset.movementTimer)];
    if (rx?.durationScope === "total") {
      timer(rx.reps, `${rx.name} goal`);
      render();
    }
    return;
  }
  if (b.dataset.startRound !== undefined) {
    const i = Number(b.dataset.startRound),
      rx = draft?.plan.items[i];
    if (!rx?.roundSeconds) return;
    draft.roundStarts ??= {};
    draft.roundStarts[rx.id] = Date.now();
    saveDraft();
    timer(rx.roundSeconds, `Round · ${rx.name}`);
    render();
    return;
  }
  if (b.id === "start") {
    unlockTimerAudio();
    timerCue = "";
    start();
    return;
  }
  if (b.id === "save-duration") {
    changeSharedControl("today-minutes", $("#default-minutes").value);
    return;
  }
  if (b.dataset.guidedKind) {
    if (!draft) return;
    const previous = N.copy(draft);
    try {
      loadPreparation(b.dataset.guidedKind);
      if (!saveDraft()) draft = previous;
      render(false);
    } catch (error) {
      draft = previous;
      alert(error.message);
    }
    return;
  }
  if (b.dataset.mobilityClock) {
    if (!mobilityPacing) return;
    const action = b.dataset.mobilityClock;
    if (action === "primary") T.primary(mobilityPacing);
    if (action === "next") T.skip(mobilityPacing);
    if (action === "previous") T.previous(mobilityPacing);
    if (action === "add") T.add(mobilityPacing);
    saveMobilityCheckpoint();
    render();
    return;
  }
  if (b.dataset.stage) {
    unlockTimerAudio();
    timerCue = "";
    timerPanelOpen = true;
    $("#optional-timer")?.setAttribute("open", "");
    panelState.set("warmup", false);
    panelState.set("cooldown", b.dataset.stage === "cooldown");
    if (b.dataset.stage === "work") {
      T.enterWork(draft, Date.now(), true);
    } else {
      loadPreparation("cooldown");
    }
    saveDraft();
    render(false);
    return;
  }
  if (b.dataset.timer !== undefined) {
    timer(
      Number(b.dataset.timer),
      draft?.stage === "warmup" ? "Warmup" : draft?.stage === "cooldown" ? "Cooldown" : "Rest",
    );
    render();
    return;
  }
  if (b.dataset.prescribedTimer !== undefined) {
    if (!draft) return;
    const rx = draft.plan.items[Number(b.dataset.prescribedTimer)];
    if (!rx?.timed || rx.side !== 1 || rx.roundSeconds || rx.continuous) return;
    if (simpleTimer.running) {
      alert(
        "Pause the interval timer before loading another movement. Your current interval is preserved.",
      );
      return;
    }
    try {
      const values = { prepare: simpleTimer.prepare, work: rx.reps, rest: rx.rest, sets: rx.sets };
      if (!commitSharedPreferences(P.timerIntervals(state, values), false)) return;
      simpleTimer = { ...simpleTimer, ...values, index: 0, running: false, editing: true };
      delete simpleTimer.endAt;
      simpleTimer.remaining = simpleSequence()[0]?.seconds || 0;
      simpleTimerExpanded = true;
      saveSimpleTimer();
      render(false);
      document.querySelector(".simple-timer-disclosure")?.scrollIntoView({ block: "center" });
    } catch (error) {
      alert("Cannot load prescribed intervals: " + error.message);
    }
    return;
  }

  if (b.dataset.simpleTimerAction) {
    const action = b.dataset.simpleTimerAction;
    if (action === "start" && simpleTimer.editing) {
      try {
        const values = {};
        document.querySelectorAll("[data-simple-timer-setting]").forEach((input) => {
          if (input.value === "" || !input.checkValidity())
            throw Error("Enter valid interval values");
          values[input.dataset.simpleTimerSetting] = Number(input.value);
        });
        if (Object.keys(values).length !== 4) throw Error("Reopen the interval editor");
        // Start explicitly commits the editor; merely typing cannot change work.
        if (!commitSharedPreferences(P.timerIntervals(state, values), false)) return;
      } catch (error) {
        alert("Cannot start intervals: " + error.message);
        return;
      }
    }
    simpleTimerAction(action);
    if (action === "start" || action === "edit") simpleTimerExpanded = true;
    render(false);
    return;
  }
  if (b.dataset.clock) {
    if (!draft) return;
    unlockTimerAudio();
    timerCue = "";
    const before = N.copy(draft),
      intervalBefore = N.copy(simpleTimer);
    if (simpleTimer.running) {
      simpleTimer.remaining = simpleRemaining();
      simpleTimer.running = false;
      delete simpleTimer.endAt;
    }
    const action = b.dataset.clock;
    if (action === "primary") T.primary(draft);
    if (action === "pause") T.pause(draft);
    if (action === "previous") T.previous(draft);
    if (action === "restart") T.restart(draft);
    if (action === "next") T.skip(draft);
    if (action === "resume") T.resume(draft);
    if (action === "clear") T.skip(draft);
    if (action === "add") T.add(draft);
    if (action === "custom") {
      const seconds = Number($("#custom-rest-seconds")?.value);
      if (!Number.isInteger(seconds) || seconds < 1 || seconds > 7200) {
        draft = before;
        simpleTimer = intervalBefore;
        alert("Enter a rest duration between 1 and 7200 seconds.");
        return;
      }
      T.custom(draft, seconds, "Custom rest", Date.now(), true);
    }
    timerPanelOpen = true;
    if (!saveDraft()) {
      draft = before;
      simpleTimer = intervalBefore;
    } else saveSimpleTimer();
    render();
    return;
  }

  if (b.dataset.focusCheck) {
    const [i, j] = b.dataset.focusCheck.split(":").map(Number);
    const set = draft?.items[i]?.sets[j];
    if (draft?.stage !== "work" || !set || set.done) return;
    if (!E.validWorkingWeight(draft.plan.items[i].id, set.weight) || !(Number(set.reps) > 0)) {
      const field = !E.validWorkingWeight(draft.plan.items[i].id, set.weight) ? "weight" : "reps";
      const input = document.querySelector(`[data-set="${i}:${j}:${field}"]`);
      if (input) {
        input.focus();
        input.scrollIntoView?.({ block: "center", behavior: "smooth" });
      }
      const notice = document.querySelector("#focus-validation");
      if (notice) notice.textContent = `Enter a valid ${field} before marking this set complete.`;
      return;
    }
    changed(i, j, "done", true);
    return;
  }
  if (b.dataset.check) {
    const [i, j] = b.dataset.check.split(":").map(Number);
    changed(i, j, "done", !draft.items[i].sets[j].done);
    return;
  }
  if (b.id === "save-workout") {
    saveWorkout();
    return;
  }
  if (b.id === "discard") {
    if (confirm("Discard the current workout draft?")) {
      if (!persistTraining(state, null)) return;
      draft = null;
      clearInterval(timerInterval);
      render();
    }
    return;
  }
  if (b.dataset.rebuildLoad) {
    reviewRebuildLoad(b.dataset.rebuildLoad);
    return;
  }
  if (b.dataset.reentryLoad) {
    reviewReentryLoad(b.dataset.reentryLoad);
    return;
  }
  if (b.dataset.contextualLoad) {
    reviewContextualLoad(b.dataset.contextualLoad);
    return;
  }
  if (b.dataset.replaceWeight) {
    replaceWeight(b.dataset.replaceWeight);
    return;
  }
  if (b.dataset.delete) {
    if (confirm("Delete this training entry? The movement progression will be recalculated.")) {
      const next = N.reconcile(
        { ...state, sessions: state.sessions.filter((x) => x.id !== b.dataset.delete) },
        Object.keys(E.MOVES),
      );
      if (persistTraining(next, draft)) {
        state = next;
        render();
      }
    }
    return;
  }
  if (b.id === "export") {
    if (storageRecoveryIssue) {
      download(
        "strength-lab-storage-recovery.json",
        JSON.stringify(
          {
            recoveryVersion: 1,
            rawState: recoverySnapshot?.state ?? localStorage.getItem(KEY),
            rawDraft: recoverySnapshot?.draft ?? localStorage.getItem(DRAFT),
            rawJournal: localStorage.getItem(JOURNAL),
          },
          null,
          2,
        ),
        "application/json",
      );
      return;
    }
    // A portable snapshot freezes elapsed pacing at export time without pausing
    // the live workout. Time spent in a backup file is never workout time.
    const backupDraft = draft ? N.copy(draft) : null;
    if (backupDraft?.clock?.running) T.pause(backupDraft);
    download(
      "strength-lab-v33-backup.json",
      JSON.stringify({ ...state, workoutDraft: backupDraft }, null, 2),
      "application/json",
    );
    return;
  }
  if (b.id === "export-csv") {
    const rows = [
      [
        "date",
        "session",
        "movement",
        "weight",
        "unit",
        "sets",
        "min_reps_or_seconds",
        "quality",
        "pain",
      ],
    ];
    state.sessions.forEach((x) =>
      x.items.forEach((y) =>
        rows.push([
          x.date,
          x.title,
          y.name,
          y.weight,
          y.unit,
          y.actualSets,
          y.actualReps,
          y.quality,
          y.pain,
        ]),
      ),
    );
    download(
      "strength-lab-v33-history.csv",
      rows
        .map((row) => row.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(","))
        .join("\n"),
      "text/csv",
    );
    return;
  }
  if (b.id === "check-app-update") {
    const status = document.querySelector("#app-update-status");
    b.disabled = true;
    if (status) status.textContent = "Checking for updated app files…";
    try {
      if (!("serviceWorker" in navigator))
        throw Error(
          "This browser does not support offline app updates. Reload the page while connected.",
        );
      const registration = await navigator.serviceWorker.getRegistration("./");
      if (!registration)
        throw Error("No service worker is installed yet. Reload while online to install it.");
      await registration.update();
      // Do not delete the active offline cache here. The service worker owns cache
      // rotation on activation; deleting it before a replacement is ready can
      // strand an installed app when the network drops during reload.
      if (status)
        status.textContent =
          "Update check complete. Reloading app files; saved training is untouched.";
      window.location.reload();
    } catch (error) {
      if (status) status.textContent = "Update check could not finish: " + error.message;
      b.disabled = false;
    }
    return;
  }
  if (b.id === "reset") {
    const dialog = document.querySelector("#reset-confirm-dialog");
    const acknowledgement = document.querySelector("#reset-backup-confirmed");
    const confirmButton = document.querySelector("#reset-confirm");
    if (acknowledgement) acknowledgement.checked = false;
    if (confirmButton) confirmButton.disabled = true;
    dialog?.showModal();
    return;
  }
  if (b.id === "reset-download-backup") {
    try {
      const backup = E.validateBackup({ ...state, workoutDraft: draft });
      download(
        "strength-lab-v33-backup-before-reset.json",
        JSON.stringify(backup, null, 2),
        "application/json",
      );
    } catch (error) {
      alert("Backup could not be prepared: " + error.message);
    }
    return;
  }
  if (b.id === "reset-cancel") {
    document.querySelector("#reset-confirm-dialog")?.close();
    return;
  }
  if (b.id === "reset-confirm") {
    if (!document.querySelector("#reset-backup-confirmed")?.checked) return;
    if (
      !confirm(
        "Final confirmation: permanently erase all Strength Lab training data on this device?",
      )
    )
      return;
    const next = fresh();
    if (!persistTraining(next, null)) return;
    state = next;
    introductionWorkoutOpen = false;
    yinRecordedDate = "";
    yinForm = {};
    draft = null;
    todayMinutes = state.defaultMinutes;
    simpleTimer = {
      prepare: 10,
      work: 20,
      rest: 10,
      sets: 8,
      index: 0,
      remaining: 10,
      running: false,
      editing: true,
    };
    try {
      localStorage.removeItem(SIMPLE_TIMER_KEY);
    } catch {
      alert(
        "Training data was cleared, but interval timer preferences could not be erased. Clear browser storage if a complete reset is required.",
      );
    }
    mobilityStartedAt = 0;
    mobilityActiveRoutine = null;
    mobilityPacing = null;
    saveMobilityCheckpoint();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    clearInterval(timerInterval);
    if (mobilityClock) clearInterval(mobilityClock);
    mobilityClock = null;
    tab = "today";
    render();
    return;
  }
});
document.addEventListener("change", (e) => {
  if (e.target?.id === "reset-backup-confirmed") {
    const confirmButton = document.querySelector("#reset-confirm");
    if (confirmButton) confirmButton.disabled = !e.target.checked;
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.familiarFoundation) {
    if (el.dataset.familiarFoundation === "snatch" && el.checked)
      for (const key of ["swing", "clean"])
        document.querySelector('[data-familiar-foundation="' + key + '"]').checked = true;
    if (["swing", "clean"].includes(el.dataset.familiarFoundation) && !el.checked)
      document.querySelector('[data-familiar-foundation="snatch"]').checked = false;
  }
  if (el.id === "finish-kind") {
    if (!checkWriter() || !draft) return;
    draft.finishChoice = el.value;
    saveDraft();
    return;
  }
  if (
    el.id === "import" ||
    el.dataset.set ||
    el.dataset.quality !== undefined ||
    el.dataset.pain !== undefined
  ) {
    if (!checkWriter()) return;
  }
  if (historyEdit && ["history-date", "history-notes", "history-outcome"].includes(el.id)) {
    if (!checkWriter()) return;
    historyEdit.edit[
      el.id === "history-date" ? "date" : el.id === "history-outcome" ? "outcome" : "notes"
    ] = el.value;
    return;
  }
  if (el.dataset.hset) {
    if (!checkWriter() || !historyEdit) return;
    const [i, j, key] = el.dataset.hset.split(":");
    if (key === "skipped" && el.checked) historyEdit.edit.items[+i].sets[+j].done = false;
    historyEdit.edit.items[+i].sets[+j][key] = [
      "done",
      "skipped",
      "bothSides",
      "continuous",
      "timingValid",
    ].includes(key)
      ? el.checked
      : ["legPosition", "stepPattern"].includes(key)
        ? el.value
        : Number(el.value);
    return;
  }
  if (el.dataset.hquality !== undefined) {
    if (checkWriter() && historyEdit)
      historyEdit.edit.items[+el.dataset.hquality].quality = el.value;
    return;
  }
  if (el.dataset.hpain !== undefined) {
    if (checkWriter() && historyEdit) historyEdit.edit.items[+el.dataset.hpain].pain = el.checked;
    return;
  }
  if (el.dataset.hnote !== undefined) {
    if (checkWriter() && historyEdit) historyEdit.edit.items[+el.dataset.hnote].note = el.value;
    return;
  }
  if (el.dataset.itemNote !== undefined) {
    editDraft(+el.dataset.itemNote, "note", el.value);
    return;
  }
  if (el.dataset.set) {
    const [i, j, key] = el.dataset.set.split(":");
    changed(
      +i,
      +j,
      key,
      ["done", "skipped", "bothSides", "timingValid", "continuous"].includes(key)
        ? el.checked
        : el.value,
    );
    return;
  }
  if (el.dataset.quality !== undefined) {
    editDraft(+el.dataset.quality, "quality", el.value);
    return;
  }
  if (el.dataset.pain !== undefined) {
    editDraft(+el.dataset.pain, "pain", el.checked);
    return;
  }
  if (el.id === "import") {
    const f = el.files?.[0];
    if (!f) return;
    if (f.size > (E.MAX_BACKUP_BYTES || 33554432)) {
      alert("Cannot restore backup: Backup exceeds 32 MB");
      el.value = "";
      return;
    }
    f.text()
      .then((t) => {
        const x = E.validateBackup(window.TrainingJournal.unpackState(JSON.parse(t)));
        if (confirm("Replace training data and the active workout with this backup?")) {
          const { workoutDraft, ...nextState } = x;
          const restoredDraft = workoutDraft ? N.copy(workoutDraft) : null;
          // Older backups can contain a live deadline from another session or
          // device. Keep their captured remainder; require explicit playback.
          if (restoredDraft?.clock) {
            restoredDraft.clock.running = false;
            delete restoredDraft.clock.endAt;
          }
          if (!persistTraining(nextState, restoredDraft)) return;
          state = nextState;
          draft = restoredDraft;
          stopRuntimeSessionsAfterRestore();
          tab = draft ? "today" : "progress";
          trainOverview = true;
          render();
        }
      })
      .catch((err) => alert("Cannot restore backup: " + err.message))
      .finally(() => {
        el.value = "";
      }); // Allow retrying the same file after cancel/failure.
    return;
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "conditioning-share") {
    const n = Number(e.target.value);
    $("#conditioning-share-value").textContent =
      "Strength & skill " + (100 - n) + "% ↔ Conditioning " + n + "%";
  }
  if (e.target.id === "source-search") {
    search = e.target.value;
    fullMatches = null;
    const el = $("#sources");
    if (el && sourceData) el.innerHTML = sourceResults();
  }
  if (e.target.id === "notes" && draft && checkWriter()) {
    draft.notes = e.target.value;
    saveDraft();
  }
});
window.addEventListener("online", () => {
  const network = $("#network");
  if (network) network.textContent = "LOCAL FIRST";
});
window.addEventListener("offline", () => {
  const network = $("#network");
  if (network) network.textContent = "OFFLINE READY";
});
let controlsDate = today();
setInterval(() => {
  const date = today();
  if (date !== controlsDate) {
    const previousDate = controlsDate;
    controlsDate = date;
    syncTrainingControls();
    if (!draft && selectedDate === previousDate) {
      selectedDate = date;
      if (weekStart === C.monday(previousDate)) weekStart = C.monday(date);
    }
    render();
  }
  updateTimer();
  if (mobilityStartedAt) updateMobilityClock();
}, 250);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    if (draft) updateTimer();
    if (mobilityStartedAt) updateMobilityClock();
  }
});
window.addEventListener("pageshow", () => {
  if (draft) updateTimer();
  if (mobilityStartedAt) updateMobilityClock();
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
window.addEventListener("storage", (event) => {
  if (![KEY, DRAFT, JOURNAL, null].includes(event.key)) return;
  if (storageWritable) {
    storageConflict = true;
    clearInterval(timerInterval);
    render();
  } else if (storageReady) {
    loadTrainingSnapshot();
    render();
  }
});
document.addEventListener(
  "toggle",
  (e) => {
    if (e.target.classList?.contains("simple-timer-disclosure"))
      simpleTimerExpanded = e.target.open;
    if (e.target.dataset?.panel) panelState.set(e.target.dataset.panel, e.target.open);
    if (e.target.id === "workout-focus") focusExpanded = e.target.open;
    if (e.target.id === "optional-timer") timerPanelOpen = e.target.open;
    if (e.target.dataset?.editor) {
      if (e.target.open) openEditors.add(e.target.dataset.editor);
      else openEditors.delete(e.target.dataset.editor);
    }
  },
  true,
);
$("#app").innerHTML = '<div role="status">Loading saved training…</div>';
initializeStorage();

document.addEventListener("change", (e) => {
  if (e.target?.id !== "complex-style") return;
  const ids = X.BUILDER_GROUPS[e.target.value];
  document.querySelectorAll("[data-complex-slot]").forEach((el, i) => {
    el.innerHTML =
      (i === 2 ? '<option value="">None</option>' : "") +
      ids
        .map(
          (id, j) =>
            `<option value="${id}" ${i < 2 && i === j ? "selected" : ""}>${esc(E.MOVES[id].name)}</option>`,
        )
        .join("");
  });
});

document.addEventListener("change", (e) => {
  if (!["development-load", "development-confirm"].includes(e.target?.id)) return;
  const button = $("#begin-development");
  if (button) button.disabled = !$("#development-confirm").checked || !$("#development-load").value;
});

document.addEventListener("change", (e) => {
  if (e.target.id === "club-role") {
    const warm = e.target.value === "warmup";
    $("#club-training-options").disabled = warm;
    $("#club-training-options").hidden = warm;
    $("#club-warmup-options").hidden = !warm;
    $("#club-warmup-options").disabled = !warm;
  }
  if (e.target.id === "owned-club-weights") {
    const el = $("#club-warmup-weight"),
      value = el.value,
      loads = e.target.value
        .split(",")
        .map(Number)
        .filter((w) => Number.isFinite(w) && w > 0);
    el.innerHTML =
      '<option value="0">Unloaded preparation</option>' +
      [...new Set(loads)]
        .sort((a, b) => a - b)
        .map((w) => `<option value="${w}">${w} lb</option>`)
        .join("");
    el.value = loads.includes(Number(value)) ? value : "0";
  }
});

// Diagram size is a reading preference for this view, never training state.
document.addEventListener(
  "toggle",
  (e) => {
    if (e.target.closest?.(".training-atlas"))
      requestAnimationFrame(() => window.TrainingAtlas?.layout(document));
  },
  true,
);
window.addEventListener("resize", () => {
  if (tab === "learn") window.TrainingAtlas?.layout(document);
});

for (const event of ["pointerover", "focusin"])
  document.addEventListener(event, (e) => {
    const key = e.target.closest?.("[data-atlas-node]")?.dataset.atlasNode;
    if (key) window.TrainingAtlas.highlight(document, key);
  });
for (const event of ["pointerout", "focusout"])
  document.addEventListener(event, (e) => {
    if (e.target.closest?.("[data-atlas-node]")) window.TrainingAtlas.highlight(document, null);
  });

document.addEventListener("change", (e) => {
  if (e.target.id === "pause-kind") {
    $("#pause-days-field").hidden = e.target.value !== "duration";
    $("#pause-date-field").hidden = e.target.value !== "date";
  }
});

// Availability is saved with setup; changing the form never rewrites history.
document.addEventListener("change", (e) => {
  if (!["schedule-mode", "training-days"].includes(e.target?.id)) return;
  const mode = $("#schedule-mode").value,
    frequency = $("#training-days");
  if (mode === "twoOnOneOff") frequency.value = "5";
  frequency.disabled = mode === "twoOnOneOff";
  $("#training-weekdays").hidden = mode !== "weekdays";
  $("#rotation-start-field").hidden = mode !== "twoOnOneOff";
  if (
    mode === "weekdays" &&
    (e.target.id === "training-days" ||
      document.querySelectorAll("[data-training-weekday]:checked").length !==
        Number(frequency.value))
  ) {
    const days = E.defaultTrainingWeekdays(Number(frequency.value));
    document
      .querySelectorAll("[data-training-weekday]")
      .forEach((x) => (x.checked = days.includes(Number(x.dataset.trainingWeekday))));
  }
});
