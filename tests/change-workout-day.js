"use strict";
const assert = require("node:assert/strict"),
  E = require("../engine"),
  Q = require("../coach"),
  P = require("../training-settings"),
  C = Q.calendar(require("../rolling-calendar")),
  N = require("../notebook"),
  { fresh, actual } = require("./focused-coach");
let s = P.schedule(fresh(), {
  daysPerWeek: 4,
  schedule: { mode: "weekdays", weekdays: [1, 2, 4, 5] },
});
const mon = Q.plan(s, { now: "2026-06-01" });
s = Q.prepare(s, mon, { now: "2026-06-01" });
s.sessions.push({
  id: "monday",
  date: "2026-06-01",
  title: mon.day.name,
  items: N.records(mon, actual(mon)),
});
const now = "2026-06-03",
  key = C.key(s, 0, now),
  before = JSON.stringify(s);
assert.equal(C.project(s, now, "2026-06-14")[0].date, "2026-06-04");
const keep = C.reschedule(s, key, now, now),
  rest = C.reschedule(s, key, now, now, "2026-06-04");
assert.deepEqual(
  C.project(rest, now, "2026-06-14").map((x) => x.date),
  ["2026-06-03", "2026-06-05", "2026-06-08", "2026-06-09", "2026-06-11", "2026-06-12"],
);
assert.ok(C.project(keep, now, "2026-06-14").some((x) => x.date === "2026-06-04"));
assert.equal(E.isTrainingDay(rest, "2026-06-04"), false);
assert.equal(C.nextScheduledDay(s, now), "2026-06-04");
assert.equal(JSON.stringify(s), before);
assert.deepEqual(rest.sessions, s.sessions);
assert.deepEqual(rest.trainingPreferences, s.trainingPreferences);
E.validateBackup(rest);
assert.deepEqual(
  C.project(E.validateBackup(JSON.parse(JSON.stringify(rest))), now, "2026-06-14"),
  C.project(rest, now, "2026-06-14"),
);
// Completing the moved workout must keep the explicitly chosen Thursday off.
let completed = Q.prepare(rest, C.project(rest, now, "2026-06-07")[0].plan, { now });
const movedPlan = C.project(rest, now, "2026-06-07")[0].plan;
completed.sessions = [
  ...completed.sessions,
  {
    id: "wednesday",
    date: now,
    title: movedPlan.day.name,
    items: N.records(movedPlan, actual(movedPlan)),
  },
];
assert.equal(C.project(completed, "2026-06-04", "2026-06-07")[0].date, "2026-06-05");
// Rest stays a date-level exception even if Wednesday itself is missed.
assert.equal(C.project(rest, "2026-06-04", "2026-06-07")[0].date, "2026-06-05");
// Revising the same pending move removes its earlier optional rest choice.
const revised = C.reschedule(rest, key, "2026-06-05", now);
assert.equal(E.isTrainingDay(revised, "2026-06-04"), true);
for (const args of [
  ["2026-06-02", now],
  ["2026-02-30", now],
  [now, now, now],
  [now, now, "bad"],
])
  assert.throws(() => C.reschedule(s, key, ...args));
for (const value of [null, [], { abc: "2026-02-30" }, { abc: 17 }])
  assert.throws(() => E.validateBackup({ ...s, calendarRestDays: value }));
console.log(
  "PASS Tuesday-to-Wednesday move with optional Thursday rest, unchanged regular weekdays/history/progression, missed moved date, reversible exception and backup validation",
);
