"use strict";
const assert = require("node:assert/strict"),
  H = require("./fixtures/focused-browser.cjs"),
  { fresh } = require("./focused-coach");
(async () => {
  const browser = await H.browser();
  try {
    const context = await H.context(browser, 390, fresh()),
      writer = await H.page(context);
    await writer.waitForFunction(() => storageWritable);
    const reader = await H.page(context);
    await reader.waitForFunction(() => storageReady && !storageWritable);
    let acceptReset = false;
    const errors = [];
    reader.on("dialog", async (d) => {
      if (acceptReset && d.type() === "confirm") await d.accept();
      else {
        errors.push(d.message());
        await d.dismiss();
      }
    });
    reader.on("pageerror", (e) => errors.push(e.message));
    await reader.locator('[data-tab="settings"]').tap();
    await H.open(reader, "#check-app-update");
    assert.equal(
      await reader.locator("#check-app-update").isEnabled(),
      true,
      "App updates do not require the training writer lock",
    );
    assert.equal(
      await reader.locator("#reset").isDisabled(),
      true,
      "Reset must not bypass another active writer",
    );
    assert.equal(await reader.locator("#retry-storage-access").isEnabled(), true);
    const saved = await reader.evaluate(() => localStorage.getItem(KEY));
    await reader.evaluate(() => {
      navigator.serviceWorker.getRegistration = async () => ({
        update: async () => {
          window.updateWasChecked = true;
          throw Error("Offline test");
        },
      });
    });
    await reader.locator("#check-app-update").tap();
    assert.equal(await reader.evaluate(() => window.updateWasChecked), true);
    assert.match(await reader.locator("#app-update-status").innerText(), /Offline test/);
    assert.equal(await reader.evaluate(() => localStorage.getItem(KEY)), saved);
    await reader.locator("#retry-storage-access").tap();
    await reader.waitForFunction(() => storageReady && !storageWritable);
    assert.equal(await reader.locator("#reset").isDisabled(), true);
    // The other copy saves newer data, then closes. Acquisition must load that
    // snapshot rather than enabling writes against this reader's older memory.
    await writer.evaluate(() => {
      state = { ...state, defaultMinutes: 60 };
      save();
    });
    await writer.close();
    await reader.evaluate(() => {
      state = { ...state, defaultMinutes: 30 };
      recoverySnapshot = {state: JSON.stringify(state), draft: null};
    }); // Emulate a stale background view.
    await reader.locator("#retry-storage-access").tap();
    await reader.waitForFunction(() => storageWritable);
    assert.equal(await reader.evaluate(() => state.defaultMinutes), 60);
    assert.equal(await reader.locator("#reset").isEnabled(), true);
    assert.equal(await reader.locator("#retry-storage-access").count(), 0);
    assert.equal(await reader.evaluate(() => state.sessions.length), 0);
    await H.open(reader, "#reset");
    await reader.locator("#reset").tap();
    assert.equal(await reader.locator("#reset-confirm-dialog").evaluate((x) => x.open), true);
    assert.equal(await reader.locator("#reset-confirm").isDisabled(), true);
    await reader.locator("#reset-cancel").tap();
    assert.equal(await reader.evaluate(() => state.defaultMinutes), 60);
    await reader.locator("#reset").tap();
    await reader.locator("#reset-backup-confirmed").check();
    acceptReset = true;
    await reader.locator("#reset-confirm").tap();
    await reader.waitForFunction(() => state.equipment.kb.length === 0);
    assert.equal(await reader.evaluate(() => Object.keys(state.weights).length), 0);
    assert.equal(await reader.evaluate(() => state.sessions.length), 0);
    assert.equal(await reader.evaluate(() => draft), null);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      "PASS installed/browser copy conflict: update remains usable, reset stays protected, safe retry cannot steal, newer data loads after release and reset requires acknowledgment",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
