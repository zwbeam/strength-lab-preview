"use strict";
// Restoring a pacing timer must not restart the full interval or infer work.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const src = fs.readFileSync(require.resolve("../app"), "utf8"),
  start = src.indexOf("function readSimpleTimer()"),
  end = src.indexOf("\nlet simpleTimer =", start);
assert.ok(start >= 0 && end > start);
function read(value, now) {
  const raw = JSON.stringify(value),
    context = {
      localStorage: { getItem: () => raw },
      SIMPLE_TIMER_KEY: "test",
      Date: { now: () => now },
    };
  vm.createContext(context);
  vm.runInContext(src.slice(start, end), context);
  return JSON.parse(JSON.stringify(context.readSimpleTimer()));
}
const saved = {
  prepare: 10,
  work: 60,
  rest: 20,
  sets: 4,
  index: 1,
  remaining: 60,
  running: true,
  editing: false,
  endAt: 160000,
};
assert.equal(
  read(saved, 115000).remaining,
  45,
  "Reload should freeze the actual remaining time, not restart the full phase",
);
const expired = read(saved, 250000);
assert.equal(expired.remaining, 0);
assert.equal(expired.index, 1, "An elapsed interval must not invent completion of later rounds");
assert.equal(read({ ...saved, running: false, remaining: 37 }, 115000).remaining, 37);
assert.equal(read(saved, 90000).remaining, 60, "Clock rollback cannot enlarge the saved interval");
assert.equal(
  read({ ...saved, endAt: "bad" }, 115000).remaining,
  60,
  "Invalid old deadlines do not become NaN",
);
assert.equal(saved.remaining, 60);
console.log(
  "PASS interval reload remainder, elapsed/paused clocks, no skipped phases, backward clock and malformed deadline",
);
