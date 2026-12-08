"use strict";
const assert = require("node:assert/strict"),
  H = require("./fixtures/focused-browser.cjs"),
  P = require("../training-settings"),
  { fresh } = require("./focused-coach");
(async () => {
  const b = await H.browser();
  try {
    for (const width of [320, 390]) {
      const s = P.schedule(fresh(), {
          daysPerWeek: 4,
          schedule: { mode: "weekdays", weekdays: [1, 2, 4, 5] },
        }),
        c = await H.context(b, width, s),
        p = await H.page(c),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      assert.equal(await p.locator("#pause-training").count(), 0);
      assert.equal(
        await p.locator("#activity-form > summary").innerText(),
        "Record alternative activity",
      );
      assert.equal(await p.locator("#activity-form").evaluate((x) => x.open), false);
      const before = await p.evaluate(() =>
        JSON.stringify({
          sessions: state.sessions,
          weights: state.weights,
          preferences: state.trainingPreferences,
        }),
      );
      await p.locator('[data-tab="settings"]').tap();
      assert.equal(await p.locator(".settings-hub > .hub-tile").count(), 4);
      assert.ok(
        await p
          .locator(".settings-hub > .hub-tile")
          .evaluateAll((xs) => xs.every((x) => x.getBoundingClientRect().height <= 44)),
      );
      assert.ok(
        await p
          .locator(".settings-hub > .hub-tile > summary")
          .evaluateAll((xs) => xs.every((x) => x.getBoundingClientRect().height <= 44)),
      );
      assert.equal(await p.locator("#pause-training").count(), 1);
      if (width === 390) {
        await p.locator(".settings-hub > .hub-tile").first().scrollIntoViewIfNeeded();
        await p.screenshot({ path: "/tmp/strength-compact-settings.png" });
      }
      await p.locator('[data-tab="today"]').tap();
      await p.evaluate(() => {
        selectedDate = "2026-06-12";
        render();
      });
      await p.locator("#activity-form > summary").tap();
      assert.equal(await p.locator("#activity-date").inputValue(), "2026-06-04");
      for (const type of [
        "hiking",
        "road",
        "gravel",
        "mountain",
        "swimming",
        "skiing",
        "kayaking",
        "jogging",
        "walking",
        "other",
      ])
        assert.equal(await p.locator('#activity-type option[value="' + type + '"]').count(), 1);
      await p.locator("#activity-type").selectOption("swimming");
      await p.locator("#activity-duration").fill("60");
      await p.locator("#activity-effort").selectOption("hard");
      await p.locator("#activity-recovery").selectOption("rest");
      await H.open(p, "#activity-notes");
      await p.locator("#activity-notes").fill("Pool laps");
      if (width === 390) await p.screenshot({ path: "/tmp/strength-alternative-activity.png" });
      await p.locator("#save-activity").tap();
      assert.equal(await p.evaluate(() => state.activities.length), 1);
      assert.equal(await p.evaluate(() => state.activities[0].restNextDay), true);
      assert.equal(await p.evaluate(() => Q.plan(state, { now: "2026-06-05" }).restDay), true);
      assert.equal(
        await p.evaluate(() => C.project(state, today(), "2026-06-14")[0].date),
        "2026-06-08",
      );
      assert.equal(
        await p.evaluate(() =>
          JSON.stringify({
            sessions: state.sessions,
            weights: state.weights,
            preferences: state.trainingPreferences,
          }),
        ),
        before,
      );
      assert.match(await p.locator("#app").innerText(), /Activity saved/);
      await p.locator('[data-tab="progress"]').tap();
      await H.open(p, "[data-edit-activity]");
      await p.locator("[data-edit-activity]").tap();
      assert.equal(await p.locator("#activity-form").count(), 1);
      assert.equal(await p.locator("#activity-recovery").inputValue(), "rest");
      await p.locator("#activity-recovery").selectOption("schedule");
      await p.locator("#save-activity").tap();
      assert.equal(await p.evaluate(() => Q.plan(state, { now: "2026-06-05" }).restDay), false);
      assert.equal(await p.evaluate(() => state.activities[0].versions.length), 1);
      await H.open(p, "[data-edit-activity]");
      await p.locator("[data-edit-activity]").tap();
      await p.locator("#restore-activity").tap();
      assert.equal(await p.evaluate(() => state.activities[0].restNextDay), true);
      assert.equal(
        await p.evaluate(() => C.project(state, "2026-06-08", "2026-06-14")[0].date),
        "2026-06-08",
      );
      await p.evaluate(() => E.validateBackup(JSON.parse(JSON.stringify(state))));
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.reload();
      await p.waitForFunction(() => storageReady && navigator.serviceWorker.controller);
      await c.setOffline(true);
      await p.reload();
      await p.waitForFunction(() => storageReady);
      assert.equal(await p.evaluate(() => state.activities[0].type), "swimming");
      assert.equal(await p.evaluate(() => state.activities[0].restNextDay), true);
      assert.equal(
        await p.evaluate(() =>
          JSON.stringify({
            sessions: state.sessions,
            weights: state.weights,
            preferences: state.trainingPreferences,
          }),
        ),
        before,
      );
      assert.deepEqual(errors, []);
      await c.close();
      console.log(
        "PASS " +
          width +
          "px compact Settings/pause placement, bottom Train activity form, new types, one-day recovery, reversible edits, unchanged strength data and offline backup-compatible activity",
      );
    }
    // Sunday is already a rest day: an additional hike must not displace Monday.
    const off = await H.context(
      b,
      390,
      P.schedule(fresh(), {
        daysPerWeek: 4,
        schedule: { mode: "weekdays", weekdays: [1, 2, 4, 5] },
      }),
    );
    const op = await off.newPage();
    await op.clock.setFixedTime(new Date("2026-06-07T12:00:00Z"));
    await op.goto(H.URL);
    await op.waitForFunction(() => storageReady && storageWritable);
    await op.locator("#activity-form > summary").tap();
    assert.equal(await op.locator("#activity-replaces").isChecked(), false);
    await op.locator("#activity-type").selectOption("hiking");
    await op.locator("#save-activity").tap();
    assert.equal(await op.evaluate(() => state.activities[0].replacesStrength), false);
    assert.equal(
      await op.evaluate(() => C.project(state, today(), "2026-06-14")[0].date),
      "2026-06-08",
    );
    await off.close();
    console.log(
      "PASS off-day activity defaults to additional work and keeps the next regular opportunity",
    );
    const unknown = { ...fresh(), weights: {}, nextWeights: {} },
      c = await H.context(b, 390, unknown),
      p = await H.page(c);
    assert.match(
      await p.locator("#focused-starting-loads").innerText(),
      /foundational movements still need a starting weight/,
    );
    assert.ok((await p.locator("#coach-start-move option").count()) < 20);
    let n = 0;
    while (await p.locator("#coach-save-start").count()) {
      assert.ok(n++ < 15);
      await H.open(p, "#coach-save-start");
      await p.locator("#coach-save-start").tap();
    }
    assert.equal(await p.evaluate(() => state.sessions.length), 0);
    assert.equal(await p.locator("#focused-starting-loads").count(), 0);
    await c.close();
    console.log(
      "PASS starting-load prompt is temporary, limited to missing enabled foundations and creates no training credit",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
