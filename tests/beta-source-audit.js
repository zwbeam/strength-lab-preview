"use strict";
const assert = require("node:assert/strict"),
  E = require("../engine"),
  Q = require("../coach"),
  N = require("../notebook"),
  { actual } = require("./focused-coach");
function endpoint() {
  const s = {
    version: 33,
    sessions: [],
    weights: { snatch: 16 },
    nextWeights: {},
    equipment: { kb: [12, 16, 18, 20], pairs: [], club: [] },
    skills: Object.fromEntries(Object.keys(E.SKILLS).map((k) => [k, true])),
    defaultMinutes: 60,
    trainingPreferences: { useKb: true, useClub: false, daysPerWeek: 3, experience: "experienced" },
  };
  let now = "2026-01-01";
  for (let n = 0; !E.advancementReview(s, "snatch", { now }).eligible; n++) {
    assert.ok(n < 60);
    const p = { items: [E.prescription(s, "snatch", { now })] };
    s.sessions.push({
      id: "volume-" + n,
      title: "Actual snatch volume",
      date: now,
      items: N.records(p, actual(p)),
    });
    now = new Date(Date.parse(now + "T12:00:00Z") + 3 * 86400000).toISOString().slice(0, 10);
  }
  return { s, now };
}
const { s, now } = endpoint(),
  before = JSON.stringify(s),
  p = Q.plan(s, { now });
assert.ok(
  p.coach.actions.some((a) => a.id === "snatch" && a.type === "load" && a.weight === 18),
  "An earned available increment should precede automatic density",
);
assert.ok(!p.coach.actions.some((a) => a.type === "density"));
assert.equal(JSON.stringify(s), before);
const next = Q.prepare(s, p, { now });
assert.equal(E.stateFor(next, "snatch", { now }).weight, 18);
assert.equal(E.stateFor(next, "snatch", { now }).stage, 0);
assert.equal(E.stateFor(next, "snatch", { now }).stagePhase, "volume");
assert.deepEqual(next.sessions, s.sessions);
for (const kb of [[16], [16, 24]]) {
  const limited = { ...s, equipment: { ...s.equipment, kb } },
    plan = Q.plan(limited, { now });
  assert.ok(plan.coach.actions.some((a) => a.type === "density"));
  assert.equal(plan.items.find((x) => x.id === "snatch").sourceParameters, 410);
  assert.ok(!plan.coach.actions.some((a) => a.type === "load"));
}
const chosen = E.chooseCycle(s, "snatch", "density", { now }),
  densityPlan = Q.plan(chosen, { now });
assert.equal(
  densityPlan.items.find((x) => x.id === "snatch").mode,
  "density",
  "An existing explicitly selected density cycle is honored",
);
assert.ok(!densityPlan.coach.actions.some((a) => a.type === "load"));
// A written density prescription from the previous beta remains valid. Updating
// the automatic preference must not rewrite or reject that unfinished workout.
const writtenDensity = structuredClone(densityPlan);
writtenDensity.coach.actions = [{ id: "snatch", type: "density" }];
const resumed = Q.prepare(s, writtenDensity, { now });
assert.equal(E.stateFor(resumed, "snatch", { now }).stagePhase, "density");
assert.equal(E.stateFor(resumed, "snatch", { now }).weight, 16);
assert.deepEqual(resumed.sessions, s.sessions);
for (const options of [{ now, readiness: "low" }, { now, minutes: 30 }, { now: "2027-01-01" }])
  assert.ok(
    !Q.plan(s, options).coach.actions.some((a) => a.id === "snatch"),
    "No advancement from recovery, absence or short supporting work",
  );
for (const property of ["quality", "pain"]) {
  const changed = structuredClone(s);
  changed.sessions.at(-1).items[0][property] = property === "quality" ? "hard" : true;
  assert.ok(
    !Q.plan(changed, { now }).coach.actions.some((a) => a.id === "snatch"),
    "Changed endpoint evidence cannot earn a load/density action",
  );
}
assert.deepEqual(E.policyFor("snatch", s).density, [
  { sets: 16, reps: 6 },
  { sets: 14, reps: 7 },
  { sets: 12, reps: 8 },
  { sets: 11, reps: 9 },
  { sets: 10, reps: 10 },
]);
for (const minutes of [30, 45, 60]) {
  const plan = Q.plan(s, { now, minutes });
  assert.ok(plan.total <= minutes);
  assert.equal(plan.budget.warmup, 8);
  assert.equal(plan.budget.cooldown, 10);
}
E.validateBackup(JSON.parse(JSON.stringify(next)));
console.log(
  "PASS source-audited snatch endpoint choices: earned smallest owned load, density fallback, explicit-cycle continuity, exact density math, protected budgets, no mutation and recovery/modified-work exclusions",
);
const crypto = require("node:crypto");
for (const row of require("../research/beta-source-audit-2026-12-07.json").sources) {
  const source = require(
    "../sources-" + String(Math.floor(row.id / 30)).padStart(2, "0") + ".json",
  ).find((x) => x.id === row.id);
  assert.notEqual(row.id, 441);
  assert.equal(crypto.createHash("sha256").update(source.text).digest("hex"), row.sha256);
  assert.ok(source.text.includes(row.quote));
  assert.equal(source.url, row.url);
}
console.log(
  "PASS exact transcript anchors and complete-text hashes for the bounded beta programming audit",
);
