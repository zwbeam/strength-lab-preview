/* Reading guide: Learn presentation and lesson lookup, independent of training state.
 * training-atlas-layout.js supplies the approved map structure; atlas-data supplies
 * reviewed lessons and video references. App movement dialogs supply practical cues.
 * Opening a lesson or following a map does not unlock skills or change progression.
 */
/* Offline educational maps. No state writes, qualification or prescription. */
(function (root, factory) {
  const api = factory(
    typeof module === "object" && module.exports
      ? require("./training-atlas-data")
      : root.TrainingAtlasData,
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TrainingAtlas = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
  "use strict";
  const esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const readable = (x) =>
    String(x)
      .replace(/â€”/g, "—")
      .replace(/â€™/g, "’")
      .replace(/â€“/g, "–")
      .replace(/â€œ/g, "“")
      .replace(/â€/g, "”");
  function videos(ids) {
    const refs = [...new Set(ids)].map((id) => D.refs[id]).filter(Boolean);
    return `<ul class="atlas-direct-videos">${refs.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(readable(r.title))}</a></li>`).join("")}</ul>`;
  }
  function render(E) {
    return typeof module === "object" && module.exports
      ? require("./training-atlas-layout")
      : globalThis.TrainingAtlasLayout;
  }

  function tetrisVisual() {
    return `<div class="atlas-tetris" aria-label="Source example; not your assigned week"><div class="atlas-brick kb"><strong>Kettlebell · heavy</strong></div><div class="atlas-brick club"><strong>Two-hand club · light</strong></div><div class="atlas-brick kb"><strong>Kettlebell · light</strong></div><div class="atlas-brick club"><strong>Two-hand club · heavy</strong></div></div><p class="small muted">Example layout; recover between appropriate opportunities.</p>`;
  }
  function waveVisual() {
    return `<div class="atlas-wave"><div><strong>Light</strong><span>Lighter load</span><i>More total work</i></div><b>⇄</b><div><strong>Heavy</strong><span>Heavier load</span><i class="heavy-work">Less total work</i></div></div>`;
  }
  function cycleVisual() {
    return `<div class="atlas-choices"><div><button class="movement-link" data-atlas-node="teachings:load"><strong>Load</strong></button><span>Heavier owned weight</span></div><div><button class="movement-link" data-atlas-node="teachings:density"><strong>Density</strong></button><span>Similar work in less time</span></div><div><button class="movement-link" data-atlas-node="teachings:complexity"><strong>Complexity</strong></button><span>Familiar movements combined</span></div></div>`;
  }
  function writtenLesson(lesson, omitTitle = false) {
    return `<section class="atlas-written-lesson">${omitTitle ? "" : `<h3>${esc(lesson.title)}</h3>`}${[
      ["Setup", lesson.setup],
      ["How to do it", lesson.steps],
      ["Successful rep", lesson.checks],
      ["Breathing", lesson.breathing],
    ]
      .map(([title, lines]) =>
        lines?.length
          ? `<h4>${title}</h4><ul>${lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
          : "",
      )
      .join("")}</section>`;
  }
  function detail(key, E, instruction, extras) {
    const [mapId, nodeId] = String(key).split(":"),
      map = [...D.maps, D.teaching].find((x) => x.id === mapId),
      n = map?.nodes.find((x) => x.id === nodeId);
    if (!n) return null;
    const incoming = map.edges.filter(
        (e) => e.to === n.id && ["learn", "combine", "choice"].includes(e.kind),
      ),
      parents = [...new Set(incoming.map((e) => e.from))].map((id) =>
        map.nodes.find((x) => x.id === id),
      ),
      heading = incoming.some((x) => x.kind === "combine")
        ? "Build from familiar movements"
        : incoming.some((x) => x.kind === "choice")
          ? "An option after"
          : "Practice first";
    const links = parents.length
      ? `<h3>${heading}</h3><div class="atlas-parent-links">${parents.map((p) => `<button class="movement-link" data-atlas-node="${map.id}:${p.id}">${esc(p.label)}</button>`).join("")}</div>`
      : "";
    const visual =
      map.id !== "teachings"
        ? ""
        : n.id === "tetris"
          ? tetrisVisual()
          : n.id === "heavy-light"
            ? waveVisual()
            : n.id === "volume"
              ? cycleVisual()
              : "";
    return {
      title: n.label,
      html: `<p class="atlas-level">${esc(n.level)}</p>${n.sections?.length ? "" : `<p>${esc(n.description)}</p>`}${links}${visual}${(n.lessons || []).map((lesson, i) => (i || n.instructionIds.some((id) => E?.MOVES?.[id]) ? `<details class="atlas-variation"><summary>${esc(lesson.title)}</summary>${writtenLesson(lesson, true)}</details>` : writtenLesson(lesson, lesson.title.toLowerCase() === n.label.toLowerCase()))).join("")}${
        map.id !== "teachings" && instruction
          ? (n.instructionIds || n.engineIds)
              .filter((id) => E?.MOVES?.[id])
              .map((id) =>
                n.supplementalIds?.includes(id) ||
                (n.instructionIds.length > 1 && id !== n.instructionIds[0])
                  ? `<details class="atlas-variation"><summary>${esc(E.MOVES[id].name)}</summary>${instruction(id)}</details>`
                  : instruction(id),
              )
              .join("")
          : ""
      }${(n.sections || []).map((section) => `<section class="atlas-written-lesson"><h3>${esc(section.heading)}</h3>${section.paragraphs.map((text) => `<p>${esc(text)}</p>`).join("")}</section>`).join("")}${extras ? extras(key) : ""}<h3>Videos</h3>${videos(n.videoIds)}`,
    };
  }
  function openMap(root, id) {
    const teaching = root.querySelector(".atlas-teachings");
    if (teaching) teaching.open = id === "teachings";
    for (const panel of root.querySelectorAll("[data-atlas-tool]"))
      panel.open = panel.dataset.atlasTool === id;
    layout(root);
    const panel =
      [...root.querySelectorAll("[data-atlas-tool]")].find((p) => p.dataset.atlasTool === id) ||
      (id === "teachings" ? teaching : null);
    panel?.scrollIntoView({ block: "start" });
  }
  function highlight(root, key) {
    for (const line of root.querySelectorAll(".atlas-edge")) {
      const connected = line.dataset.edgeFrom === key || line.dataset.edgeTo === key;
      line.classList.toggle("atlas-muted", !!key && !connected);
      line.classList.toggle("atlas-highlight", !!key && connected);
    }
  }
  const bound = new WeakSet();
  function scaleMap(box, scale) {
    const canvas = box.querySelector(".atlas-canvas"),
      surface = box.querySelector(".atlas-surface"),
      width = Number(canvas.dataset.width),
      height = Number(canvas.dataset.height);
    box.dataset.zoom = String(scale);
    canvas.style.transformOrigin = "top left";
    canvas.style.transform = `scale(${scale})`;
    surface.style.width = width * scale + "px";
    surface.style.height = height * scale + "px";
    box.style.height = Math.min(height * scale + 2, 600) + "px";
  }
  function zoomAt(box, scale, x, y, anchor) {
    const old = Number(box.dataset.zoom),
      min = box.clientWidth / 1000;
    scale = Math.max(min, Math.min(2.5, scale));
    const point = anchor || { x: (box.scrollLeft + x) / old, y: (box.scrollTop + y) / old };
    scaleMap(box, scale);
    box.scrollLeft = point.x * scale - x;
    box.scrollTop = point.y * scale - y;
  }
  function bindZoom(box) {
    if (bound.has(box)) return;
    bound.add(box);
    let pinch = null,
      suppressUntil = 0;
    const pair = (e) => {
      const a = e.touches[0],
        b = e.touches[1],
        r = box.getBoundingClientRect();
      return {
        distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        x: (a.clientX + b.clientX) / 2 - r.left,
        y: (a.clientY + b.clientY) / 2 - r.top,
      };
    };
    box.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 2) return;
        const p = pair(e),
          scale = Number(box.dataset.zoom);
        pinch = {
          ...p,
          scale,
          anchor: { x: (box.scrollLeft + p.x) / scale, y: (box.scrollTop + p.y) / scale },
        };
        e.preventDefault();
      },
      { passive: false },
    );
    box.addEventListener(
      "touchmove",
      (e) => {
        if (!pinch || e.touches.length !== 2) return;
        e.preventDefault();
        const p = pair(e);
        zoomAt(
          box,
          (pinch.scale * p.distance) / Math.max(1, pinch.distance),
          p.x,
          p.y,
          pinch.anchor,
        );
        suppressUntil = Date.now() + 350;
      },
      { passive: false },
    );
    const end = (e) => {
      if (pinch && e.touches.length < 2) {
        pinch = null;
        suppressUntil = Date.now() + 350;
      }
    };
    box.addEventListener("touchend", end);
    box.addEventListener("touchcancel", end);
    box.addEventListener(
      "click",
      (e) => {
        if (Date.now() < suppressUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    box.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        const r = box.getBoundingClientRect();
        zoomAt(
          box,
          Number(box.dataset.zoom) * Math.exp(-e.deltaY * 0.01),
          e.clientX - r.left,
          e.clientY - r.top,
        );
      },
      { passive: false },
    );
    box.addEventListener("keydown", (e) => {
      if (e.target !== box || !["+", "=", "-", "0"].includes(e.key)) return;
      e.preventDefault();
      zoomAt(
        box,
        e.key === "0"
          ? box.clientWidth / 1000
          : Number(box.dataset.zoom) * (e.key === "-" ? 0.8 : 1.25),
        box.clientWidth / 2,
        box.clientHeight / 2,
      );
    });
  }
  function layout(root) {
    for (const box of root.querySelectorAll(".atlas-scroll")) {
      if (!box.clientWidth) continue;
      const canvas = box.querySelector(".atlas-canvas");
      canvas.dataset.height = String(canvas.scrollHeight);
      const fit = Math.min(1, box.clientWidth / 1000),
        previous = Number(box.dataset.fit),
        zoom = Number(box.dataset.zoom);
      scaleMap(
        box,
        !zoom || Math.abs(zoom - previous) < 0.001 ? fit : Math.max(fit, Math.min(2.5, zoom)),
      );
      box.dataset.fit = String(fit);
      bindZoom(box);
    }
  }
  return { render, detail, videos, layout, openMap, highlight, data: D };
});
