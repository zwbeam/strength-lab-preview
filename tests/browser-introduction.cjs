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
      assert.match(
        await p.locator("#introduction-next").innerText(),
        new RegExp("Intro Workout Session " + (n + 1) + "/6"),
      );
      assert.equal(await p.locator("[data-intro-task]").count(), 0);
      assert.equal(
        await p.locator('#introduction-next [data-panel="warmup"] > summary').innerText(),
        "Warmup · 8 min",
      );
      assert.equal(
        await p.locator('#introduction-next [data-panel="cooldown"] > summary').innerText(),
        "Cooldown · 10 min",
      );
      await p.locator('#introduction-next [data-panel="warmup"] > summary').tap();
      assert.ok((await p.locator("#introduction-next [data-warmup-movement]").count()) > 0);
      await p.locator('#introduction-next [data-panel="cooldown"] > summary').tap();
      assert.ok((await p.locator("#introduction-next [data-cooldown-movement]").count()) > 0);
      if (n === 0) {
        await p.locator("#intro-calendar").tap();
        assert.equal(await p.locator("#log-calendar-panel").evaluate((el) => el.open), true);
        assert.match(await p.locator("#training-calendar").innerText(), /Intro/);
        await p.locator("#training-tetris > summary").tap();
        assert.equal(await p.locator("[data-rotation-workout]").count(), 6);
        await p.locator('[data-tab="today"]').tap();
        const viewer = await c.newPage();
        await viewer.clock.setFixedTime(new Date(date + "T12:00:00Z"));
        await viewer.goto(H.URL);
        await viewer.waitForFunction(() => storageReady);
        assert.equal(await viewer.evaluate(() => storageWritable), false);
        assert.equal(await viewer.locator("#intro-calendar").isDisabled(), false);
        await viewer.locator("#intro-calendar").tap();
        assert.equal(await viewer.locator("#log-calendar-panel").evaluate((el) => el.open), true);
        await viewer.close();
      }
      await p.locator("#intro-open").tap();
      assert.match(
        await p.locator("#app h1").innerText(),
        new RegExp("Intro Workout Session " + (n + 1) + "/6"),
      );
      assert.equal(await p.locator("[data-intro-task]").count(), 2);
      assert.equal(await p.locator("#start").count(), 0);
      assert.equal(await p.locator("[data-simple-timer-setting]").count(), 0);
      assert.equal(await p.locator("#activity-type").count(), 0);
      assert.equal(await p.locator("[data-mobility-start]").count(), 0);
      if (n === 0) {
        await p.locator('[data-intro-time="480"]').tap();
        assert.equal(await p.locator("#timer-phase").textContent(), "WARMUP");
        assert.ok(await p.locator("#timer-phase").isVisible());
        assert.equal(await p.evaluate(() => state.sessions.length), 0);
        assert.equal(await p.locator(".timer-settings-gear").count(), 0);
        await p.locator("#intro-back").tap();
        assert.equal(await p.evaluate(() => simpleTimer.running), false);
        assert.equal(await p.locator("[data-intro-task]").count(), 0);
        await p.locator("#intro-open").tap();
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
        if (n === 0 && id === tasks[0]) {
          const saved = await p.evaluate(() => JSON.stringify(state.introduction.trials));
          await p.locator("#intro-back").tap();
          assert.match(await p.locator("#intro-open").innerText(), /Continue/);
          await p.locator("#intro-open").tap();
          assert.equal(await p.evaluate(() => JSON.stringify(state.introduction.trials)), saved);
        }
      }
      await p.locator("#intro-prepared").check();
      await p.locator("#intro-cooled").check();
      await p.locator("#intro-finish").tap();
      assert.equal(await p.evaluate(() => state.introduction.visits.length), n + 1);
      assert.equal(await p.evaluate(() => state.sessions.length), 0);
      if (n < 5) assert.equal(await p.locator("#intro-open").isDisabled(), true);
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
        await imported.locator("#import").setInputFiles({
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
        assert.match(
          await imported.locator("#introduction-next").innerText(),
          /Intro Workout Session 4\/6/,
        );
        assert.equal(await imported.locator("#intro-open").isDisabled(), true);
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
    assert.match(await np.locator("#app").innerText(), /Learn and establish starting weights/i);
    await np.locator('[data-tab="settings"]').last().tap();
    assert.equal(
      await np.locator(".settings-hub > .card").first().getAttribute("id"),
      "introduction-settings",
    );
    assert.equal(await np.locator("#introduction-settings").evaluate((el) => el.open), false);
    await np.locator("#introduction-settings > summary").tap();
    assert.equal(await np.locator(".introduction-pairings li").count(), 6);
    assert.match(
      await np.locator("#introduction-settings").innerText(),
      /Accepted results fill in familiar movements and starting weights/,
    );
    await H.open(np, "#intro-manual");
    await np.locator("#intro-manual").tap();
    assert.equal(await np.evaluate(() => state.introduction.status), "skipped");
    assert.equal(await np.evaluate(() => state.sessions.length), 0);
    assert.ok(
      await np.locator(".familiarity-controls").evaluateAll((xs) => xs.every((x) => x.open)),
    );
    assert.deepEqual(await np.locator(".familiarity-controls > summary").allTextContents(), [
      "KB Fundamentals",
      "Club Fundamentals",
    ]);
    await H.open(np, "#owned-kb-weights");
    await np.locator("#owned-kb-weights").fill("12,14");
    await np.locator("#owned-club-weights").fill("5,7");
    await np.locator('[data-foundation-load="swing"]').fill("12");
    await np.locator('[data-familiar-foundation="swing"]').check();
    await np.locator('[data-foundation-load="cast"]').fill("5");
    await np.locator('[data-familiar-foundation="cast"]').check();
    await np.locator("#save-focused-setup").tap();
    assert.equal(await np.evaluate(() => state.weights.swing), 12);
    assert.equal(await np.evaluate(() => state.weights.cast), 5);
    assert.equal(await np.evaluate(() => state.introduction.status), "skipped");
    assert.equal(await np.evaluate(() => state.sessions.length), 0);
    await H.open(np, "#intro-begin");
    assert.equal(await np.locator("#intro-begin").innerText(), "Yeah, let’s start here");
    await np.locator("#intro-begin").tap();
    assert.equal(await np.locator("#introduction-next").count(), 1);
    assert.equal(await np.locator("[data-intro-task]").count(), 0);
    await np.locator('[data-tab="settings"]').tap();
    await np.screenshot({ path: "/tmp/strength-introduction-settings.png" });
    await H.open(np, "#intro-home");
    await np.locator("#intro-home").tap();
    assert.equal(await np.locator("#introduction-next").count(), 1);
    assert.equal(await np.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await np.screenshot({ path: "/tmp/strength-introduction-train.png" });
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
