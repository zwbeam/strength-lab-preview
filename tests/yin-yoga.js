"use strict";
const assert = require("node:assert/strict"),
  Y = require("../yin-yoga"),
  E = require("../engine"),
  C = require("../rolling-calendar"),
  { fresh } = require("./focused-coach");
const now = "2026-06-10",
  o = { now },
  record = (id, date = "2026-06-09", actualSets = 2) => ({
    id: "r-" + id,
    date,
    items: [{ id, actualSets, performed: actualSets > 0 }],
  });
const s = fresh(),
  before = JSON.stringify(s);
assert.equal(Y.recommend(s, o).key, "full");
assert.equal(JSON.stringify(s), before);
for (const [id, key] of [
  ["squat", "hips"],
  ["press", "shoulders"],
  ["clubInside", "shoulders"],
]) {
  const trainee = { ...s, sessions: [record(id)] },
    frozen = JSON.stringify(trainee),
    r = Y.recommend(trainee, o);
  assert.equal(r.key, key);
  assert.match(r.reason, /completed work/);
  assert.equal(r.channel, Y.CHANNEL);
  assert.equal(r.reviewedVideos.length, 0, "No video is invented or presented as verified");
  assert.equal(JSON.stringify(trainee), frozen);
}
for (const row of [
  record("press", "2026-06-11"),
  record("press", "2026-06-03"),
  record("press", "2026-06-09", 0),
])
  assert.equal(Y.recommend({ ...s, sessions: [row] }, o).key, "full");
assert.equal(
  Y.recommend({ ...s, sessions: [record("press")] }, { ...o, area: "hips", minutes: 30 }).key,
  "hips",
);
assert.throws(() => Y.recommend(s, { ...o, minutes: 17 }));
assert.throws(() => Y.recommend(s, { ...o, area: "surgery" }));
assert.equal(
  Y.videoUrl("https://youtu.be/Abcdef123_-?t=20"),
  "https://www.youtube.com/watch?v=Abcdef123_-",
);
for (const url of [
  "javascript:alert(1)",
  "https://youtube.com.evil.test/watch?v=Abcdef123_-",
  "http://youtu.be/Abcdef123_-",
  "https://www.youtube.com/watch?v=no",
  "https://youtu.be@evil.test/Abcdef123_-",
])
  assert.throws(() => Y.videoUrl(url));
const a = Y.activity({
  id: "y1",
  date: now,
  minutes: 12,
  area: "hips",
  title: "My chosen class",
  notes: "Comfortable",
  replacesStrength: false,
});
assert.equal(a.type, "mobility");
assert.equal(a.duration, 12);
assert.equal(a.replacesStrength, false);
assert.ok(Y.isYin(a));
assert.ok(!Y.isYin({ ...a, type: "other" }));
const next = C.activity(s, a);
E.validateBackup(next);
assert.equal(JSON.stringify(next.sessions), JSON.stringify(s.sessions));
assert.equal(JSON.stringify(next.weights), JSON.stringify(s.weights));
assert.equal(JSON.stringify(next.skills), JSON.stringify(s.skills));
assert.equal(C.count(next, now), 0);
assert.deepEqual(E.validateBackup(JSON.parse(JSON.stringify(next))).activities, next.activities);
assert.deepEqual(
  C.project(next, now),
  C.project(s, now),
  "Additional easy yoga keeps the strength schedule",
);
const alternative = C.activity(s, { ...a, id: "y2", replacesStrength: true });
assert.ok(
  C.project(alternative, now)[0].date > now,
  "An explicit alternative postpones the unfinished strength opportunity",
);
for (const minutes of [0, -1, 181, 1.5, NaN])
  assert.throws(() => Y.activity({ id: "x", date: now, minutes }));
console.log(
  "PASS actual-work Yin focus, pure/future/stale/zero isolation, explicit override, no invented videos, safe links, actual minutes, preserved cycles/skills, backup and replacement/extra scheduling",
);
const painful = {
  ...s,
  sessions: [
    {
      ...record("press"),
      items: [{ id: "press", actualSets: 1, performed: true, pain: true, quality: "pain" }],
    },
  ],
};
assert.ok(Y.recommend(painful, o).held.includes("press"));
const recovered = C.activity(painful, { ...a, id: "pain-yoga", effort: "hard" });
assert.ok(E.stateFor(recovered, "press", o).hold, "Yoga cannot clear a pain hold");
assert.equal(
  E.activityRecovery(recovered.activities[0]),
  2,
  "Hard reported mobility still calls for recovery",
);
console.log("PASS yoga preserves unresolved pain holds and reported fatigue recovery");
const varied = Y.recommend({ ...s, sessions: [record("press"), record("squat")] }, o);
assert.ok(varied.searches.some((x) => x.focus === Y.AREAS.shoulders));
assert.ok(varied.searches.some((x) => x.focus === Y.AREAS.hips));
assert.ok(varied.searches.some((x) => x.focus === Y.AREAS.full));
for (const search of varied.searches) {
  const url = new URL(search.url);
  assert.equal(url.pathname, "/results");
  assert.equal(url.searchParams.get("search_query"), search.query);
  assert.match(search.query, /"Yin Yoga with Matt"/);
}
console.log(
  "PASS relevant multi-area search suggestions use actual YouTube search queries, not channel filter links",
);
