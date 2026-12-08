"use strict";
const assert = require("node:assert/strict"),
  H = require("./fixtures/focused-browser.cjs"),
  E = require("../engine"),
  Q = require("../coach"),
  N = require("../notebook"),
  P = require("../training-settings"),
  { fresh, actual } = require("./focused-coach");
(async () => {
  const b = await H.browser();
  try {
    for (const width of [320, 390]) {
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
      const c = await H.context(b, width, s),
        p = await c.newPage(),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.clock.setFixedTime(new Date("2026-06-03T12:00:00Z"));
      await p.goto(H.URL);
      await p.waitForFunction(() => storageReady && storageWritable);
      const original = await p.evaluate(() => JSON.stringify(state));
      assert.match(await p.locator("#selected-workout h2").innerText(), /Thu, Jun 4/);
      await p.locator("#change-workout-day").tap();
      await p.locator("#change-day-date").fill("2026-06-03");
      assert.match(await p.locator("#change-day-rest-label").innerText(), /Thu, Jun 4/);
      await p.locator('#change-day-dialog [value="rest"]').check();
      if (width === 390) await p.screenshot({ path: "/tmp/strength-change-day-dialog.png" });
      await p.locator("#change-day-dialog form button").tap();
      assert.equal(await p.evaluate(() => JSON.stringify(state)), original, "Cancel is read-only");
      await p.locator("#change-workout-day").tap();
      await p.locator("#change-day-date").fill("2026-06-03");
      await p.locator('#change-day-dialog [value="rest"]').check();
      if (width === 320) {
        await p.evaluate(() => { window.changeDayOriginalPersist = persistTraining; persistTraining = () => false; });
        await p.locator("#save-change-day").tap();
        assert.equal(await p.locator("#change-day-dialog").evaluate(x => x.open), true);
        assert.match(await p.locator("#change-day-error").innerText(), /could not be saved/);
        assert.equal(await p.evaluate(() => JSON.stringify(state)), original);
        await p.evaluate(() => { persistTraining = window.changeDayOriginalPersist; delete window.changeDayOriginalPersist; });
      }
      await p.locator("#save-change-day").tap();
      await p.waitForFunction(() => !document.querySelector("#change-day-dialog").open);
      assert.match(await p.locator("#selected-workout h2").innerText(), /Wed, Jun 3/);
      assert.equal(await p.locator("#start").isDisabled(), false);
      assert.deepEqual(
        await p.evaluate(() => C.project(state, today(), "2026-06-14").map((x) => x.date)),
        ["2026-06-03", "2026-06-05", "2026-06-08", "2026-06-09", "2026-06-11", "2026-06-12"],
      );
      assert.deepEqual(
        await p.evaluate(() => state.trainingPreferences),
        JSON.parse(original).trainingPreferences,
      );
      assert.deepEqual(await p.evaluate(() => state.sessions), JSON.parse(original).sessions);
      await p.locator('[data-tab="progress"]').tap();
      await p.locator("#log-calendar-panel > summary").tap();
      assert.equal(
        await p.locator('[data-calendar-day="2026-06-04"] .calendar-label').innerText(),
        "Rest",
      );
      assert.equal(await p.evaluate(() => E.isTrainingDay(state, "2026-06-04")), false);
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.reload();
      await p.waitForFunction(() => storageReady && navigator.serviceWorker.controller);
      await c.setOffline(true);
      await p.reload();
      await p.waitForFunction(() => storageReady);
      assert.equal(await p.evaluate(() => E.isTrainingDay(state, "2026-06-04")), false);
      assert.equal(await p.evaluate(() => state.sessions.length), 1);
      await p.locator('[data-tab="today"]').tap();
      await p.locator("#change-workout-day").tap();
      await p.locator("#change-day-date").fill("2026-06-03");
      await p.locator('#change-day-dialog [value="keep"]').check();
      await p.locator("#save-change-day").tap();
      await p.waitForFunction(() => !document.querySelector("#change-day-dialog").open);
      assert.equal(
        await p.evaluate(() => E.isTrainingDay(state, "2026-06-04")),
        true,
        "Revising to keep restores Thursday",
      );
      await p.locator("#change-workout-day").tap();
      await p.locator("#change-day-date").fill("2026-06-02");
      assert.equal(await p.locator("#save-change-day").isDisabled(), true);
      await p.locator("#change-day-dialog form button").tap();
      assert.deepEqual(errors, []);
      await c.close();
      console.log(
        "PASS " +
          width +
          "px Change day: cancel, Wednesday makeup/Thursday rest, normal following week, unchanged history/preferences, offline persistence, reversible choice and invalid past date",
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
