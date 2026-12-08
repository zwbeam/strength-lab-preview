/* Reading guide: validate saved movement sequences and build a matching engine facade.
 * A complex has its own progression identity. Finishing it must not award separate
 * progression credit to each component movement. Existing saved definitions are
 * retained so historical records can still be interpreted after a settings change.
 */
/* Saved combinations are Strength Lab adaptations, never source-authored recipes.
 * Compile a separate engine per definition set: no mutation of the base registry. */
(function (root, factory) {
  const base =
      typeof module === "object" && module.exports ? require("./engine") : root.StrengthEngine,
    api = factory(base);
  if (typeof module === "object" && module.exports) module.exports = api;
  else {
    root.StrengthComplexes = api;
    root.StrengthEngine = api.facade();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  "use strict";
  const GROUPS = Object.freeze({
    singleKb: ["clean", "singleRackSquat", "press"],
    doubleKb: ["doubleClean", "doubleSquat", "doublePress"],
    twoHandClub: ["front", "cast", "circles"],
    singleArmClub: ["clubInside", "clubOutside", "clubShield"],
    doubleClub: ["doubleClubSwingClean", "doubleClubPullover", "doubleClubTechnicalSwipe"],
  });
  // Keep GROUPS/index positions stable: they form persisted complex identities.
  // An old definition remains readable even when a component is no longer
  // supported for new programming. Never delete or silently rewrite its work.
  const LEGACY_ONLY = new Set(["front", "carry"]);
  const available = (definition) =>
    Array.isArray(definition?.sequence) && definition.sequence.every((id) => !LEGACY_ONLY.has(id));
  const BUILDER_GROUPS = Object.freeze(
    Object.fromEntries(
      Object.entries(GROUPS).map(([key, ids]) => [key, ids.filter((id) => !LEGACY_ONLY.has(id))]),
    ),
  );
  function identity(sequence) {
    if (!Array.isArray(sequence)) throw Error("Choose compatible components");
    const group = Object.entries(GROUPS).find(([, ids]) =>
      sequence.every((id) => ids.includes(id)),
    );
    if (!group) throw Error("Use compatible components from one tool and handling style");
    return "customComplex_" + group[0] + "_" + sequence.map((id) => group[1].indexOf(id)).join("");
  }
  function definitions(s) {
    const defs = s.customComplexes ?? [];
    if (!Array.isArray(defs) || defs.length > 100)
      throw Error("Custom complexes must be a list of at most 100 saved combinations");
    const ids = new Set();
    for (const d of defs) {
      if (
        !d ||
        typeof d !== "object" ||
        Array.isArray(d) ||
        Object.keys(d).some((k) => !["id", "name", "sequence", "enabled"].includes(k)) ||
        typeof d.id !== "string" ||
        !/^customComplex_[A-Za-z0-9_-]{1,64}$/.test(d.id) ||
        ids.has(d.id) ||
        typeof d.name !== "string" ||
        d.name.trim() !== d.name ||
        d.name.length < 1 ||
        d.name.length > 80 ||
        typeof d.enabled !== "boolean" ||
        !Array.isArray(d.sequence) ||
        d.sequence.length < 2 ||
        d.sequence.length > 4 ||
        new Set(d.sequence).size !== d.sequence.length
      )
        throw Error("Invalid saved complex definition");
      ids.add(d.id);
      const group = Object.entries(GROUPS).find(([, ids]) =>
        d.sequence.every((id) => ids.includes(id)),
      );
      if (!group) throw Error("Use compatible components from one tool and handling style");
      if (
        (group[0] === "singleKb" && d.sequence[0] !== "clean") ||
        (group[0] === "doubleKb" && d.sequence[0] !== "doubleClean") ||
        (group[0] === "doubleClub" && d.sequence[0] !== "doubleClubSwingClean")
      )
        throw Error("Start this complex with its supported clean/setup movement");
      if (d.id !== identity(d.sequence))
        throw Error("Saved complex identity does not match its component sequence");
    }
    return defs;
  }
  function compiled(s) {
    const out = {};
    for (const d of definitions(s)) {
      const parts = d.sequence.map((id) => base.MOVES[id]),
        m = parts[0],
        side = Math.max(...parts.map((x) => x.side)),
        sequence = d.sequence.slice();
      out[d.id] = {
        name: d.name,
        gear: m.gear,
        unit: m.unit,
        pair: !!m.pair,
        clubPair: !!m.clubPair,
        family: "complex",
        complex: true,
        custom: true,
        automaticEligible: available(d),
        sequence,
        practicePrereqs: sequence,
        requires: [...new Set(parts.flatMap((x) => x.requires || []))],
        reps: 1,
        start: 2,
        end: 4,
        rest: 120,
        sec: Math.max(
          60,
          parts.reduce((n, x) => n + x.sec, 0),
        ),
        side,
        cues: [
          "One repetition is the entire saved sequence in order: " +
            parts.map((x) => x.name).join(" → ") +
            ".",
          "Use a familiar load controlled in every component. Stop and park safely if a transition is not controlled.",
          side === 2
            ? "Complete the whole sequence on each side/direction; match the weaker side."
            : "Use the prescribed matched setup throughout.",
          "This user-built combination and conservative volume dose are Strength Lab adaptations, not a verified Wildman recipe.",
        ],
        avoid:
          "Do not improvise unfamiliar transitions or count complex work as component practice.",
        teachingSources: [],
      };
    }
    return out;
  }
  // Small bounded cache of immutable, isolated registries; never a global union.
  const cache = new Map();
  function engine(s) {
    const defs = definitions(s),
      key = JSON.stringify(defs);
    if (!defs.length) return base;
    if (cache.has(key)) return cache.get(key);
    const e = base.create(compiled(s));
    if (cache.size >= 8) cache.delete(cache.keys().next().value);
    cache.set(key, e);
    return e;
  }
  function save(s, d) {
    if (s.workoutDraft) throw Error("Finish or discard the active workout before saving a complex");
    const defs = definitions(s);
    if (!available(d)) throw Error("This legacy component is not available for new complexes");
    d = { ...d, id: identity(d.sequence) };
    if (defs.some((x) => x.id === d.id))
      throw Error("Saved identities are immutable; create a new complex for a changed sequence");
    const next = { ...s, customComplexes: [...defs, { ...d, sequence: d.sequence.slice() }] };
    engine(next).validateBackup(next);
    return next;
  }
  function toggle(s, id, enabled) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before changing a complex");
    if (typeof enabled !== "boolean" || !definitions(s).some((x) => x.id === id))
      throw Error("Unknown saved complex");
    if (enabled && !available(definitions(s).find((x) => x.id === id)))
      throw Error("This legacy component is not available for automatic training");
    return {
      ...s,
      customComplexes: s.customComplexes.map((x) => (x.id === id ? { ...x, enabled } : x)),
    };
  }
  function facade() {
    let current = base;
    const out = {};
    for (const [name, value] of Object.entries(base))
      if (name !== "MOVES")
        out[name] =
          typeof value === "function"
            ? function (...args) {
                const state =
                  name === "validateDraft"
                    ? args[1]
                    : typeof args[0] === "string"
                      ? args[1]
                      : args[0];
                const target =
                  state &&
                  typeof state === "object" &&
                  ("sessions" in state || "customComplexes" in state || name === "validateBackup")
                    ? engine(state)
                    : current;
                return target[name](...args);
              }
            : value;
    Object.defineProperty(out, "MOVES", { enumerable: true, get: () => current.MOVES });
    out.create = base.create;
    out.readinessFor = base.readinessFor;
    out.useState = (s) => (current = engine(s));
    return out;
  }
  return {
    GROUPS,
    BUILDER_GROUPS,
    available,
    identity,
    definitions,
    compiled,
    engine,
    save,
    toggle,
    facade,
  };
});
