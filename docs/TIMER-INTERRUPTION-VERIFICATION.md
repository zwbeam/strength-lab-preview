# Timer interruption and spare-profile recovery

## Reproduced defects

1. Reloading a running manual interval discarded its deadline but retained the
   original full duration. A 60-second phase with 45 seconds left reappeared as
   60 seconds. The new `interval-reload.js` regression failed before the fix.
2. Values typed into the manual interval editor were not connected to Start.
   The real browser workflow exposed this when its requested 60-second preparation
   still ran with the default 10 seconds. Prior Start tests used supplied/default
   timer values and did not prove the editor was wired.

## Corrected behavior

Start validates and commits the four visible interval fields through the existing
shared-preference transaction, then starts that configuration. Typing alone does
not alter completed work or prescriptions. Zero-duration configurations remain
stopped; entering a positive valid duration enables Start again.

Reload calculates the remaining portion of the saved running phase and pauses
it. It does not advance through unreported intervals. Clock rollback cannot add
more than the saved remaining time. The editing owner persists the paused snapshot
so a later reload cannot keep consuming a clock shown as paused. It rereads after
obtaining the writer lock and respects the saved canonical interval preferences.
Read-only windows never overwrite the owner's timer snapshot.

No timer action marks sets done, earns practice credit, changes a prescribed load
or completes a volume/density step. Storage keys and backup schemas are unchanged.

## New browser acceptance

`browser-interruption-transfer.cjs` covers both 320px and 390px:

- A delayed callback catches up an entire warmup without logging training.
- Edited intervals actually reach playback and saved preferences.
- A separate read-only window leaves the owner's timer bytes unchanged.
- Reload freezes a running interval at 45 seconds; a much later second reload
  retains that paused remainder.
- Empty interval settings can be edited into a usable configuration.
- A lighter completed set retains the original written prescription.
- An actual downloaded JSON backup is imported into a completely separate browser
  profile after the original profile closes.
- The restored draft survives offline reload, saves once as partial work, and
  earns no completion at the original heavier prescription.

Interval settings transfer in the backup; manual playback remains stopped on the
new profile. Portable actual-work records are tested separately from timer
playback. The test does not assume time spent away was physical training.

Delayed callbacks and fresh-profile storage are reproducible browser tests. They
are not a physical Android/iOS lock-screen, battery-management or audio guarantee;
those remain hands-on acceptance during actual device use.

## Verification receipt

All 132 registered Node/setup files and all 22 browser suites passed, including
their demo-generation command. Source, product-contract, suite-registration and
whitespace checks passed. The new browser cases use actual interval-editor
inputs, actual file export/import and independent contexts, not a fabricated
claim that the old preset-only tests covered this behavior. No storage migration
or production deployment. Physical mobile power management remains unverified.
