"use strict";
// Deterministic delayed-callback and spare-profile acceptance; not a claim to
// reproduce physical Android power management. All data is isolated/synthetic.
const assert = require("node:assert/strict"),
  fs = require("node:fs/promises"),
  H = require("./fixtures/focused-browser.cjs"),
  { fresh } = require("./focused-coach");
(async () => {
  const b = await H.browser();
  try {
    for (const width of [320, 390]) {
      const s = fresh();
      s.trainingPreferences.useClub = false;
      s.equipment.kb.push(8);
      const c = await H.context(b, width, s),
        p = await c.newPage(),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("dialog", (d) => d.accept());
      await p.clock.install({ time: new Date("2026-06-04T12:00:00Z") });
      await p.goto(H.URL);
      await p.waitForFunction(() => storageReady && storageWritable);
      await p.locator("#start").tap();
      await p.waitForFunction(() => !!draft);
      const untouched = await p.evaluate(() => JSON.stringify(draft.items)),
        written = await p.evaluate(() => JSON.stringify(draft.plan));
      await H.open(p, '[data-guided-kind="warmup"]');
      await p.locator('[data-guided-kind="warmup"]').tap();
      await p.clock.fastForward(11 * 60 * 1000);
      await p.waitForFunction(() => draft.guided.completed);
      assert.equal(await p.evaluate(() => draft.clock.running), false);
      assert.equal(await p.evaluate(() => JSON.stringify(draft.items)), untouched);
      assert.equal(await p.evaluate(() => state.sessions.length), 0);
      await H.open(p, '[data-stage="work"]');
      await p.locator('[data-stage="work"]').tap();
      for (const [key, value] of [
        ["prepare", "60"],
        ["work", "60"],
        ["rest", "0"],
        ["sets", "2"],
      ]) {
        const field = '[data-simple-timer-setting="' + key + '"]';
        await H.open(p, field);
        await p.locator(field).fill(value);
        await p.locator(field).press("Tab");
      }
      await p.locator('[data-simple-timer-action="start"]').tap();
      assert.deepEqual(
        await p.evaluate(() => [
          simpleTimer.prepare,
          simpleTimer.work,
          simpleTimer.rest,
          simpleTimer.sets,
        ]),
        [60, 60, 0, 2],
        "Start must use the edited configuration",
      );
      const deadline = await p.evaluate(() => simpleTimer.endAt);
      await p.clock.setFixedTime(new Date(deadline - 45000));
      const rawTimer = await p.evaluate(() => localStorage.getItem(SIMPLE_TIMER_KEY));
      const reader = await c.newPage();
      await reader.goto(H.URL);
      await reader.waitForFunction(() => storageReady);
      assert.equal(await reader.evaluate(() => storageWritable), false);
      assert.equal(
        await reader.evaluate(() => localStorage.getItem(SIMPLE_TIMER_KEY)),
        rawTimer,
        "A read-only copy must not pause the owner's saved interval",
      );
      await reader.close();
      await p.reload();
      await p.waitForFunction(() => storageReady && !!draft);
      assert.equal(
        await p.evaluate(() => JSON.parse(localStorage.getItem(SIMPLE_TIMER_KEY)).running),
        false,
      );
      assert.equal(await p.evaluate(() => simpleTimer.running), false);
      assert.equal(await p.evaluate(() => simpleTimer.index), 0);
      assert.equal(await p.evaluate(() => simpleTimer.remaining), 45);
      await p.clock.setFixedTime(new Date(deadline + 600000));
      await p.reload();
      await p.waitForFunction(() => storageReady && !!draft);
      assert.equal(
        await p.evaluate(() => simpleTimer.remaining),
        45,
        "A recovered paused clock must stay frozen across a later reload",
      );
      await p.locator("#resume-workout").tap();
      assert.equal(await p.evaluate(() => JSON.stringify(draft.items)), untouched);
      if (width === 320) {
        await p.locator('[data-simple-timer-action="edit"]').tap();
        for (const key of ["prepare", "work", "rest"])
          await p.locator('[data-simple-timer-setting="' + key + '"]').fill("0");
        assert.equal(await p.locator('[data-simple-timer-action="start"]').isDisabled(), true);
        await p.locator('[data-simple-timer-setting="work"]').fill("60");
        assert.equal(await p.locator('[data-simple-timer-action="start"]').isDisabled(), false);
        await p.locator('[data-simple-timer-action="start"]').tap();
        assert.equal(await p.evaluate(() => simpleTimer.work), 60);
      }
      await H.open(p, '[data-set="0:0:weight"]');
      await p.locator('[data-set="0:0:weight"]').fill("8");
      await p.locator('[data-set="0:0:weight"]').press("Tab");
      await H.open(p, '[data-set="0:0:done"]');
      await p.locator('[data-set="0:0:done"]').check();
      const actuals = await p.evaluate(() => JSON.stringify(draft.items));
      assert.equal(await p.evaluate(() => JSON.stringify(draft.plan)), written);
      await p.locator('[data-tab="settings"]').tap();
      await H.open(p, "#export");
      const download = p.waitForEvent("download");
      await p.locator("#export").tap();
      const file = await download,
        bytes = await fs.readFile(await file.path()),
        backup = JSON.parse(bytes.toString());
      assert.equal(backup.sessions.length, 0);
      assert.equal(JSON.stringify(backup.workoutDraft.items), actuals);
      await c.close();
      // A completely separate profile has none of the source storage or timer state.
      const target = await H.context(b, width),
        q = await H.page(target);
      q.on("pageerror", (e) => errors.push(e.message));
      q.on("dialog", (d) => d.accept());
      await q.locator('[data-tab="settings"]').tap();
      await H.open(q, "#import");
      await q.locator("#import").setInputFiles({
        name: "portable-workout.json",
        mimeType: "application/json",
        buffer: bytes,
      });
      await q.waitForFunction(() => !!draft && !draft.clock.running);
      assert.equal(await q.evaluate(() => JSON.stringify(draft.items)), actuals);
      assert.equal(await q.evaluate(() => JSON.stringify(draft.plan)), written);
      assert.equal(await q.evaluate(() => state.sessions.length), 0);
      await q.evaluate(() => navigator.serviceWorker.ready);
      await q.reload();
      await q.waitForFunction(() => storageReady && navigator.serviceWorker.controller);
      await target.setOffline(true);
      await q.reload();
      await q.waitForFunction(() => storageReady && !!draft);
      await q.locator("#resume-workout").tap();
      await q.locator("#save-workout").tap();
      await q.waitForFunction(() => !draft && state.sessions.length === 1);
      assert.equal(await q.evaluate(() => state.sessions[0].items[0].actualSets), 1);
      assert.equal(await q.evaluate(() => state.sessions[0].items[0].completed), false);
      assert.equal(await q.evaluate(() => state.sessions[0].items[0].sets[0].weight), 8);
      await q.reload();
      await q.waitForFunction(() => storageReady);
      assert.equal(await q.evaluate(() => state.sessions.length), 1);
      assert.deepEqual(errors, []);
      await target.close();
      console.log(
        "PASS " +
          width +
          "px delayed warmup callbacks, accurate paused interval reload, real backup transfer to fresh profile, lighter partial actuals, offline save/reload and no timer/progression credit",
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
