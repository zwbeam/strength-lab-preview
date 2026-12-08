"use strict";
const assert = require("node:assert/strict"),
  E = require("../engine"),
  Q = require("../coach"),
  C = Q.calendar(require("../rolling-calendar")),
  P = require("../training-settings"),
  { fresh } = require("./focused-coach");
const s = P.schedule(fresh(), {
    daysPerWeek: 4,
    schedule: { mode: "weekdays", weekdays: [1, 2, 4, 5] },
  }),
  before = JSON.stringify(s);
for (const type of ["swimming", "skiing", "kayaking", "jogging", "walking"]) {
  const a = {
    id: type,
    date: "2026-06-01",
    type,
    duration: 45,
    effort: "hard",
    status: "completed",
    replacesStrength: true,
    restNextDay: false,
  };
  const kept = C.activity(s, a);
  E.validateBackup(kept);
  assert.equal(Q.plan(kept, { now: "2026-06-02" }).restDay, false);
  assert.equal(C.project(kept, "2026-06-02", "2026-06-07")[0].date, "2026-06-02");
  assert.deepEqual(kept.sessions, s.sessions);
  const rested = C.activity(kept, { ...a, restNextDay: true, effort: "easy" });
  assert.equal(Q.plan(rested, { now: "2026-06-02" }).restDay, true);
  assert.equal(C.project(rested, "2026-06-02", "2026-06-07")[0].date, "2026-06-04");
  assert.equal(C.project(rested, "2026-06-08", "2026-06-14")[0].date, "2026-06-08");
  assert.deepEqual(rested.trainingPreferences, s.trainingPreferences);
  assert.deepEqual(
    E.validateBackup(JSON.parse(JSON.stringify(rested))).activities,
    JSON.parse(JSON.stringify(rested.activities)),
  );
  assert.equal(rested.activities[0].versions[0].before.restNextDay, false);
  assert.throws(() => E.validateBackup({ ...kept, activities: [{ ...a, restNextDay: "yes" }] }));
}
assert.equal(JSON.stringify(s), before);
assert.equal(
  E.activityRecovery({ type: "hiking", duration: 45, effort: "hard" }),
  2,
  "Older records retain automatic recovery",
);
assert.equal(
  E.activityRecovery({ type: "hiking", duration: 45, effort: "hard", restNextDay: false }),
  0,
);
assert.equal(
  E.activityRecovery({ type: "hiking", duration: 15, effort: "easy", restNextDay: true }),
  2,
);
console.log(
  "PASS new activity types, explicit keep/rest next day, unchanged regular schedule/strength credit, legacy automatic recovery, version history and backup validation",
);
