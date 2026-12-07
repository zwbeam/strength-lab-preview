"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const H = require("./fixtures/focused-browser.cjs");
const { fresh } = require("./focused-coach");
async function importBackup(p, data) {
  await p.locator('[data-tab="settings"]').tap();
  await H.open(p, "#import");
  await p
    .locator("#import")
    .setInputFiles({
      name: "synthetic-backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
}
(async () => {
  const b = await H.browser();
  try {
    for (const width of [320, 390]) {
      const c = await H.context(b, width, fresh(45)),
        p = await H.page(c),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      let acceptRestore = true;
      const alerts = [];
      p.on("dialog", async (d) =>
        d.type() === "confirm"
          ? acceptRestore
            ? d.accept()
            : d.dismiss()
          : (alerts.push(d.message()), d.dismiss()),
      );
      await p.waitForFunction(() => storageWritable);
      await H.open(p, "#start-mobility");
      await p.locator("#start-mobility").tap();
      await p.waitForFunction(() => mobilityStartedAt > 0);
      const replacement = fresh(30),
        originalMobility = await p.evaluate(() => mobilityStartedAt);
      acceptRestore = false;
      await importBackup(p, replacement);
      await p.waitForFunction(() => !document.querySelector("#import").value);
      assert.equal(await p.evaluate(() => state.defaultMinutes), 45);
      assert.equal(await p.evaluate(() => mobilityStartedAt), originalMobility);
      acceptRestore = true;
      await p.evaluate(() => {
        window.originalSet = Storage.prototype.setItem;
        window.failRestore = true;
        Storage.prototype.setItem = function (k, v) {
          if (k === KEY && window.failRestore) {
            window.failRestore = false;
            throw new DOMException("Injected quota", "QuotaExceededError");
          }
          return window.originalSet.call(this, k, v);
        };
      });
      await importBackup(p, replacement);
      await p.waitForFunction(() => !document.querySelector("#import").value);
      assert.ok(alerts.some((x) => /Previous saved data was preserved/.test(x)));
      assert.equal(await p.evaluate(() => state.defaultMinutes), 45);
      assert.equal(await p.evaluate(() => mobilityStartedAt), originalMobility);
      assert.ok(await p.evaluate(() => sessionStorage.getItem(MOBILITY_SESSION)));
      await p.evaluate(() => { Storage.prototype.setItem = window.originalSet; historyDateFrom="2000-01-01"; historyDateTo="2000-01-02"; historyRangePreset="custom"; historyEdit={id:"stale-editor"}; });
      await importBackup(p, replacement);
      await p.waitForFunction(() => state.defaultMinutes === 30);
      assert.equal(
        await p.evaluate(() => mobilityStartedAt),
        0,
        "Restoring must stop the previous mobility session",
      );
      assert.equal(await p.evaluate(() => mobilityPacing), null);
      assert.deepEqual(await p.evaluate(() => [historyDateFrom,historyDateTo,historyRangePreset,historyEdit]),["","","all",null]);
      assert.equal(await p.evaluate(() => sessionStorage.getItem(MOBILITY_SESSION)), null);
      assert.equal(await p.evaluate(() => state.sessions.length), 0);
      await p.locator('[data-tab="today"]').tap();
      assert.equal(await p.locator("#today-minutes").inputValue(), "30");
      await p.reload();
      await p.waitForFunction(() => storageReady && storageWritable);
      assert.equal(await p.evaluate(() => mobilityStartedAt), 0);
      assert.deepEqual(errors, []);
      await c.close();
      console.log(
        "PASS " +
          width +
          "px restoring stops prior mobility/checkpoint without logging it; restored controls and reload agree",
      );
    }
    const s = fresh(45);
    s.weights = { squat: 14 };
    s.nextWeights = {};
    s.equipment = { kb: [12, 14, 16], pairs: [], club: [], clubPairs: [] };
    s.trainingPreferences.useClub = false;
    s.trainingPreferences.useDoubleKb = false;
    const c = await H.context(b, 390, s),
      p = await H.page(c),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", async (d) =>
      d.type() === "confirm" ? d.accept() : (errors.push(d.message()), d.dismiss()),
    );
    await p.waitForFunction(() => storageWritable);
    await p.locator("#start").tap();
    await p.waitForFunction(() => !!draft);
    await H.open(p, '[data-set="0:0:weight"]');
    await p.locator('[data-set="0:0:weight"]').fill("12");
    await p.locator('[data-set="0:0:weight"]').press("Tab");
    await H.open(p, '[data-set="0:0:done"]');
    await p.locator('[data-set="0:0:done"]').check();
    const actuals = await p.evaluate(() => JSON.stringify(draft.items)),
      prescription = await p.evaluate(() => JSON.stringify(draft.plan));
    await p.evaluate(() => {
      T.custom(draft, 120, "Rest", Date.now(), true);
      saveDraft();
    });
    await p.clock.setFixedTime(new Date("2026-06-04T12:00:15Z"));
    await p.locator('[data-tab="settings"]').tap();
    await H.open(p, "#export");
    const downloaded = p.waitForEvent("download");
    await p.locator("#export").tap();
    const file = await downloaded,
      backup = JSON.parse(await fs.readFile(await file.path(), "utf8"));
    assert.equal(
      backup.workoutDraft.clock.running,
      false,
      "A portable backup must not contain a running workout clock",
    );
    assert.equal(backup.workoutDraft.clock.remaining, 105);
    assert.equal(
      await p.evaluate(() => draft.clock.running),
      true,
      "Export does not interrupt the current workout timer",
    );
    assert.equal(JSON.stringify(backup.workoutDraft.items), actuals);
    // Older backups may contain an expired running deadline. Import preserves the
    // captured remainder, rather than treating time in storage as training time.
    backup.defaultMinutes = 30;
    backup.workoutDraft.clock.running = true;
    backup.workoutDraft.clock.endAt = 1;
    await p.locator('[data-tab="today"]').tap();
    if (await p.locator('#resume-workout').count()) await p.locator('#resume-workout').tap();
    await H.open(p, '[data-simple-timer-action="start"]');
    await p.locator('[data-simple-timer-action="start"]').tap();
    assert.equal(await p.evaluate(() => simpleTimer.running), true);
    await importBackup(p, backup);
    await p.waitForFunction(() => state.defaultMinutes === 30);
    assert.equal(await p.evaluate(() => draft.clock.running), false);
    assert.equal(await p.evaluate(() => simpleTimer.running), false);
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem(SIMPLE_TIMER_KEY)).running), false);
    assert.equal(await p.evaluate(() => draft.clock.remaining), 105);
    assert.equal(await p.evaluate(() => JSON.stringify(draft.items)), actuals);
    assert.equal(await p.evaluate(() => JSON.stringify(draft.plan)), prescription);
    assert.equal(await p.evaluate(() => state.sessions.length), 0);
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await p.waitForFunction(
      () => storageReady && storageWritable && navigator.serviceWorker.controller,
    );
    await c.setOffline(true);
    await p.reload();
    await p.waitForFunction(() => storageReady && storageWritable);
    assert.equal(await p.evaluate(() => JSON.stringify(draft.items)), actuals);
    assert.equal(await p.evaluate(() => draft.clock.running), false);
    assert.equal(await p.evaluate(() => state.sessions.length), 0);
    await p.evaluate(() => saveWorkout());
    await p.waitForFunction(() => !draft);
    const record = await p.evaluate(() => state.sessions.at(-1).items[0]);
    assert.equal(record.weight, 12);
    assert.equal(record.actualSets, 1);
    assert.equal(record.completed, false);
    assert.equal(await p.evaluate(() => E.stateFor(state, "squat", { now: today() }).streak), 0);
    assert.deepEqual(errors, []);
    await c.close();
    console.log(
      "PASS manual lighter partial work survives portable export/paused restore/offline reload and earns no original-load progression",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
