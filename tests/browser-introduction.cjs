"use strict";
const assert = require("node:assert/strict"),
  H = require("./fixtures/focused-browser.cjs"),
  I = require("../introduction"),
  { fresh } = require("./focused-coach");
(async () => {
  const b = await H.browser();
  try {
    const seed = { ...fresh(), weights: {}, nextWeights: {} };
    seed.introduction = I.start(seed, "2026-06-01").introduction;
    const c = await H.context(b, 390, seed),
      p = await c.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => {
      errors.push(d.message());
      return d.dismiss();
    });
    await p.clock.setFixedTime(new Date("2026-06-01T12:00:00Z"));
    await p.goto(H.URL);
    await p.waitForFunction(() => storageReady && storageWritable);
    for (let n = 0; n < 6; n++) {
      const date = [
        "2026-06-01",
        "2026-06-03",
        "2026-06-05",
        "2026-06-08",
        "2026-06-10",
        "2026-06-12",
      ][n];
      if (n) {
        await p.clock.setFixedTime(new Date(date + "T12:00:00Z"));
        await p.reload();
        await p.waitForFunction(() => storageReady && storageWritable);
      }
      assert.match(await p.locator("#app h1").innerText(), new RegExp("Introduction · " + (n + 1)));
      assert.equal(await p.locator("[data-intro-task]").count(), 2);
      assert.equal(await p.locator("#start").count(), 0);
      if (n === 0) {
        await p.locator('[data-intro-time="480"]').tap();
        assert.equal(await p.locator("#timer-phase").textContent(), "WARMUP");
        assert.ok(await p.locator("#timer-phase").isVisible());
        assert.equal(await p.evaluate(() => state.sessions.length), 0);
      }
      const tasks = await p
        .locator("[data-intro-task]")
        .evaluateAll((xs) => xs.map((x) => x.dataset.introTask));
      for (const id of tasks) {
        const card = p.locator('[data-intro-task="' + id + '"]');
        await card.locator('[data-intro-field="variant"]').selectOption("target");
        await card.locator('[data-intro-field="familiar"]').check();
        await card
          .locator('[data-intro-field="weight"]')
          .selectOption(id === "circles" || id === "cast" || id.startsWith("club") ? "5" : "12");
        await card.locator('[data-intro-field="bothSides"]').check();
        await card.locator('[data-intro-field="technique"]').selectOption("controlled");
        await card.locator('[data-intro-field="effort"]').selectOption("easy");
        await card.locator("[data-intro-save]").tap();
      }
      await p.locator("#intro-prepared").check();
      await p.locator("#intro-cooled").check();
      await p.locator("#intro-finish").tap();
      assert.equal(await p.evaluate(() => state.introduction.visits.length), n + 1);
      assert.equal(await p.evaluate(() => state.sessions.length), 0);
      if (n < 5) assert.equal(await p.locator("#intro-finish").isDisabled(), true);
      if (n === 2) {
        const snapshot = await p.evaluate(() => JSON.stringify(state));
        const spare = await H.context(b, 320),
          imported = await spare.newPage();
        imported.on("dialog", (d) => (d.type() === "confirm" ? d.accept() : d.dismiss()));
        await imported.clock.setFixedTime(new Date(date + "T12:00:00Z"));
        await imported.goto(H.URL);
        await imported.waitForFunction(() => storageReady && storageWritable);
        await imported.locator('[data-tab="settings"]').tap();
        await H.open(imported, "#import");
        await imported
          .locator("#import")
          .setInputFiles({
            name: "introduction.json",
            mimeType: "application/json",
            buffer: Buffer.from(snapshot),
          });
        await imported.waitForFunction(() => state.introduction?.visits.length === 3);
        assert.deepEqual(
          await imported.evaluate(() => state.introduction),
          JSON.parse(snapshot).introduction,
        );
        assert.equal(await imported.evaluate(() => state.sessions.length), 0);
        await imported.locator('[data-tab="today"]').tap();
        assert.match(await imported.locator("#app h1").innerText(), /Introduction · 4/);
        assert.equal(await imported.locator("#intro-finish").isDisabled(), true);
        await spare.close();
      }
    }
    assert.equal(await p.locator("#intro-apply").count(), 1);
    await p.locator("#intro-apply").tap();
    assert.equal(await p.evaluate(() => state.introduction.status), "complete");
    assert.equal(await p.evaluate(() => state.weights.swing), 12);
    assert.equal(await p.evaluate(() => state.weights.clubInside), 5);
    assert.equal(await p.evaluate(() => state.sessions.length), 0);
    assert.equal(await p.evaluate(() => E.stateFor(state, "snatch", { now: today() }).stage), 0);
    assert.equal(
      await p.evaluate(() => C.project(state, today(), undefined, { limit: 1 })[0].date),
      "2026-06-15",
    );
    assert.equal(await p.locator("#start").isDisabled(), true);
    await p.locator('[data-tab="progress"]').tap();
    await H.open(p, "#introduction-report");
    assert.match(await p.locator("#introduction-report").innerText(), /6 of 6/);
    await p.locator("#log-calendar-panel > summary").tap();
    assert.equal(
      await p.locator('[data-calendar-day="2026-06-12"] .calendar-completion').innerText(),
      "✓",
    );
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await p.waitForFunction(() => storageReady && navigator.serviceWorker.controller);
    await c.setOffline(true);
    await p.reload();
    await p.waitForFunction(() => storageReady);
    assert.equal(await p.evaluate(() => state.introduction.visits.length), 6);
    assert.equal(await p.evaluate(() => state.sessions.length), 0);
    assert.deepEqual(errors, []);
    await c.close();
    console.log(
      "PASS six actual UI introduction visits, feedback/owned weights, provisional baselines, no stage/skill exposure credit, protected recovery, Log/calendar and offline persistence",
    );
    const nc = await H.context(b, 320),
      np = await H.page(nc);
    assert.match(await np.locator("#app").innerText(), /Learn and establish starting weights/);
    await np.locator('[data-tab="settings"]').last().tap();
    await H.open(np, "#intro-skip");
    await np.locator("#intro-skip").tap();
    assert.equal(await np.evaluate(() => state.introduction.status), "skipped");
    assert.equal(await np.evaluate(() => state.sessions.length), 0);
    await nc.close();
    console.log(
      "PASS fresh-install automatic introduction and explicit Settings override without invented training",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
