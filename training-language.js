/* Shared names for cycle methods and Log concepts. Learn and Log use this vocabulary
 * so a target, completed work and next prescription are not confused with each other.
 */
/* Shared Learn / Training Log vocabulary. Labels only; never progression state. */
(function (r, f) {
  const d = f();
  if (typeof module === "object" && module.exports) module.exports = d;
  else r.TrainingLanguage = d;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return Object.freeze({
    methods: Object.freeze({
      volume: "Volume cycle",
      density: "Density cycle",
      timed: "Time under tension",
      continuous: "Continuous volume",
      wave: "Heavy / light",
    }),
    labels: Object.freeze({
      last: "Last workout",
      next: "Next target",
      advance: "How to move on",
      goal: "Cycle goal",
      history: "Work by load",
    }),
    lesson: Object.freeze({
      volume: "volume",
      density: "density",
      timed: "tut",
      continuous: "club-methods",
      wave: "heavy-light",
    }),
  });
});
