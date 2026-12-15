/* Yin is optional external mobility, not a Wildman programming method.
 * Reuse the engine's actual-work exposure model; never infer tightness or earn
 * strength credit. No specific video is recommended without a reviewed catalog.
 */
(function (root, factory) {
  const api = factory(
    typeof module === "object" && module.exports ? require("./engine") : root.StrengthEngine,
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StrengthYinYoga = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (E) {
  "use strict";
  const CHANNEL = "https://www.youtube.com/c/YinYogawithMatt";
  const AREAS = {
    auto: "Based on recent training",
    full: "Full body",
    hips: "Hips and legs",
    shoulders: "Shoulders and upper back",
    forearms: "Wrists and forearms",
    back: "Back and spine",
  };
  const MINUTES = [10, 20, 30, 45, 60];
  function recommend(s, { now, minutes = 20, area = "auto" } = {}) {
    if (!MINUTES.includes(minutes) || !Object.hasOwn(AREAS, area))
      throw Error("Choose a listed yoga duration and focus");
    const exposure = E.mobilityFor(s, { now }),
      key =
        area === "auto"
          ? Object.keys(exposure.scores)
              .filter((k) => exposure.scores[k] > 0)
              .sort(
                (a, b) =>
                  exposure.scores[b] - exposure.scores[a] ||
                  ["hips", "shoulders", "forearms"].indexOf(a) -
                    ["hips", "shoulders", "forearms"].indexOf(b),
              )[0] || "full"
          : area;
    const held = exposure.movementIds.filter((id) => E.stateFor(s, id, { now }).hold);
    const reason =
      area !== "auto"
        ? "You selected this area."
        : key === "full"
          ? "No recent completed strength work to emphasize; choose an easy full-body session."
          : "Your completed work in the last seven days included " +
            exposure.movementIds
              .slice(0, 3)
              .map((id) => E.MOVES[id].name)
              .join(", ") +
            (exposure.movementIds.length > 3 ? " and other movements" : "") +
            ". This suggests an area to explore, not a diagnosis of tightness.";
    // Use actual YouTube search URLs. Legacy channel search URLs may redirect
    // to a channel homepage and silently drop filters. These links are not results.
    const searchKeys = [
      ...new Set([
        key,
        ...Object.keys(exposure.scores)
          .filter((k) => exposure.scores[k] > 0)
          .sort((a, b) => exposure.scores[b] - exposure.scores[a])
          .slice(0, 2),
        "full",
      ]),
    ].slice(0, 3);
    const terms = {
      full: "gentle full body",
      hips: "hips legs",
      shoulders: "shoulders upper back",
      forearms: "wrists forearms",
      back: "back spine",
    };
    const searches = searchKeys.map((k) => ({
      focus: AREAS[k],
      query: '"Yin Yoga with Matt" ' + terms[k],
      url:
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent('"Yin Yoga with Matt" ' + terms[k]),
    }));
    return {
      key,
      focus: AREAS[key],
      minutes,
      reason,
      channel: CHANNEL,
      search: searches[0].url,
      searches,
      held,
      reviewedVideos: [],
    };
  }
  function videoUrl(value) {
    if (!value) return "";
    let url;
    try {
      url = new URL(value);
    } catch {
      throw Error("Enter a YouTube video link");
    }
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      throw Error("Enter a secure YouTube video link");
    const host = url.hostname.toLowerCase();
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1)
        : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host) &&
            url.pathname === "/watch"
          ? url.searchParams.get("v")
          : null;
    if (!/^[A-Za-z0-9_-]{11}$/.test(id || "")) throw Error("Enter a YouTube watch or share link");
    return "https://www.youtube.com/watch?v=" + id;
  }
  function activity({
    id,
    date,
    minutes,
    effort = "easy",
    replacesStrength = true,
    area = "full",
    title = "",
    url = "",
    notes = "",
  }) {
    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 180 ||
      !Object.hasOwn(AREAS, area) ||
      typeof title !== "string" ||
      title.length > 160 ||
      typeof notes !== "string" ||
      notes.length > 1000 ||
      typeof replacesStrength !== "boolean"
    )
      throw Error("Enter actual minutes (1–180) and valid session details");
    const link = videoUrl(url);
    const text = [
      "Yin Yoga with Matt.",
      "Suggested focus: " + AREAS[area] + ".",
      title.trim() ? "Video: " + title.trim() + "." : "",
      link,
      notes.trim(),
      replacesStrength
        ? "Used instead of today’s strength opportunity; lifting prescription stays unfinished."
        : "Extra mobility; keep the strength schedule.",
      "No lifting credit.",
    ]
      .filter(Boolean)
      .join(" ");
    return E.validateActivity({
      id,
      date,
      type: "mobility",
      status: "completed",
      duration: minutes,
      effort,
      replacesStrength,
      notes: text,
    });
  }
  function isYin(a) {
    return (
      a.type === "mobility" &&
      typeof a.notes === "string" &&
      a.notes.startsWith("Yin Yoga with Matt.")
    );
  }
  return { CHANNEL, AREAS, MINUTES, recommend, videoUrl, activity, isYin };
});
