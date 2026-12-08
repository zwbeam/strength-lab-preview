"use strict";
// Five calendar years through Q.plan (the shipped coach), not the legacy block
// scheduler. Technique confirmations below represent an explicitly simulated
// trainee learning the offered skill; they are never awarded by elapsed time.
const assert = require("node:assert/strict");
const E = require("../engine"),
  Q = require("../coach"),
  N = require("../notebook");
const { actual } = require("./focused-coach");
const cases = [
  { name: "mixed", kb: true, club: true, minutes: 45, startClub: 15 },
  { name: "singleKb", kb: true, minutes: 45 },
  { name: "singleClub", club: true, minutes: 45 },
  { name: "doubleKb", pair: true, minutes: 60 },
  { name: "doubleClub", clubPair: true, minutes: 60 },
];
for (const c of cases) {
  let s = Q.configure(
    { version: 33, sessions: [], weights: {}, nextWeights: {}, equipment: {} },
    {
      kb: [12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32],
      pairs: [12, 14, 16, 18, 20],
      club: [5, 7.5, 10, 12.5, 15, 17.5, 20],
      clubPairs: [5, 7.5, 10],
      experience: "beginner",
      daysPerWeek: 3,
      minutes: c.minutes,
      useKb: !!c.kb,
      useClub: !!c.club,
      useDoubleKb: !!c.pair,
      useDoubleClub: !!c.clubPair,
      startKb: 12,
      startClub: c.startClub || 5,
      confirmations: {},
      conditioningShare: 25,
    },
  );
  let random = 20261208,
    nextMobilityWeek = 5,
    mobilityWeek = -1;
  const introductions = [],
    modes = new Set();
  let mobility = 0,
    partials = 0,
    reduced = 0,
    raises = 0,
    checks = 0;
  for (let day = 0; day < 1826; day++) {
    const week = Math.floor(day / 7);
    if (week === nextMobilityWeek) {
      mobilityWeek = week;
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
      nextMobilityWeek += 4 + (random % 6);
    }
    if (![0, 2, 4].includes(day % 7) || (day >= 730 && day < 765) || day % 113 === 0) continue;
    const now = new Date(Date.UTC(2026, 0, 5 + day)).toISOString().slice(0, 10);
    if (week === mobilityWeek) {
      s.activities = [
        ...(s.activities || []),
        {
          id: c.name + "-mobility-" + day,
          date: now,
          type: "mobility",
          duration: 20,
          effort: "easy",
          status: "completed",
          replacesStrength: true,
        },
      ];
      mobility++;
      continue;
    }
    const minutes = week % 13 === 12 || day % 61 === 0 ? 30 : c.minutes;
    const readiness = day % 19 === 0 ? "low" : "normal";
    // Change emphasis mid-life without resetting any movement's actual history.
    s.trainingPreferences.conditioningShare = day >= 1095 && day < 1460 ? 75 : 25;
    const development = Q.development(s, { now, readiness });
    if (development) {
      s = Q.beginDevelopment(s, development.id, development.loads[0], {
        now,
        readiness,
        confirmedTechnique: true,
      });
      introductions.push(development.id);
    }
    const before = JSON.stringify(s),
      p = Q.plan(s, { now, minutes, readiness });
    assert.equal(JSON.stringify(s), before, c.name + ": preview must remain pure");
    assert.ok(p.items.length, c.name + ": unexpected empty workout " + now);
    assert.ok(p.total <= minutes, c.name + ": time budget " + now);
    assert.equal(p.budget.warmup, 8);
    assert.equal(p.budget.cooldown, 10);
    for (const rx of p.items) {
      assert.ok(!["front", "carry"].includes(rx.id));
      if (!E.MOVES[rx.id].bodyweight)
        assert.ok(E.availableWorkingLoads(s, rx.id).includes(rx.weight));
      modes.add(rx.id);
    }
    raises += p.coach.actions.filter((x) => x.type === "load" || x.type === "wave").length;
    s = Q.prepare(s, p, { now, readiness });
    const a = actual(p);
    if (day % 29 === 0) {
      a[0].sets.at(-1).done = false;
      partials++;
    }
    const items = N.records(p, a);
    for (const r of items) {
      if (["reentry", "recovery", "time-fit", "prerequisite"].includes(r.mode)) {
        assert.equal(r.completed, false);
        reduced++;
      }
      if (r.completed) assert.ok(E.progressionCredit(r));
    }
    s.sessions.push({ id: c.name + "-" + day, date: now, title: p.day.name, plan: p, items });
    if (s.sessions.length % 100 === 0) {
      const restored = E.validateBackup(JSON.parse(JSON.stringify(s)));
      assert.deepEqual(
        Q.plan(restored, { now, minutes, readiness }),
        Q.plan(s, { now, minutes, readiness }),
      );
      s = restored;
      checks++;
    }
  }
  assert.ok(
    s.sessions.length > 500 && mobility > 50 && partials > 10 && reduced > 0 && checks >= 5,
  );
  assert.ok(
    raises > 0,
    c.name + ": clean completed work must eventually permit earned load development",
  );
  const targets =
    c.name === "doubleKb"
      ? ["doubleClean", "doublePress", "doubleSquat"]
      : c.name === "doubleClub"
        ? ["doubleClubSwingClean", "doubleClubPullover", "doubleClubTechnicalSwipe"]
        : c.name === "singleClub"
          ? ["clubInside", "clubOutside", "clubShield"]
          : ["snatch", "getup"];
  for (const id of targets)
    assert.ok(
      E.records(s, id).some((x) => x.completed),
      c.name + ": no earned actual work for " + id,
    );
  E.validateBackup(s);
  console.log(
    "PASS active five-year lifecycle " +
      JSON.stringify({
        name: c.name,
        workouts: s.sessions.length,
        mobility,
        partials,
        reduced,
        raises,
        checks,
        movements: [...modes],
        introductions,
      }),
  );
}
