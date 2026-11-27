// Beta guided session: screen and study generators (Phases 1 and 2).
//
// Reuses the app's engine (app.js globals): buildScoreFromFragments,
// renderXml, play, stopPlayback. The score container (#osmd-container) is
// moved into this screen while the guided tab is open and moved back to the
// Lab when the Lab tab is open. Backing and tempo are passed to the engine
// through the Lab's own controls, so playback works exactly as in the Lab.

(function () {
  const C = BSL_CURRICULUM;
  const P = window.BSLProgress;
  const root = document.getElementById('guidedView');
  if (!root || !P) return;

  // ---- strings (English and Italian; other languages fall back to English) --

  const STRINGS = {
    en: {
      title: 'Guided session',
      intro: 'Work on one unit at a time. Your progress is saved in this browser.',
      loading: 'Loading…',
      st_new: 'New', st_focus: 'In focus', st_acquired: 'Acquired',
      inFocus: 'Units in focus',
      workOn: 'Work on it', working: 'Working on it',
      nextUnit: 'Next unit: {u}', start: 'Start', postpone: 'Postpone',
      postponedNote: '{u} postponed until tomorrow.',
      nothingFocus: 'No unit in focus.',
      allDone: 'All units are acquired. You can reopen one in “My progress”.',
      ph1: 'Phase 1 · Isolated', ph2: 'Phase 2 · With acquired units', ph3: 'Phase 3 · Another backing', ph4: 'Phase 4 · Free',
      ph1Desc: 'Only rests around the unit, one position at a time. First listen and repeat in the gap, then play along on a single note. Change position after several rounds: at most 2 positions per day.',
      ph2Desc: 'The unit among units you already know. Play it a few times, then hide the score and tap “Done without reading” when you manage it.',
      phSoon: 'This phase arrives in the next beta update. Meanwhile you can go back to Phase 1 or 2.',
      backing: 'Backing', metronomeOnly: 'Metronome only', tempo: 'Tempo',
      listenRepeat: 'Listen and repeat', playAlong: 'Play along', play: 'Play', stop: 'Stop',
      nextPosition: 'Next position', newStudy: 'New study',
      hideScore: 'Hide score', showScore: 'Show score', scoreHidden: 'Score hidden',
      doneNoRead: 'Done without reading',
      nextPhase: 'Next phase →', markAcquired: 'Mark as acquired', reopen: 'Reopen',
      position: 'Position {n} of 4',
      posLegend: 'Positions: beat 1–2 = bar 1, beat 3–4 = bar 2. The number is how many times it was done without reading.',
      phase1Limit: 'Two positions today for this unit. Keep playing them, move to Phase 2, or continue tomorrow.',
      counters: 'Without reading — positions: {p}/{pn} · backings: {b}/{bn} · Phase 2: {f}',
      criteriaMet: 'Criterion met. You decide when the unit is acquired.',
      confirmEarly: 'The criterion is not met yet. Mark {u} as acquired anyway?',
      confirmAcquired: 'Mark {u} as acquired?',
      savedNoRead: 'Saved: position {n}, {b}.', savedNoReadNoBase: 'Saved: position {n}. Choose a backing so it also counts for backings.',
      progress: 'My progress', unit: 'Unit', status: 'Status', phase: 'Phase', positionsCol: 'Positions without reading', basesCol: 'Backings',
      exportBtn: 'Export progress', importBtn: 'Import progress', resetBtn: 'Start over',
      confirmReset: 'Delete all progress in this browser and start again from A1?',
      importOk: 'Progress imported.', importFail: 'Import failed: this is not a BSL progress file.',
      maxFocus: 'Already {n} units in focus.',
      noEngine: 'The score could not be drawn. Check your connection and reload the page.'
    },
    it: {
      title: 'Sessione guidata',
      intro: 'Lavora su un’unità alla volta. I progressi sono salvati in questo browser.',
      loading: 'Caricamento…',
      st_new: 'Nuova', st_focus: 'In studio', st_acquired: 'Acquisita',
      inFocus: 'Unità in studio',
      workOn: 'Lavora su questa', working: 'In lavorazione',
      nextUnit: 'Prossima unità: {u}', start: 'Inizia', postpone: 'Rimanda',
      postponedNote: '{u} rimandata a domani.',
      nothingFocus: 'Nessuna unità in studio.',
      allDone: 'Tutte le unità sono acquisite. Puoi riaprirne una in “I miei progressi”.',
      ph1: 'Fase 1 · Isolata', ph2: 'Fase 2 · Con le unità acquisite', ph3: 'Fase 3 · Un’altra base', ph4: 'Fase 4 · Libera',
      ph1Desc: 'Solo pause intorno all’unità, una posizione alla volta. Prima ascolta e ripeti nel silenzio, poi suona insieme con una sola nota. Cambia posizione dopo vari giri: al massimo 2 posizioni al giorno.',
      ph2Desc: 'L’unità in mezzo a quelle che conosci già. Suonala qualche volta, poi nascondi la partitura e premi “Fatto senza leggere” quando ci riesci.',
      phSoon: 'Questa fase arriva nel prossimo aggiornamento della beta. Intanto puoi tornare alla Fase 1 o 2.',
      backing: 'Base', metronomeOnly: 'Solo metronomo', tempo: 'Tempo',
      listenRepeat: 'Ascolta e ripeti', playAlong: 'Suona insieme', play: 'Suona', stop: 'Stop',
      nextPosition: 'Posizione successiva', newStudy: 'Nuovo studio',
      hideScore: 'Nascondi partitura', showScore: 'Mostra partitura', scoreHidden: 'Partitura nascosta',
      doneNoRead: 'Fatto senza leggere',
      nextPhase: 'Fase successiva →', markAcquired: 'Segna come acquisita', reopen: 'Riapri',
      position: 'Posizione {n} di 4',
      posLegend: 'Posizioni: tempi 1–2 = battuta 1, tempi 3–4 = battuta 2. Il numero indica quante volte è stata fatta senza leggere.',
      phase1Limit: 'Due posizioni oggi per questa unità. Continua a suonarle, passa alla Fase 2 o riprendi domani.',
      counters: 'Senza leggere — posizioni: {p}/{pn} · basi: {b}/{bn} · Fase 2: {f}',
      criteriaMet: 'Criterio raggiunto. Sei tu a decidere quando l’unità è acquisita.',
      confirmEarly: 'Il criterio non è ancora raggiunto. Segnare comunque {u} come acquisita?',
      confirmAcquired: 'Segnare {u} come acquisita?',
      savedNoRead: 'Salvato: posizione {n}, {b}.', savedNoReadNoBase: 'Salvato: posizione {n}. Scegli una base perché conti anche per le basi.',
      progress: 'I miei progressi', unit: 'Unità', status: 'Stato', phase: 'Fase', positionsCol: 'Posizioni senza leggere', basesCol: 'Basi',
      exportBtn: 'Esporta progressi', importBtn: 'Importa progressi', resetBtn: 'Ricomincia da capo',
      confirmReset: 'Cancellare tutti i progressi in questo browser e ripartire da A1?',
      importOk: 'Progressi importati.', importFail: 'Importazione non riuscita: non è un file di progressi BSL.',
      maxFocus: 'Ci sono già {n} unità in studio.',
      noEngine: 'Impossibile disegnare la partitura. Controlla la connessione e ricarica la pagina.'
    }
  };

  function lang() { try { return localStorage.getItem('bslInfoLang') === 'it' ? 'it' : 'en'; } catch (e) { return 'en'; } }
  function t(key, vars) {
    let s = (STRINGS[lang()] || STRINGS.en)[key] || STRINGS.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c])); }

  // ---- state ---------------------------------------------------------------

  let progress = P.load();
  const ui = {
    ready: false,
    unit: null,        // unit id of the study on screen
    phase: null,       // phase shown for that unit
    seq: null,         // unit ids, one per position
    pos: null,         // position of the unit in the study
    hidden: false,     // score hidden
    counted: false,    // this study already counted as played
    doneSaved: false,  // "done without reading" already saved for this study
    msg: ''
  };

  function persist() { P.save(progress); }

  function unitLabel(id) { return id === 'Rest' ? 'Rest' : id; }
  function phaseName(n) { return t('ph' + n); }

  function attacksHtml(id) {
    const pattern = C.units[id] || '0000';
    return '<span class="g-attacks" aria-label="' + pattern + '">' +
      pattern.split('').map(b => '<i class="' + (b === '1' ? 'on' : '') + '"></i>').join('') + '</span>';
  }

  function trackName(id) {
    const tr = (typeof AUDIO_TRACKS !== 'undefined' ? AUDIO_TRACKS : []).find(x => x.id === id);
    return tr ? tr.name : id;
  }

  // ---- engine bridge ---------------------------------------------------------

  function fragmentFor(unitId) {
    if (unitId === 'Rest') return makeRestFragment(state.fragments[0]);
    const f = findFragmentByPatternId(unitId);
    return f ? cloneFragmentForStudy(f) : makeRestFragment(state.fragments[0]);
  }

  function mountScore() {
    const box = document.getElementById('osmd-container');
    if (!box) return;
    const slot = document.getElementById('gScoreSlot');
    if (document.body.getAttribute('data-view') !== 'lab' && slot) {
      if (box.parentNode !== slot) slot.appendChild(box);
    } else {
      const lab = document.querySelector('section.viewer');
      const anchor = document.getElementById('patternRotationLegend');
      if (lab && box.parentNode !== lab) lab.insertBefore(box, anchor);
    }
  }

  async function drawStudy() {
    if (!ui.seq) return;
    const frags = ui.seq.map(fragmentFor);
    state.sequence = frags;
    // no title: the study is two bars and the title only takes space
    state.generatedXml = buildScoreFromFragments(frags, FRAGS_PER_BAR).replace(/<work>[\s\S]*?<\/work>/, '');
    state.events = parsePlaybackEventsFromGeneratedXml(state.generatedXml);
    state.currentStudyMeta = { modeLabel: 'Guided session', bars: 2 };
    mountScore();
    try { await renderXml(state.generatedXml); }
    catch (e) { console.warn(e); ui.msg = t('noEngine'); renderMsg(); }
  }

  // Passes backing and tempo to the Lab controls the engine reads.
  function applyEngineSettings() {
    const sel = document.getElementById('backingSelect');
    if (sel) sel.value = progress.settings.base || '';
    const bpm = document.getElementById('bpmInput');
    if (bpm) bpm.value = progress.settings.bpm;
    const bpmValue = document.getElementById('bpmValue');
    if (bpmValue) bpmValue.textContent = progress.settings.bpm;
    const loop = document.getElementById('loopInput');
    if (loop) loop.checked = true;
  }

  async function playStudy(callResponse) {
    if (!ui.seq) return;
    if (!ui.counted) { P.recordPlayed(progress, ui.unit, ui.pos); ui.counted = true; persist(); renderProgressTable(); }
    applyEngineSettings();
    // The guided session plays without the Lab's harmonic pad.
    const pad = document.getElementById('padSelect');
    const prevPad = pad ? pad.value : '';
    if (pad) pad.value = '';
    try { await play({ callResponse: !!callResponse }); }
    catch (e) { console.warn(e); }
    finally { if (pad) pad.value = prevPad; }
  }

  function stopStudy() { try { stopPlayback(); } catch (e) {} }

  // ---- generators -------------------------------------------------------------

  function randomOf(list) { return list[Math.floor(Math.random() * list.length)]; }

  // Position with the lowest score; ties broken at random.
  function pickPosition(score, exclude) {
    const candidates = [];
    for (let i = 0; i < C.positions; i++) if (!(exclude || []).includes(i)) candidates.push(i);
    if (!candidates.length) return 0;
    const best = Math.min.apply(null, candidates.map(score));
    return randomOf(candidates.filter(i => score(i) === best));
  }

  function phase1Study(unitId, pos) {
    const seq = new Array(C.positions).fill('Rest');
    seq[pos] = unitId;
    return seq;
  }

  function onBeatOk(seq) {
    const ob = C.onBeat, n = seq.length;
    for (let i = 0; i < n; i++) {
      let count = 0;
      for (let k = 0; k < ob.window; k++) if (ob.ids.includes(seq[(i + k) % n])) count++;
      if (count > ob.max) return false;
    }
    return true;
  }

  function phase2Study(unitId, pos) {
    const pool = P.acquiredIds(progress).filter(id => id !== unitId);
    const weighted = [];
    pool.forEach(id => { const w = id === 'Rest' ? 1 : 2; for (let i = 0; i < w; i++) weighted.push(id); });
    const hasSound = pool.some(id => id !== 'Rest');
    let fallback = null;
    for (let attempt = 0; attempt < 300; attempt++) {
      const seq = [];
      for (let i = 0; i < C.positions; i++) seq.push(i === pos ? unitId : (weighted.length ? randomOf(weighted) : 'Rest'));
      if (!onBeatOk(seq)) continue;
      fallback = fallback || seq;
      if (!hasSound || seq.some((id, i) => i !== pos && id !== 'Rest')) return seq;
    }
    return fallback || phase1Study(unitId, pos);
  }

  function newStudy(opts) {
    const id = ui.unit;
    if (!id) return;
    const u = progress.units[id];
    stopStudy();
    if (ui.phase === 1) {
      const todays = P.phase1Today(progress, id);
      let pos;
      if (opts && opts.nextPosition) {
        pos = pickPosition(i => u.played[i], todays.concat(ui.pos == null ? [] : [ui.pos]));
      } else if (todays.length) {
        pos = todays[todays.length - 1];
      } else {
        pos = pickPosition(i => u.played[i]);
      }
      if (!todays.includes(pos)) todays.push(pos);
      ui.seq = phase1Study(id, pos); ui.pos = pos;
    } else {
      // favour positions done without reading the fewest times, then the least played
      const pos = pickPosition(i => u.noRead[i] * 1000 + u.played[i]);
      ui.seq = phase2Study(id, pos); ui.pos = pos;
    }
    ui.counted = false; ui.doneSaved = false; ui.hidden = false; ui.msg = '';
    persist();
    render();
    drawStudy();
  }

  // ---- actions ------------------------------------------------------------------

  function selectUnit(id, phase) {
    const u = progress.units[id];
    if (!u || u.status !== 'focus') return;
    progress.current = id; persist();
    ui.unit = id; ui.phase = phase || u.phase;
    ui.seq = null; ui.pos = null;
    if (ui.phase <= 2) newStudy(); else { stopStudy(); render(); }
  }

  function doneNoRead() {
    if (!ui.seq || !ui.hidden || ui.doneSaved) return;
    const base = progress.settings.base || '';
    P.recordNoRead(progress, ui.unit, ui.pos, base);
    ui.doneSaved = true;
    ui.msg = base ? t('savedNoRead', { n: ui.pos + 1, b: trackName(base) }) : t('savedNoReadNoBase', { n: ui.pos + 1 });
    persist(); render();
  }

  function nextPhase() {
    if (!P.advancePhase(progress, ui.unit)) return;
    persist();
    selectUnit(ui.unit, progress.units[ui.unit].phase);
  }

  function markAcquired(id) {
    const c = P.criteria(progress, id);
    if (!window.confirm(c.met ? t('confirmAcquired', { u: id }) : t('confirmEarly', { u: id }))) return;
    stopStudy();
    P.markAcquired(progress, id); persist();
    ui.unit = null; ui.seq = null;
    openCurrent();
  }

  function startProposed(id) {
    if (!P.startUnit(progress, id)) return;
    persist(); selectUnit(id);
  }

  function postpone(id) { P.postpone(progress, id); persist(); render(); }

  function reopen(id) {
    if (!P.reopen(progress, id)) { window.alert(t('maxFocus', { n: C.maxFocus })); return; }
    persist(); selectUnit(id);
  }

  function exportProgress() {
    const blob = new Blob([P.exportJson(progress)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bsl-progress-' + P.today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importProgress(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        progress = P.importJson(String(reader.result)); persist();
        ui.unit = null; ui.seq = null; openCurrent();
        ui.msg = t('importOk'); renderMsg();
      } catch (e) { window.alert(t('importFail')); }
    };
    reader.readAsText(file);
  }

  function resetProgress() {
    if (!window.confirm(t('confirmReset'))) return;
    stopStudy();
    progress = P.initial(); persist();
    ui.unit = null; ui.seq = null; openCurrent();
  }

  function openCurrent() {
    const id = P.currentId(progress);
    if (id) selectUnit(id); else { ui.unit = null; render(); }
  }

  // ---- rendering ----------------------------------------------------------------

  function renderMsg() {
    const el = document.getElementById('gMsg');
    if (el) el.textContent = ui.msg || '';
  }

  function unitsHtml() {
    const focus = P.focusIds(progress);
    let html = '<div class="g-units">';
    if (!focus.length) html += '<p class="hint">' + esc(t('nothingFocus')) + '</p>';
    focus.forEach(id => {
      const u = progress.units[id];
      const active = id === ui.unit;
      html += '<div class="g-card' + (active ? ' active' : '') + '">' +
        '<div class="g-card-head"><strong class="g-unit-name">' + esc(unitLabel(id)) + '</strong>' + attacksHtml(id) + '</div>' +
        '<div class="g-card-phase">' + esc(phaseName(u.phase)) + '</div>' +
        (active ? '<span class="g-card-tag">' + esc(t('working')) + '</span>'
                : '<button type="button" class="secondary" data-act="select" data-id="' + id + '">' + esc(t('workOn')) + '</button>') +
        '</div>';
    });
    const prop = P.proposal(progress);
    if (prop && !prop.postponed) {
      html += '<div class="g-card g-proposal">' +
        '<div class="g-card-head"><strong>' + esc(t('nextUnit', { u: prop.id })) + '</strong>' + attacksHtml(prop.id) + '</div>' +
        '<div class="row"><button type="button" class="primary" data-act="start" data-id="' + prop.id + '">' + esc(t('start')) + '</button>' +
        (focus.length ? '<button type="button" class="secondary" data-act="postpone" data-id="' + prop.id + '">' + esc(t('postpone')) + '</button>' : '') +
        '</div></div>';
    } else if (prop && prop.postponed) {
      html += '<p class="hint g-postponed">' + esc(t('postponedNote', { u: prop.id })) + '</p>';
    } else if (!focus.length) {
      html += '<p class="hint">' + esc(t('allDone')) + '</p>';
    }
    return html + '</div>';
  }

  function controlsHtml() {
    const tracks = typeof AUDIO_TRACKS !== 'undefined' ? AUDIO_TRACKS : [];
    const s = progress.settings;
    return '<div class="g-controls">' +
      '<label class="g-field"><span>' + esc(t('backing')) + '</span><select id="gBase">' +
      '<option value="">' + esc(t('metronomeOnly')) + '</option>' +
      tracks.map(tr => '<option value="' + esc(tr.id) + '"' + (tr.id === s.base ? ' selected' : '') + '>' + esc(tr.name) + '</option>').join('') +
      '</select></label>' +
      '<label class="g-field"><span>' + esc(t('tempo')) + ': <b id="gBpmValue">' + s.bpm + '</b> BPM</span>' +
      '<input id="gBpm" type="range" min="60" max="140" step="5" value="' + s.bpm + '"></label>' +
      '</div>';
  }

  function positionsHtml(u) {
    let html = '<div class="g-posmap" title="' + esc(t('posLegend')) + '">';
    for (let i = 0; i < C.positions; i++) {
      if (i === 2) html += '<span class="g-barline"></span>';
      html += '<span class="g-pos' + (i === ui.pos ? ' current' : '') + (u.noRead[i] ? ' done' : '') + '">' +
        '<em>' + (i + 1) + '</em><small>' + u.noRead[i] + '</small></span>';
    }
    return html + '</div>';
  }

  function workHtml() {
    const id = ui.unit;
    if (!id) return '';
    const u = progress.units[id];
    const c = P.criteria(progress, id);
    const k = C.acquiredCriteria;

    let steps = '<div class="g-steps">';
    for (let n = 1; n <= 4; n++) {
      const reachable = n <= u.phase;
      steps += '<button type="button" class="g-step' + (n === ui.phase ? ' active' : '') + '"' +
        (reachable ? ' data-act="phase" data-phase="' + n + '"' : ' disabled') + '>' + esc(t('ph' + n).split(' · ')[0]) + '</button>';
    }
    steps += '</div>';

    let body = '';
    if (ui.phase === 1 || ui.phase === 2) {
      const todays = P.phase1Today(progress, id);
      const limit = ui.phase === 1 && todays.length >= C.phase1MaxPositionsPerDay;
      let actions = '';
      if (ui.phase === 1) {
        actions =
          '<button type="button" class="accent-yellow" data-act="listen">' + esc(t('listenRepeat')) + '</button>' +
          '<button type="button" class="accent-yellow" data-act="play">' + esc(t('playAlong')) + '</button>' +
          '<button type="button" class="danger" data-act="stop">' + esc(t('stop')) + '</button>' +
          '<button type="button" class="secondary" data-act="nextpos"' + (limit ? ' disabled' : '') + '>' + esc(t('nextPosition')) + '</button>';
      } else {
        actions =
          '<button type="button" class="accent-yellow" data-act="play">' + esc(t('play')) + '</button>' +
          '<button type="button" class="danger" data-act="stop">' + esc(t('stop')) + '</button>' +
          '<button type="button" class="secondary" data-act="new">' + esc(t('newStudy')) + '</button>' +
          '<button type="button" class="secondary" data-act="hide">' + esc(ui.hidden ? t('showScore') : t('hideScore')) + '</button>' +
          '<button type="button" class="primary" data-act="done"' + (ui.hidden && !ui.doneSaved ? '' : ' disabled') + '>' + esc(t('doneNoRead')) + '</button>';
      }
      const pills = (ui.seq || []).map((sid, i) =>
        '<span class="pill ' + (sid === 'Rest' ? 'quality-rest' : (sid[0] === 'B' ? 'quality-b' : 'quality-a')) + (i === ui.pos ? ' g-pill-focus' : '') + '">' +
        esc(unitLabel(sid)) + '</span>').join('');
      body =
        '<p class="hint">' + esc(t(ui.phase === 1 ? 'ph1Desc' : 'ph2Desc')) + '</p>' +
        controlsHtml() +
        '<div class="g-actions row">' + actions + '</div>' +
        (limit ? '<p class="hint g-limit">' + esc(t('phase1Limit')) + '</p>' : '') +
        '<div class="g-studyline"><span class="g-poslabel">' + (ui.pos != null ? esc(t('position', { n: ui.pos + 1 })) : '') + '</span>' +
        positionsHtml(u) + '</div>' +
        '<div class="g-pills' + (ui.hidden ? ' g-hidden' : '') + '">' + pills + '</div>' +
        '<div id="gScoreSlot" class="g-score' + (ui.hidden ? ' g-hidden' : '') + '" data-hidden-label="' + esc(t('scoreHidden')) + '"></div>';
    } else {
      body = '<p class="hint">' + esc(t('phSoon')) + '</p>';
    }

    const counters =
      '<p class="g-counters">' + esc(t('counters', {
        p: c.positions, pn: k.positions, b: c.bases, bn: k.bases, f: c.phase2 ? '✓' : '–'
      })) + (c.met ? ' <b>' + esc(t('criteriaMet')) + '</b>' : '') + '</p>';

    const footer = '<div class="g-footer row">' +
      (ui.phase === u.phase && u.phase < 4 ? '<button type="button" class="secondary" data-act="nextphase">' + esc(t('nextPhase')) + '</button>' : '') +
      '<button type="button" class="secondary" data-act="acquired" data-id="' + id + '">' + esc(t('markAcquired')) + '</button>' +
      '</div>';

    return '<div class="g-work">' +
      '<div class="g-work-head"><strong class="g-unit-name big">' + esc(unitLabel(id)) + '</strong>' + attacksHtml(id) +
      '<span class="g-phase-title">' + esc(phaseName(ui.phase)) + '</span></div>' +
      steps + body + '<p id="gMsg" class="g-msg"></p>' + counters + footer + '</div>';
  }

  function progressTableHtml() {
    const order = C.initialAcquired.concat(C.entryOrder.filter(id => !C.initialAcquired.includes(id)));
    Object.keys(C.units).forEach(id => { if (!order.includes(id)) order.push(id); });
    const rows = order.map(id => {
      const u = progress.units[id];
      const c = P.criteria(progress, id);
      const action = u.status === 'acquired' && id !== 'Rest'
        ? '<button type="button" class="secondary g-small" data-act="reopen" data-id="' + id + '">' + esc(t('reopen')) + '</button>' : '';
      return '<tr class="g-row-' + u.status + '"><td><strong>' + esc(unitLabel(id)) + '</strong> ' + attacksHtml(id) + '</td>' +
        '<td>' + esc(t('st_' + u.status)) + '</td>' +
        '<td>' + (u.status === 'focus' ? u.phase : '') + '</td>' +
        '<td>' + (id === 'Rest' ? '' : u.noRead.map(n => n > 0 ? '●' : '○').join(' ') + ' <small>(' + c.positions + '/4)</small>') + '</td>' +
        '<td>' + (id === 'Rest' ? '' : esc(Object.keys(u.bases).map(trackName).join(', ') || '–')) + '</td>' +
        '<td>' + action + '</td></tr>';
    }).join('');
    return '<table class="g-table"><thead><tr><th>' + esc(t('unit')) + '</th><th>' + esc(t('status')) + '</th><th>' + esc(t('phase')) +
      '</th><th>' + esc(t('positionsCol')) + '</th><th>' + esc(t('basesCol')) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function renderProgressTable() {
    const el = document.getElementById('gProgressTable');
    if (el) el.innerHTML = progressTableHtml();
  }

  function render() {
    // keep the score element alive while the screen is rebuilt
    const box = document.getElementById('osmd-container');
    const lab = document.querySelector('section.viewer');
    if (box && lab && root.contains(box)) lab.insertBefore(box, document.getElementById('patternRotationLegend'));
    const wasOpen = root.querySelector('.g-progress') ? root.querySelector('.g-progress').open : false;

    if (!ui.ready) {
      root.innerHTML = '<h2>' + esc(t('title')) + '</h2><p class="hint">' + esc(t('loading')) + '</p>';
      return;
    }
    root.innerHTML =
      '<h2>' + esc(t('title')) + '</h2>' +
      '<p class="hint">' + esc(t('intro')) + '</p>' +
      '<h3 class="g-h3">' + esc(t('inFocus')) + '</h3>' +
      unitsHtml() +
      workHtml() +
      '<details class="g-progress"' + (wasOpen ? ' open' : '') + '><summary>' + esc(t('progress')) + '</summary>' +
      '<div id="gProgressTable">' + progressTableHtml() + '</div>' +
      '<div class="row g-file">' +
      '<button type="button" class="secondary" data-act="export">' + esc(t('exportBtn')) + '</button>' +
      '<button type="button" class="secondary" data-act="import">' + esc(t('importBtn')) + '</button>' +
      '<button type="button" class="secondary" data-act="reset">' + esc(t('resetBtn')) + '</button>' +
      '<input id="gImportFile" type="file" accept="application/json,.json" style="display:none">' +
      '</div></details>';
    mountScore();
    renderMsg();
  }

  // ---- events ---------------------------------------------------------------------

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    const id = btn.getAttribute('data-id');
    switch (btn.getAttribute('data-act')) {
      case 'select': selectUnit(id); break;
      case 'start': startProposed(id); break;
      case 'postpone': postpone(id); break;
      case 'phase': selectUnit(ui.unit, Number(btn.getAttribute('data-phase'))); break;
      case 'listen': playStudy(true); break;
      case 'play': playStudy(false); break;
      case 'stop': stopStudy(); break;
      case 'nextpos': newStudy({ nextPosition: true }); break;
      case 'new': newStudy(); break;
      case 'hide': ui.hidden = !ui.hidden; render(); break;
      case 'done': doneNoRead(); break;
      case 'nextphase': nextPhase(); break;
      case 'acquired': markAcquired(id); break;
      case 'reopen': reopen(id); break;
      case 'export': exportProgress(); break;
      case 'import': document.getElementById('gImportFile').click(); break;
      case 'reset': resetProgress(); break;
    }
  });

  root.addEventListener('change', (e) => {
    if (e.target.id === 'gBase') {
      stopStudy();
      progress.settings.base = e.target.value;
      // Let the engine apply the backing's suggested tempo, then read it back.
      const sel = document.getElementById('backingSelect');
      if (sel) { sel.value = e.target.value; sel.dispatchEvent(new Event('change')); }
      const bpm = Number((document.getElementById('bpmInput') || {}).value || progress.settings.bpm);
      progress.settings.bpm = Math.max(60, Math.min(140, Math.round(bpm / 5) * 5));
      persist(); render();
    } else if (e.target.id === 'gImportFile') {
      importProgress(e.target.files && e.target.files[0]);
      e.target.value = '';
    }
  });

  root.addEventListener('input', (e) => {
    if (e.target.id === 'gBpm') {
      progress.settings.bpm = Number(e.target.value);
      const v = document.getElementById('gBpmValue'); if (v) v.textContent = e.target.value;
      stopStudy(); persist();
    }
  });

  document.addEventListener('bsl:viewchange', (e) => {
    stopStudy();
    mountScore();
    if (e.detail && e.detail.view !== 'lab' && ui.seq) drawStudy();
  });

  document.addEventListener('bsl:languagechange', () => render());

  // ---- start ------------------------------------------------------------------------

  render();
  (function waitForFragments(tries) {
    if (typeof state !== 'undefined' && state.fragments && state.fragments.length) {
      ui.ready = true; openCurrent(); return;
    }
    if (tries > 200) { ui.ready = true; render(); return; }
    setTimeout(() => waitForFragments(tries + 1), 100);
  })(0);
})();
