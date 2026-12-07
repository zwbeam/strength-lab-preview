/* Reading guide: keep state + unfinished workout recoverable as one pair.
 * encode/decode handle rollback journals; packState/unpackState share repeated
 * prescription text in newly marked records. Old unmarked records remain readable.
 * Compression is lossless, not a history summary. Failed integrity checks must
 * block normal writes so the untouched data can still be exported for recovery.
 */
/* Lossless recovery journals and optional sharing for NEW completed records.
 * Legacy v33 records stay unchanged; expanded backups retain every prescription. */
(function (r, f) {
  const api = f(
    typeof module === "object" && module.exports
      ? require("./vendor/lz-string-1.5.0.min.js")
      : r.LZString,
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else r.TrainingJournal = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (LZ) {
  "use strict";
  const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  // Integrity check over UTF-16 code units, including non-BMP notes and lone surrogates.
  function checksum(s) {
    let c = 0xffffffff;
    for (let i = 0; i < s.length; i++) {
      const x = s.charCodeAt(i);
      c = table[(c ^ x) & 255] ^ (c >>> 8);
      c = table[(c ^ (x >>> 8)) & 255] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }
  function validPair(p) {
    return p && [p.state, p.draft].every((x) => x === null || typeof x === "string");
  }
  function pack(s) {
    if (s === null) return null;
    const text = LZ.compressToUTF16(s);
    if (LZ.decompressFromUTF16(text) !== s) throw Error("Recovery compression failed");
    return { text, length: s.length, checksum: checksum(s) };
  }
  function unpack(x) {
    if (x === null) return null;
    if (
      !x ||
      typeof x.text !== "string" ||
      !Number.isInteger(x.length) ||
      x.length < 0 ||
      !Number.isInteger(x.checksum)
    )
      throw Error("Invalid recovery payload");
    const s = LZ.decompressFromUTF16(x.text);
    if (typeof s !== "string" || s.length !== x.length || checksum(s) !== x.checksum)
      throw Error("Damaged recovery payload");
    return s;
  }
  function encode(previous) {
    if (!validPair(previous)) throw Error("Invalid recovery pair");
    const plain = JSON.stringify({ version: 1, state: previous.state, draft: previous.draft });
    if (plain.length < 32768) return plain;
    const compressed = JSON.stringify({
      version: 2,
      encoding: "lz-utf16",
      state: pack(previous.state),
      draft: pack(previous.draft),
    });
    return compressed.length < plain.length ? compressed : plain;
  }
  function decode(raw) {
    if (raw === null) return null;
    const p = JSON.parse(raw);
    if (p?.version === 1 && validPair(p)) return { version: 1, state: p.state, draft: p.draft };
    if (p?.version === 2 && p.encoding === "lz-utf16")
      return { version: 1, state: unpack(p.state), draft: unpack(p.draft) };
    throw Error("Invalid recovery journal");
  }
  const KIND = "shared-prescriptions",
    object = (x) => x && typeof x === "object" && !Array.isArray(x),
    equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function mark(session) {
    return { ...session, planStorage: { kind: KIND, version: 1 } };
  }
  function meta(session) {
    const m = session.planStorage;
    if (!m || m.kind !== KIND) return null;
    if (
      m.version !== 1 ||
      (m.refs !== undefined &&
        (!Array.isArray(m.refs) ||
          new Set(m.refs).size !== m.refs.length ||
          m.refs.some((x) => !["plan", "originalPlan"].includes(x))))
    )
      throw Error("Unsupported shared prescription references");
    return m;
  }
  function items(session) {
    if (
      !Array.isArray(session.items) ||
      session.items.some((r) => !object(r.prescription) || r.prescription.id !== r.id)
    )
      throw Error("Incomplete shared prescription records");
    return session.items.map((r) => r.prescription);
  }
  function unpackSession(input) {
    let session = input;
    let stored = meta(session);
    if (stored?.prescriptions !== undefined) {
      const restored = JSON.parse(unpack(stored.prescriptions));
      if (
        !Array.isArray(restored) ||
        !Array.isArray(session.items) ||
        restored.length !== session.items.length ||
        restored.some(
          (r, i) =>
            !object(r) ||
            r.id !== session.items[i].id ||
            !equal(session.items[i].prescription, { id: r.id }),
        )
      )
        throw Error("Conflicting stored prescriptions");
      session = {
        ...session,
        items: session.items.map((r, i) => ({ ...r, prescription: restored[i] })),
        planStorage: { ...stored },
      };
      delete session.planStorage.prescriptions;
      stored = session.planStorage;
    }
    if (stored?.snapshots !== undefined) {
      if (
        !object(stored.snapshots) ||
        Object.keys(stored.snapshots).some((k) => !["plan", "originalPlan"].includes(k))
      )
        throw Error("Invalid stored plan snapshots");
      session = { ...session, planStorage: { ...stored } };
      delete session.planStorage.snapshots;
      for (const [key, value] of Object.entries(stored.snapshots)) {
        if (!equal(session[key], { items: [] })) throw Error("Conflicting stored plan snapshot");
        const restored = JSON.parse(unpack(value));
        if (!object(restored) || !Array.isArray(restored.items))
          throw Error("Invalid stored plan snapshot");
        session[key] = restored;
      }
    }
    const m = meta(session);
    if (!m?.refs?.length) return session;
    const prescriptions = items(session);
    if (!Number.isInteger(m.checksum) || checksum(JSON.stringify(prescriptions)) !== m.checksum)
      throw Error("Damaged shared prescription references");
    const next = { ...session, planStorage: { ...m } };
    delete next.planStorage.refs;
    delete next.planStorage.checksum;
    for (const key of m.refs) {
      const plan = session[key];
      if (
        !object(plan) ||
        !Array.isArray(plan.items) ||
        (plan.items.length && !equal(plan.items, prescriptions))
      )
        throw Error("Conflicting shared prescription plan");
      next[key] = { ...plan, items: prescriptions.map((r) => ({ ...r })) };
    }
    return next;
  }
  function packSession(input) {
    const session = unpackSession(input),
      m = meta(session);
    if (!m) return session;
    const prescriptions = items(session),
      refs = [],
      next = { ...session };
    for (const key of ["plan", "originalPlan"]) {
      const plan = session[key];
      if (
        plan?.coachVersion === 1 &&
        !plan.composition &&
        !plan.curriculumParts &&
        !plan.coreFollowUp &&
        equal(plan.items, prescriptions)
      ) {
        next[key] = { ...plan, items: [] };
        refs.push(key);
      }
    }
    if (refs.length)
      next.planStorage = { ...m, refs, checksum: checksum(JSON.stringify(prescriptions)) };
    const snapshots = {};
    for (const key of ["plan", "originalPlan"]) {
      if (
        !next[key] ||
        next[key].composition ||
        next[key].curriculumParts ||
        next[key].coreFollowUp
      )
        continue;
      const raw = JSON.stringify(next[key]);
      if (raw.length < 1024) continue;
      const compressed = pack(raw);
      if (JSON.stringify(compressed).length + 32 >= raw.length) continue;
      snapshots[key] = compressed;
      next[key] = { items: [] };
    }
    if (Object.keys(snapshots).length) next.planStorage = { ...(next.planStorage || m), snapshots };
    if (refs.length) {
      const payload = pack(JSON.stringify(prescriptions));
      if (JSON.stringify(payload).length + 64 < JSON.stringify(prescriptions).length) {
        next.items = session.items.map((r) => ({ ...r, prescription: { id: r.id } }));
        next.planStorage = { ...next.planStorage, prescriptions: payload };
      }
    }
    return next;
  }
  function packState(s) {
    return { ...s, sessions: s.sessions.map(packSession) };
  }
  function unpackState(s) {
    return { ...s, sessions: s.sessions.map(unpackSession) };
  }
  return { encode, decode, checksum, markSession: mark, packState, unpackState };
});
