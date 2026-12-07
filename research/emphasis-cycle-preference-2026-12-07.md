# One training-emphasis preference

The existing Strength & skill / Conditioning slider now has two related effects:

1. Its percentage still allocates conditioning opportunities among eligible workouts.
2. At the next completed snatch volume endpoint, a majority conditioning preference
   favors the supported density cycle at the current weight. At 50/50 or toward
   strength/skill, prefer the smallest earned, suitable owned load increase. If
   equipment does not permit that increase, density remains available.

This is a deterministic next-cycle preference, not a random percentage of cycle
changes. Sources 411/410 support distinct volume, load, density and complexity
choices. Connecting them to this slider and using the 50% boundary are Strength Lab
adaptations explicitly requested by the user, not a Wildman percentage formula.

## Boundaries

- Incomplete volume and density cycles keep their method, load and earned state.
- A completed density cycle can still lead to an earned load increase; the slider
  does not create unsupported further snatch-density stages.
- No load/density action without current qualifying endpoint evidence. Readiness,
  recovery, equipment and short-work restrictions remain in force.
- Other movements retain their own methods. Clubs and complexes do not inherit
  the snatch density recipe merely because conditioning is selected.
- Older written workouts retain their original prescriptions. Settings continues
  to reject programming changes while a strength workout is active.
- The current schedule mix and future selection may change, as intended; no
  completed history, weight reference, profile key or exposure is manufactured.

## Implementation and related clarity fixes

`coach.js::snatchCyclePreference` is the shared decision used by selection and the
Log explanation. `conditioningShare` remains the existing preference and its
legacy-goal fallback; no new saved field or migration is introduced.

The Settings help explains both effects, the midpoint and unchanged current cycles.
The existing Training Log direction dropdown names the next-cycle preference.
Learn's density lesson gives the same explanation. The slider and page layout do
not gain another control.

## Verification

`beta-source-audit.js` checks 0/25/50/55/75/100%, actual earned endpoint choices,
unchanged history, old written density plans, equipment fallback, active-cycle
continuity and existing recovery restrictions. A shared genuine snatch endpoint
fixture is used by both Node and the real Settings browser test.

`browser-coaching-settings.cjs` changes the saved slider at a real completed volume
endpoint, verifies the actual next plan, checks help and Log wording, reloads and
confirms the same saved value and unchanged history/working weights.

Full local verification passed: 126 Node/setup checks and 17 browser suites plus
demo generation. Source/atlas consistency, product/suite coverage and offline asset
checks also pass. No training-data keys, history records or installation identity
are changed.
