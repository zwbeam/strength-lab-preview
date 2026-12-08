"use strict";
const assert = require("node:assert/strict"),
  I = require("../introduction"),
  E = require("../engine"),
  Q = require("../coach"),
  C = Q.calendar(require("../rolling-calendar")),
  { fresh } = require("./focused-coach");
let s = I.start(fresh(), "2026-06-01");
const initial = JSON.stringify(s.sessions),
  prefs = JSON.stringify(s.trainingPreferences);
assert.deepEqual(
  C.project(s, "2026-06-01", "2026-06-14").map((x) => x.date),
  ["2026-06-01", "2026-06-03", "2026-06-05", "2026-06-08", "2026-06-10", "2026-06-12"],
);
assert.equal(
  Q.plan(s, { now: "2026-06-01" }).items.length,
  0,
  "Normal programming stays gated during the introduction",
);
for (let n = 0; n < 6; n++) {
  const now = I.due(s);
  for (const t of I.tasks(s)) {
    const report = {
      session: n,
      date: now,
      id: t.id,
      variant: "target",
      familiar: true,
      bothSides: true,
      reps: t.id === "getup" ? 1 : 3,
      weight: t.gear === "kb" ? 12 : 5,
      technique: "controlled",
      effort: "easy",
      notes: "",
    };
    assert.throws(
      () => I.trial(s, { ...report, weight: 99 }, E.availableWorkingLoads(s, t.id)),
      /owned/,
    );
    s = I.trial(s, report, E.availableWorkingLoads(s, t.id));
  }
  assert.throws(() => I.finishVisit(s, now, "recovered", false, true));
  s = I.finishVisit(s, now, "recovered", true, true);
  E.validateBackup(s);
}
assert.equal(I.recommendations(s).find((x) => x.id === "swing").weight, 12);
assert.equal(I.recommendations(s).length, 11);
assert.throws(() => I.complete(s, "2026-06-01"));
s = I.complete(s, "2026-06-12");
assert.equal(JSON.stringify(s.sessions), initial);
assert.equal(JSON.stringify(s.trainingPreferences), prefs);
assert.deepEqual(E.validateBackup(JSON.parse(JSON.stringify(s))).introduction, s.introduction);
const restarted = I.start(s, "2026-07-01");
assert.equal(restarted.introductionArchive.length, 1);
E.validateBackup(restarted);
let p = I.start(fresh(), "2026-06-01"),
  pain = {
    session: 0,
    date: "2026-06-01",
    id: "swing",
    variant: "target",
    familiar: true,
    bothSides: true,
    reps: 0,
    weight: 12,
    technique: "pain",
    effort: "tooHard",
    notes: "stopped",
  };
p = I.trial(p, pain, [12]);
assert.ok(E.stateFor(p, "swing").hold);
p = I.skip(p, "2026-06-01");
assert.ok(E.stateFor(p, "swing").hold, "Skipping cannot clear an introduction pain hold");
p = I.start(p, "2026-06-02");
assert.ok(E.stateFor(p, "swing").hold, "Restarting cannot discard pain evidence");
p = E.resolvePain(p, "swing");
assert.equal(E.stateFor(p, "swing").hold, "");
assert.equal(E.stateFor(p, "swing").reviewRecovery, true);
E.validateBackup(p);
let b = I.start(fresh(), "2026-06-01");
for (const t of I.tasks(b))
  b = I.trial(
    b,
    {
      ...pain,
      id: t.id,
      weight: 0,
      variant: "preparation",
      familiar: false,
      technique: "uncertain",
      effort: "easy",
    },
    [],
  );
b = I.finishVisit(b, "2026-06-01", "fatigued", true, true);
assert.equal(I.due(b), "2026-06-05");
assert.ok(I.recommendations(b).every((x) => x.weight === 0));
for (const mutate of [
  (x) => (x.status = "done"),
  (x) => (x.visits = [{ session: 5, date: "bad" }]),
  (x) => (x.trials[0].weight = 1000),
]) {
  const bad = structuredClone(b);
  mutate(bad.introduction);
  assert.throws(() => E.validateBackup(bad));
}
console.log(
  "PASS six-session/three-day schedule, feedback-based provisional loads, pure/backup-safe reports, gated normal programming, no earned progress, extra recovery, owned loads and persistent reviewed pain holds",
);
// Feedback can reduce a trial, never silently raise a load or credit one side.
let checks = I.start(fresh(), "2026-06-01");
const base = { ...pain, technique: "controlled", effort: "tooHard", reps: 3 };
checks = I.trial(checks, base, [10, 12, 14]);
assert.throws(
  () => I.trial(checks, { ...base, weight: 14, effort: "easy" }, [10, 12, 14]),
  /Stop loaded/,
);
checks = I.trial(checks, { ...base, weight: 10, effort: "easy" }, [10, 12, 14]);
assert.equal(I.recommendations(checks)[0].weight, 10);
const oneSided = I.trial(
  I.start(fresh(), "2026-06-01"),
  { ...base, effort: "easy", bothSides: false },
  [12],
);
assert.equal(I.recommendations(oneSided)[0].weight, 0);
const originalIntervals = { prepare: 5, work: 40, rest: 20, sets: 6 };
const custom = I.start({ ...fresh(), intervalPreferences: originalIntervals }, "2026-06-01");
assert.deepEqual(
  I.skip(
    { ...custom, intervalPreferences: { prepare: 0, work: 480, rest: 0, sets: 1 } },
    "2026-06-01",
  ).intervalPreferences,
  originalIntervals,
);
assert.deepEqual(I.start(custom, "2026-06-02").introduction.priorIntervals, originalIntervals);
const forged = structuredClone(s);
forged.introduction.trials[0].date = "2027-01-01";
assert.throws(() => E.validateBackup(forged));
console.log(
  "PASS too-hard reduction, bilateral requirement, original timer preferences and future report rejection",
);
const absent = { ...fresh(), sessions: [{ date: "2026-01-01", items: [{ actualSets: 1 }] }] };
assert.equal(I.shouldRecommend(absent, "2026-06-12"), true);
assert.equal(I.shouldRecommend({ ...absent, introduction: s.introduction }, "2026-06-12"), false);
assert.equal(I.shouldRecommend({ ...absent, introduction: s.introduction }, "2026-07-24"), true);
assert.equal(
  I.shouldRecommend({ ...absent, introduction: restarted.introduction }, "2026-07-24"),
  false,
);
console.log("PASS absence recommendation and completed-introduction repeat suppression");
assert.ok(
  I.recommendations(s, "2026-08-01").every((r) => r.weight === 0),
  "Old introductory trials are not current starting-load evidence",
);
console.log("PASS stale introduction reports remain practice/load-review only");
assert.equal(
  I.shouldRecommend({ ...fresh(), introduction: s.introduction }, "2026-07-24"),
  true,
  "A completed introduction alone can become stale after a long absence",
);
