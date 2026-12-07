"use strict";
// Genuine clean endpoint history, shared by the Node and real Settings tests.
const assert = require("node:assert/strict"),
  E = require("../../engine"),
  N = require("../../notebook"),
  { actual } = require("../focused-coach");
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
module.exports = { endpoint };
