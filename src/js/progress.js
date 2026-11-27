// Beta guided session: the student's progress, unit by unit.
//
// Saved in this browser (localStorage) and exportable as a JSON file.
// Studies are not saved here: continuity follows the units.

window.BSLProgress = (function () {
  const KEY = 'bslBeta.progress.v1';
  const C = BSL_CURRICULUM;

  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function blankUnit() {
    return {
      status: 'new',          // new | focus | acquired
      phase: 0,               // highest phase reached (1-4) while in focus
      played: [0, 0, 0, 0],   // studies played, per position
      noRead: [0, 0, 0, 0],   // "done without reading", per position
      bases: {},              // backing id -> "done without reading" count
      phase2Done: false,
      since: null,
      acquiredOn: null,
      phase1Day: { date: '', positions: [] }
    };
  }

  function initial() {
    const units = {};
    Object.keys(C.units).forEach(id => { units[id] = blankUnit(); });
    C.initialAcquired.forEach(id => { if (units[id]) units[id].status = 'acquired'; });
    C.initialFocus.forEach(id => {
      if (!units[id]) return;
      units[id].status = 'focus'; units[id].phase = 1; units[id].since = today();
    });
    return {
      app: 'BSL-beta', version: 1, createdOn: today(),
      units, current: C.initialFocus[0] || null, postponed: null,
      settings: { base: '', bpm: C.defaultBpm }
    };
  }

  // Accepts older or hand-edited files: adds units that are missing,
  // fills missing fields, drops units no longer in the curriculum.
  function normalize(p) {
    const fresh = initial();
    const units = {};
    Object.keys(C.units).forEach(id => {
      const u = Object.assign(blankUnit(), (p.units && p.units[id]) || (fresh.units[id]));
      ['played', 'noRead'].forEach(k => {
        const arr = Array.isArray(u[k]) ? u[k].slice(0, C.positions) : [];
        while (arr.length < C.positions) arr.push(0);
        u[k] = arr.map(n => Number(n) || 0);
      });
      if (!u.bases || typeof u.bases !== 'object') u.bases = {};
      if (!u.phase1Day || !Array.isArray(u.phase1Day.positions)) u.phase1Day = { date: '', positions: [] };
      if (!['new', 'focus', 'acquired'].includes(u.status)) u.status = 'new';
      if (u.status === 'focus' && !u.phase) u.phase = 1;
      units[id] = u;
    });
    return {
      app: 'BSL-beta', version: 1, createdOn: p.createdOn || today(),
      units, current: p.current || null, postponed: p.postponed || null,
      settings: Object.assign({ base: '', bpm: C.defaultBpm }, p.settings || {})
    };
  }

  function isValid(p) { return p && typeof p === 'object' && p.version === 1 && p.units && typeof p.units === 'object'; }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (isValid(p)) return normalize(p); }
    } catch (e) { console.warn('Progress not readable, starting fresh:', e); }
    return initial();
  }

  function save(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); return true; }
    catch (e) { console.warn('Progress not saved:', e); return false; }
  }

  // ---- queries -------------------------------------------------------------

  function idsWith(p, status) { return Object.keys(p.units).filter(id => p.units[id].status === status); }
  function focusIds(p) {
    // keep entry order so the screen is stable
    const order = C.entryOrder.concat(Object.keys(C.units));
    return idsWith(p, 'focus').sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
  function acquiredIds(p) { return idsWith(p, 'acquired'); }

  function currentId(p) {
    const focus = focusIds(p);
    if (p.current && focus.includes(p.current)) return p.current;
    return focus[0] || null;
  }

  // Next unit the app proposes, or null. { id, postponed }
  function proposal(p) {
    const focus = focusIds(p);
    if (focus.length >= C.maxFocus) return null;
    if (focus.some(id => (p.units[id].phase || 1) < C.openSecondAtPhase)) return null;
    const id = C.entryOrder.find(u => p.units[u] && p.units[u].status === 'new');
    if (!id) return null;
    const postponed = !!(focus.length && p.postponed && p.postponed.unit === id && p.postponed.until > today());
    return { id, postponed };
  }

  function criteria(p, id) {
    const u = p.units[id];
    const positions = u.noRead.filter(n => n > 0).length;
    const bases = Object.keys(u.bases).filter(b => u.bases[b] > 0).length;
    const k = C.acquiredCriteria;
    return {
      positions, bases, phase2: !!u.phase2Done,
      met: positions >= k.positions && bases >= k.bases && (!k.phase2 || u.phase2Done)
    };
  }

  // ---- changes -------------------------------------------------------------

  function startUnit(p, id) {
    const u = p.units[id];
    if (!u || u.status === 'focus' || focusIds(p).length >= C.maxFocus) return false;
    u.status = 'focus'; u.phase = 1; u.since = today();
    p.current = id; p.postponed = null;
    return true;
  }

  function postpone(p, id) {
    const d = new Date(); d.setDate(d.getDate() + 1);
    const until = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    p.postponed = { unit: id, until };
  }

  function advancePhase(p, id) {
    const u = p.units[id];
    if (!u || u.status !== 'focus' || u.phase >= 4) return false;
    if (u.phase === 2) u.phase2Done = true;
    u.phase += 1;
    return true;
  }

  function markAcquired(p, id) {
    const u = p.units[id];
    if (!u) return;
    u.status = 'acquired'; u.acquiredOn = today();
    if (p.current === id) p.current = null;
  }

  // Back into focus, at Phase 2: counters are kept.
  function reopen(p, id) {
    const u = p.units[id];
    if (!u || u.status !== 'acquired' || id === 'Rest' || focusIds(p).length >= C.maxFocus) return false;
    u.status = 'focus'; u.phase = Math.max(2, u.phase || 0); u.since = today();
    p.current = id;
    return true;
  }

  function recordPlayed(p, id, pos) { p.units[id].played[pos] += 1; }

  function recordNoRead(p, id, pos, base) {
    const u = p.units[id];
    u.noRead[pos] += 1;
    if (base) u.bases[base] = (u.bases[base] || 0) + 1;
  }

  // Phase 1 positions already used today for this unit.
  function phase1Today(p, id) {
    const u = p.units[id];
    if (u.phase1Day.date !== today()) u.phase1Day = { date: today(), positions: [] };
    return u.phase1Day.positions;
  }

  // ---- file ----------------------------------------------------------------

  function exportJson(p) { return JSON.stringify(Object.assign({ exportedAt: new Date().toISOString() }, p), null, 2); }

  function importJson(text) {
    const p = JSON.parse(text);
    if (!isValid(p)) throw new Error('not a BSL progress file');
    return normalize(p);
  }

  return {
    today, load, save, initial, focusIds, acquiredIds, currentId, proposal, criteria,
    startUnit, postpone, advancePhase, markAcquired, reopen, recordPlayed, recordNoRead,
    phase1Today, exportJson, importJson
  };
})();
