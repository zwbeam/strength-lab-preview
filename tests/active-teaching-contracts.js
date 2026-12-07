"use strict";
// Cross-source contracts deliberately exercise the CURRENT coach, not E.plan's
// recoverable legacy scheduler. Source dispositions are recorded in the audit.
const assert = require("node:assert/strict");
const E = require("../engine"),
  Q = require("../coach"),
  N = require("../notebook");
const { fresh, actual, save } = require("./focused-coach");
const now = "2026-06-04";
function record(s, id, date = now, change = () => {}) {
  const p = { items: [E.prescription(s, id, { now: date })] };
  assert.ok(p.items[0].sets > 0, id);
  const items = actual(p);
  change(items[0]);
  const rows = N.records(p, items);
  s.sessions.push({ id: "contract-" + s.sessions.length, title: "Actual work", date, items: rows });
  return { p, items, rows };
}

// G12/C22: a press can begin from an assisted rack without first earning a
// ballistic clean. That exception must not also unlock a snatch.
const learner = fresh();
learner.skills = {};
assert.ok(E.prescription(learner, "press", { now }).sets > 0);
assert.equal(E.records(learner, "clean").length, 0);
assert.ok(!Q.plan(learner, { now }).items.some((x) => x.id === "snatch"));

// C08/C17: forecasts and elapsed calendar time never manufacture training.
// Legacy imported block choices do not reactivate the discarded curricula.
for (const minutes of [30, 45, 60]) {
  const s = fresh(minutes);
  s.programBlock = "bodyweightPull";
  s.programComposition = { enabled: true, blocks: ["bodyweightPull", "insideIntro"] };
  const before = JSON.stringify(s);
  const p = Q.plan(s, { now, minutes });
  assert.ok(p.items.length);
  assert.ok(p.items.every((x) => Q.active(x.id) && !E.MOVES[x.id].bodyweight));
  assert.equal(p.budget.warmup, 8);
  assert.equal(p.budget.cooldown, 10);
  assert.ok(p.total <= minutes);
  Q.plan(s, { now: "2031-06-04", minutes });
  assert.equal(JSON.stringify(s), before);
}

// C13: continuous club sets have no invented inter-set rest, but retain
// the source's two-minute transition to a DIFFERENT movement.
const clubs = fresh(60);
clubs.skills = Object.fromEntries(Object.keys(E.SKILLS).map((k) => [k, true]));
clubs.weights.clubInside = 5;
const crx = E.prescription(clubs, "clubInside", { now });
assert.equal(crx.continuous, true);
assert.equal(crx.betweenExercises, 120);
const cp = { items: [crx, E.prescription(clubs, "squat", { now })] };
const ca = actual(cp);
ca[0].sets[0].done = false;
assert.equal(E.nextRest(cp, ca, 0), null);
ca[0].sets[0].done = true;
ca[1].sets[0].done = false;
assert.equal(E.nextRest(cp, ca, 0).seconds, 120);
ca[1].sets[0].done = true;
assert.equal(E.nextRest(cp, ca, 0), null, "No transition after the final work");
for (const change of [
  (x) => {
    x.sets[0].continuous = false;
  },
  (x) => {
    x.sets[0].leftReps = 0;
  },
  (x) => {
    x.pain = true;
  },
]) {
  const a = actual({ items: [crx] });
  change(a[0]);
  assert.equal(N.records({ items: [crx] }, a)[0].completed, false);
}

// C19: absence preserves the record and owned weight, but requires reduced
// return work. Completing that return must NOT advance the original cycle.
const returning = fresh();
record(returning, "swing", "2026-01-01");
const history = JSON.stringify(returning.sessions);
const rp = Q.plan(returning, { now });
assert.ok(!rp.coach.actions.some((x) => x.type === "load"));
assert.equal(JSON.stringify(returning.sessions), history);
const rx = E.prescription(returning, "swing", { now });
assert.equal(rx.mode, "reentry");
assert.equal(N.records({ items: [rx] }, actual({ items: [rx] }))[0].completed, false);

// C23/G11: familiar component work may support an initial complex; complex
// work itself never manufactures component exposures or heavier load credit.
const s = fresh(60);
s.skills = Object.fromEntries(Object.keys(E.SKILLS).map((k) => [k, true]));
for (const id of ["clean", "press"]) {
  s.weights[id] = 16;
  s.nextWeights[id] = 16;
  for (const date of ["2026-05-28", "2026-06-01"]) record(s, id, date);
}
s.trainingPreferences.conditioningShare = 0;
save(s, "2026-06-03");
const initial = Q.plan(s, { now });
const selected = initial.items.find((x) => x.id === "complexCleanPress");
assert.ok(selected && selected.weight <= 16);
const components = JSON.stringify([E.records(s, "clean"), E.records(s, "press")]);
const ready = Q.prepare(s, initial, { now });
record(ready, "complexCleanPress");
assert.equal(JSON.stringify([E.records(ready, "clean"), E.records(ready, "press")]), components);
assert.equal(E.records(ready, "complexCleanPress").length, 1);
E.validateBackup(ready);
console.log(
  "PASS active-coach source contracts: bounded pure forecasts, protected preparation, continuous bilateral clubs/rest, conservative return and independent complex histories",
);
