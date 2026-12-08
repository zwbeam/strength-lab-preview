"use strict";
// Legacy definitions and actual work remain readable, but must not make an
// excluded component eligible for a newly generated workout through a wrapper.
const assert = require("node:assert/strict");
const X = require("../complexes"),
  Q = require("../coach"),
  NB = require("../notebook");
const { fresh, actual } = require("./focused-coach");
const definition = {
  id: X.identity(["front", "cast"]),
  name: "Old club sequence",
  sequence: ["front", "cast"],
  enabled: true,
};
const s = { ...fresh(60), customComplexes: [definition] };
s.trainingPreferences.conditioningShare = 100;
const E = X.engine(s),
  N = NB.create(E);
s.skills = Object.fromEntries(Object.keys(E.SKILLS).map((k) => [k, true]));
for (const id of definition.sequence)
  for (const date of ["2026-06-01", "2026-06-02"]) {
    const p = { items: [E.prescription(s, id, { now: date })] };
    s.sessions.push({
      id: id + date,
      date,
      title: "Historical component work",
      items: N.records(p, actual(p)),
    });
  }
const before = JSON.stringify(s);
assert.ok(
  !Q.plan(s, { now: "2026-06-04", minutes: 60 }).items.some((x) => x.id === definition.id),
  "An excluded component must not re-enter automatic training inside a custom complex",
);
assert.equal(JSON.stringify(s), before);
assert.throws(
  () => X.save(fresh(), { name: "New front swing", sequence: ["front", "cast"], enabled: true }),
  /legacy|component/i,
);
assert.deepEqual(X.BUILDER_GROUPS.twoHandClub, ["cast", "circles"]);
assert.equal(
  X.identity(["front", "cast"]),
  "customComplex_twoHandClub_01",
  "Do not shift persisted component indices",
);
assert.equal(X.toggle(s, definition.id, false).customComplexes[0].enabled, false);
assert.throws(
  () => X.toggle(X.toggle(s, definition.id, false), definition.id, true),
  /legacy|component/i,
);
// An old written prescription remains loggable/restorable. Disabling future
// selection must not invalidate the original record or its independent credit.
const p = {
  items: [
    E.prescription(E.setInitialLoad(s, definition.id, 5), definition.id, { now: "2026-06-04" }),
  ],
};
assert.ok(p.items[0].sets > 0);
const written = {
  ...p,
  day: { name: "Previously written club workout" },
  budget: E.timeBudget(60),
  cap: 42,
};
const draft = {
  id: "legacy-unfinished",
  date: "2026-06-04",
  started: "2026-06-04T12:00:00Z",
  stage: "work",
  notebookVersion: 1,
  plan: written,
  items: N.newItems(written),
};
const draftBefore = JSON.stringify(draft);
E.validateDraft(draft, s);
E.validateBackup({ ...s, workoutDraft: draft });
assert.equal(JSON.stringify(draft), draftBefore, "Old unfinished prescriptions remain intact");
s.sessions.push({
  id: "legacy-actual",
  title: "Old written workout",
  date: "2026-06-04",
  items: N.records(p, actual(p)),
});
const restored = E.validateBackup(JSON.parse(JSON.stringify(s)));
assert.deepEqual(restored.sessions, s.sessions);
assert.deepEqual(restored.customComplexes, [definition]);
assert.equal(E.records(restored, definition.id).length, 1);
assert.ok(
  !Q.plan(restored, { now: "2026-06-06", minutes: 60 }).items.some((x) => x.id === definition.id),
);
console.log(
  "PASS excluded-component complex boundary, stable identity, builder filtering, old actuals/backup compatibility and immutable automatic selection",
);
