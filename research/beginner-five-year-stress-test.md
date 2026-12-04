# Strength Lab: five-year beginner stress test

Runtime tested: 4791ffb (verification receipt 1ecf52f). Synthetic data only.

## Scenario

December 4, 2021 through December 3, 2026. Three Monday/Wednesday/Friday appointments per week. Start at one 12 kg kettlebell and one 15 lb club. Available single kettlebell settings: 12–32 kg in 2 kg steps; club settings: 15, 17.5, 20 lb. No matched pairs. Seed: 20261204.

A 10% annual compounded capacity ceiling is a scenario assumption, not an engine rule or prediction. When a prescription exceeds that capacity, the simulated user manually chooses a lighter owned load. All performed work otherwise has clean technique and no pain; movement-specific technique reviews are synthetic user confirmations. The club three-weight foundation is not confirmed before actual completed foundation records span three weights. No invented prior training is inserted.

Mobility replaces the usual three training appointments for a randomly selected week every 4–9 weeks. Every 12th week uses 30-minute strength sessions unless mobility takes precedence. Six additional distinct 30-minute days are selected in each six-month period. Mobility sessions last 20 minutes.

## Results

| Measure | Result |
| --- | ---: |
| Scheduled appointments | 782 |
| Strength workouts | 671 |
| Mobility workouts | 111 |
| Mobility weeks | 37 |
| 45-minute strength workouts | 560 |
| 30-minute strength workouts | 111 |
| Additional random short days | 60 |
| Regular shorter weeks scheduled | 21 |
| Shorter weeks replaced by mobility | 4 |
| Empty strength appointments | 0 |
| Time-budget overruns | 0 |
| Manually reduced movement records | 45 |
| Re-entry/rebuild movement records | 507 / 1394 (36.4%) |

Warmup (8 minutes) and cooldown (10 minutes) stayed protected in every strength plan. No double equipment was prescribed. Reduced actual loads never earned the original heavier prescription. These checks passed; they do not establish satisfactory long-term coaching.

| Movement | Actual load range | Recorded sessions | Re-entry/rebuild records |
| --- | --- | ---: | ---: |
| Goblet squat | 12–12 kg | 176 | 57 |
| Single-arm strict press | 12–18 kg | 94 | 43 |
| Single-arm row | 12–16 kg | 97 | 47 |
| Two-hand swing | 12–12 kg | 219 | 72 |
| Single-arm clean | 12–14 kg | 88 | 46 |
| Suitcase carry | 12–18 kg | 96 | 45 |
| Two-hand club front swing | 15–20 lb | 94 | 45 |
| Introductory single-arm kettlebell swing | 12–16 kg | 114 | 40 |
| Two-hand shield cast | 15–20 lb | 89 | 48 |
| Two-hand club circles | 15–20 lb | 94 | 43 |
| Single-arm clean → press complex | 12–12 kg | 5 | 1 |
| Single-rack kettlebell front squat | 12–18 kg | 227 | 20 |
| Single-arm clean → squat → press complex | 12–12 kg | 1 | 0 |

## Problems found

1. **Coaching continuity needs work.** Return-to-training prescriptions account for 36.4% of movement records. The snatch pathway is not reached, so its density cycle is not exercised in this scenario. Only six complex workouts occur in five years; the last is May 10, 2024. Investigation is needed into actual-practice recency, development prioritization and continued complex selection. An unchanged maintenance load is not automatically a defect: for example the goblet squat can remain light while the single-rack variant progresses.
2. **Large-history persistence fails.** The full ~4.2 MB backup passes schema validation and imports into DEV, but starting the next workout fails. The localStorage transaction journal temporarily stores another copy of history, exceeding browser quota. The old data remains intact. This is a reproduced app limitation, not an invalid backup.

The smaller ~2.05 MB inspection copy preserves all 671 workouts, 111 mobility entries, every actual set, source/method identities and the same next-workout selection. It omits optional duplicate plan snapshots and repeated descriptive prose. Import, next-workout start and save succeed in an isolated DEV browser. This is a **preview workaround**, not a storage repair or migration of real user data. Full backup and browser receipts remain alongside it.

## Reproduce

Run from the repository:

```sh
node scripts/simulate-beginner-five-years.cjs /workspace/shared/strength-lab-five-year
node scripts/check-five-year-browser.cjs /workspace/shared/strength-lab-five-year/strength-lab-SYNTHETIC-five-year-backup.json
node scripts/check-five-year-browser.cjs /workspace/shared/strength-lab-five-year/strength-lab-SYNTHETIC-five-year-preview.json
```

The browser diagnostics use isolated contexts on DEV, not real user storage. Review browser receipt fields rather than treating script exit as coaching acceptance.

## Inspect safely

Use the SYNTHETIC preview JSON in a separate browser/profile, or export your real backup first. Settings → Backup and restore → Restore JSON backup replaces current app data. This is invented test history, not your training record. Prefer the preview for app inspection; the full backup reproduces the storage failure.
