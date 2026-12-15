"use strict";
const assert = require("node:assert/strict"),
  H = require("./fixtures/focused-browser.cjs"),
  { fresh } = require("./focused-coach");
(async () => {
  const b = await H.browser();
  try {
    for (const width of [320, 390]) {
      const seed = fresh(),
        c = await H.context(b, width, seed),
        p = await H.page(c),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.waitForFunction(() => storageWritable);
      const saved = await p.evaluate(() =>
        JSON.stringify({ sessions: state.sessions, weights: state.weights, skills: state.skills }),
      );
      const cards = p.locator("#app > .train-recovery-option");
      assert.deepEqual(await cards.evaluateAll((xs) => xs.map((x) => x.id)), [
        "mobility-session",
        "yin-yoga",
        "activity-form",
      ]);
      assert.ok(await cards.evaluateAll((xs) => xs.every((x) => !x.open)));
      const layouts = await cards.evaluateAll((xs) =>
        xs.map((x) => ({
          height: x.getBoundingClientRect().height,
          width: x.getBoundingClientRect().width,
          color: getComputedStyle(x.querySelector("summary")).color,
        })),
      );
      assert.equal(new Set(layouts.map((x) => x.height)).size, 1);
      assert.equal(new Set(layouts.map((x) => x.width)).size, 1);
      assert.equal(new Set(layouts.map((x) => x.color)).size, 3);
      await cards.first().scrollIntoViewIfNeeded();
      await p.screenshot({ path: "/tmp/strength-recovery-choices-" + width + ".png" });
      assert.equal(await p.locator("#mobility-session #yin-yoga").count(), 0);
      await p.locator("#yin-yoga > summary").tap();
      assert.equal(await p.locator("#yin-minutes,#yin-area").count(), 0);
      assert.match(
        await p.locator("#yin-yoga").innerText(),
        /search links, not reviewed video recommendations/,
      );
      const searches = await p
        .locator(".yin-searches a")
        .evaluateAll((xs) => xs.map((x) => x.href));
      assert.ok(searches.length > 0);
      for (const link of searches) {
        const url = new URL(link);
        assert.equal(url.hostname, "www.youtube.com");
        assert.equal(url.pathname, "/results");
        assert.match(url.searchParams.get("search_query"), /"Yin Yoga with Matt"/);
        assert.match(url.searchParams.get("search_query"), /full body/);
      }
      assert.equal(
        await p.locator("#yin-yoga a").last().getAttribute("href"),
        "https://www.youtube.com/c/YinYogawithMatt",
      );
      assert.equal(await p.evaluate(() => state.activities?.length || 0), 0);
      await H.open(p, "#record-yin");
      await p.locator("#yin-actual-minutes").fill("0");
      await p.locator("#record-yin").tap();
      assert.match(await p.locator("#yin-error").innerText(), /actual minutes/);
      assert.equal(await p.evaluate(() => state.activities?.length || 0), 0);
      await p.locator("#yin-actual-minutes").fill("12");
      await p.locator("#yin-replaces").uncheck();
      await H.open(p, "#yin-title");
      await p.locator("#yin-title").fill("A class I chose");
      await p.locator("#yin-notes").fill("Comfortable after practice");
      await p.locator('[data-tab="settings"]').tap();
      await p.locator('[data-tab="today"]').tap();
      await H.open(p, "#record-yin");
      assert.equal(await p.locator("#yin-actual-minutes").inputValue(), "12");
      assert.equal(await p.locator("#yin-notes").inputValue(), "Comfortable after practice");
      assert.equal(await p.locator("#yin-replaces").isChecked(), false);
      await p.screenshot({ path: "/tmp/strength-yin-" + width + ".png" });
      await p.locator("#record-yin").tap();
      assert.equal(await p.locator("#yin-recorded").count(), 1);
      assert.equal(await p.locator("#record-yin").count(), 0);
      assert.equal(await p.evaluate(() => state.activities[0].duration), 12);
      assert.equal(await p.evaluate(() => state.activities[0].replacesStrength), false);
      assert.equal(
        await p.evaluate(() =>
          JSON.stringify({
            sessions: state.sessions,
            weights: state.weights,
            skills: state.skills,
          }),
        ),
        saved,
      );
      await p.locator('[data-tab="progress"]').tap();
      await H.open(p, "[data-edit-activity]");
      assert.equal(await p.locator("[data-edit-activity]").first().innerText(), "Yin Yoga");
      await p.locator("#log-calendar-panel > summary").tap();
      assert.match(await p.locator('[data-calendar-day="2026-06-04"]').innerText(), /Yin Yoga/);
      const backup = await p.evaluate(() => JSON.stringify(E.validateBackup(state)));
      assert.equal(JSON.parse(backup).activities[0].duration, 12);
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.reload();
      await p.waitForFunction(() => storageReady && navigator.serviceWorker.controller);
      await c.setOffline(true);
      await p.reload();
      await p.waitForFunction(() => storageReady);
      assert.equal(await p.evaluate(() => state.activities[0].duration), 12);
      await p.locator('[data-tab="today"]').tap();
      await H.open(p, "#yin-yoga");
      await p.locator("#yin-yoga > summary").tap();
      assert.match(await p.locator("#yin-yoga").innerText(), /need internet/);
      assert.equal(
        await p.evaluate(() =>
          JSON.stringify({
            sessions: state.sessions,
            weights: state.weights,
            skills: state.skills,
          }),
        ),
        saved,
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(errors, []);
      await c.close();
      console.log(
        "PASS " +
          width +
          "px three matching recovery dropdowns, actual YouTube search queries, safe channel links, explicit actual minutes, no duplicate click, extra mobility, Log/calendar, backup and offline history",
      );
    }
    const locked = await H.context(b, 390, fresh()),
      owner = await H.page(locked);
    await owner.waitForFunction(() => storageWritable);
    await owner.locator("#start").tap();
    await owner.waitForFunction(() => !!draft);
    const written = await owner.evaluate(() => JSON.stringify(draft));
    await owner.locator("#back-to-train").tap();
    await H.open(owner, "#record-yin");
    assert.equal(await owner.locator("#record-yin").isDisabled(), true);
    assert.equal(await owner.evaluate(() => JSON.stringify(draft)), written);
    const viewer = await H.page(locked);
    if (await viewer.locator("#back-to-train").count())
      await viewer.locator("#back-to-train").tap();
    await H.open(viewer, "#record-yin");
    assert.equal(await viewer.evaluate(() => storageWritable), false);
    assert.equal(await viewer.locator("#record-yin").isDisabled(), true);
    assert.ok(await viewer.locator(".yin-searches a").first().isVisible());
    assert.match(
      await viewer.locator(".yin-searches a").first().getAttribute("href"),
      /youtube.com\/results\?search_query=/,
    );
    assert.equal(await owner.evaluate(() => JSON.stringify(draft)), written);
    assert.equal(await owner.evaluate(() => state.activities?.length || 0), 0);
    await locked.close();
    console.log(
      "PASS active strength draft preserved, blocked overlapping yoga log and read-only recommendation access",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
