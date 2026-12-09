// Phrase bank (beta): the "My phrases" tab.
//
// Lists the voted phrases with their map of backings, filters by backing and
// vote, plays a phrase over any backing (and lets you vote it there), and
// deletes a phrase only on request. Playing here borrows the app's engine;
// the generator's study is put back when you return to the Generator tab.

(function () {
  const B = window.BSLPhrases;
  const root = document.getElementById('myPhrasesView');
  if (!B || !root) return;

  const STRINGS = {
    en: {
      tabGen: 'Generator', tabBank: 'My phrases', title: 'My phrases',
      intro: 'Phrases you voted in the generator. Play one over any backing and vote it there too.',
      fBase: 'Backing', fVote: 'Vote', all: 'All', likes: '👍 Liked', dislikes: '👎 Disliked',
      playOn: 'Play over', metronomeOnly: 'Metronome only', tempo: 'Tempo', stop: 'Stop',
      count: '{n} phrases', count1: '1 phrase', none: 'No phrase with these filters. Vote phrases in the Generator (Random, Hybrid Pattern, Creative Flow).',
      loading: 'Loading the phrase bank…', pick: 'Press ▶ on a phrase to see and hear it.',
      selected: 'Phrase on screen:', play: 'Play', del: 'Delete', units: 'Phrase', map: 'Backings', actions: '',
      legend: '👍 liked · 👎 disliked · grey = not tested', notTested: 'not tested',
      voteHere: 'Vote on {b}', needBase: 'Choose a backing to vote.',
      suggestDelete: 'Disliked on {n} backings. You may delete it.',
      confirmDelete: 'Delete the phrase {p} and all its votes?'
    },
    it: {
      tabGen: 'Generatore', tabBank: 'Le mie frasi', title: 'Le mie frasi',
      intro: 'Le frasi votate nel generatore. Suonane una su qualsiasi base e votala anche lì.',
      fBase: 'Base', fVote: 'Voto', all: 'Tutte', likes: '👍 Mi piace', dislikes: '👎 Non mi piace',
      playOn: 'Suona su', metronomeOnly: 'Solo metronomo', tempo: 'Tempo', stop: 'Stop',
      count: '{n} frasi', count1: '1 frase', none: 'Nessuna frase con questi filtri. Vota le frasi nel Generatore (Random, Hybrid Pattern, Creative Flow).',
      loading: 'Caricamento della banca di frasi…', pick: 'Premi ▶ su una frase per vederla e ascoltarla.',
      selected: 'Frase sullo schermo:', play: 'Suona', del: 'Elimina', units: 'Frase', map: 'Basi', actions: '',
      legend: '👍 mi piace · 👎 non mi piace · grigio = non provata', notTested: 'non provata',
      voteHere: 'Vota su {b}', needBase: 'Scegli una base per votare.',
      suggestDelete: 'Non piace su {n} basi. Puoi eliminarla.',
      confirmDelete: 'Eliminare la frase {p} e tutti i suoi voti?'
    },
    pt: {
      tabGen: 'Gerador', tabBank: 'Minhas frases', title: 'Minhas frases',
      intro: 'As frases votadas no gerador. Toque uma sobre qualquer base e vote também ali.',
      fBase: 'Base', fVote: 'Voto', all: 'Todas', likes: '👍 Gostei', dislikes: '👎 Não gostei',
      playOn: 'Tocar sobre', metronomeOnly: 'Só metrônomo', tempo: 'Andamento', stop: 'Parar',
      count: '{n} frases', count1: '1 frase', none: 'Nenhuma frase com esses filtros. Vote frases no Gerador (Random, Hybrid Pattern, Creative Flow).',
      loading: 'Carregando o banco de frases…', pick: 'Toque ▶ numa frase para ver e ouvir.',
      selected: 'Frase na tela:', play: 'Tocar', del: 'Apagar', units: 'Frase', map: 'Bases', actions: '',
      legend: '👍 gostei · 👎 não gostei · cinza = não testada', notTested: 'não testada',
      voteHere: 'Votar em {b}', needBase: 'Escolha uma base para votar.',
      suggestDelete: 'Não gostei em {n} bases. Você pode apagá-la.',
      confirmDelete: 'Apagar a frase {p} e todos os seus votos?'
    },
    es: {
      tabGen: 'Generador', tabBank: 'Mis frases', title: 'Mis frases',
      intro: 'Las frases votadas en el generador. Toca una sobre cualquier base y vótala también ahí.',
      fBase: 'Base', fVote: 'Voto', all: 'Todas', likes: '👍 Me gusta', dislikes: '👎 No me gusta',
      playOn: 'Tocar sobre', metronomeOnly: 'Solo metrónomo', tempo: 'Tempo', stop: 'Parar',
      count: '{n} frases', count1: '1 frase', none: 'Ninguna frase con estos filtros. Vota frases en el Generador (Random, Hybrid Pattern, Creative Flow).',
      loading: 'Cargando el banco de frases…', pick: 'Pulsa ▶ en una frase para verla y oírla.',
      selected: 'Frase en pantalla:', play: 'Tocar', del: 'Borrar', units: 'Frase', map: 'Bases', actions: '',
      legend: '👍 me gusta · 👎 no me gusta · gris = no probada', notTested: 'no probada',
      voteHere: 'Votar en {b}', needBase: 'Elige una base para votar.',
      suggestDelete: 'No gusta en {n} bases. Puedes borrarla.',
      confirmDelete: '¿Borrar la frase {p} y todos sus votos?'
    }
  };
  function lang() { try { const l = localStorage.getItem('bslInfoLang'); return STRINGS[l] ? l : 'en'; } catch (e) { return 'en'; } }
  function t(key, vars) {
    let s = STRINGS[lang()][key] || STRINGS.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c])); }
  const $ = (id) => document.getElementById(id);
  const TRACKS = typeof AUDIO_TRACKS !== 'undefined' ? AUDIO_TRACKS : [];
  // Suggest deleting a phrase disliked on at least this many backings.
  const SUGGEST_DELETE_AFTER = 3;

  // ---- remembered choices (this browser) -----------------------------------

  function readJson(key, fallback) {
    try { return Object.assign({}, fallback, JSON.parse(localStorage.getItem(key) || '{}')); } catch (e) { return Object.assign({}, fallback); }
  }
  function writeJson(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

  const filters = readJson('bslPhrases.filters', { base: '', vote: 'like' });
  const firstTrack = TRACKS[0] || { id: '', suggestedBpm: 100 };
  const playSet = readJson('bslPhrases.play', { base: firstTrack.id, bpm: firstTrack.suggestedBpm || 100 });
  let selectedKey = null;
  let snapshot = null;   // the generator's study while this tab borrows the engine

  // ---- tabs ------------------------------------------------------------------

  function currentView() { return document.body.getAttribute('data-view') === 'bank' ? 'bank' : 'gen'; }

  function showView(view) {
    if (view !== 'bank') view = 'gen';
    const before = document.body.getAttribute('data-view');
    document.body.setAttribute('data-view', view);
    document.querySelectorAll('.view-tab').forEach(b => {
      const on = b.getAttribute('data-view') === view;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    try { localStorage.setItem('bslPhrases.view', view); } catch (e) {}
    if (before === view) return;
    try { stopPlayback(); } catch (e) {}
    if (view === 'gen') restoreGenerator(); else render();
  }

  function renderTabs() {
    document.querySelectorAll('.view-tab').forEach(b => {
      b.textContent = t(b.getAttribute('data-view') === 'bank' ? 'tabBank' : 'tabGen');
    });
  }

  // ---- engine: borrow and give back ------------------------------------------

  function takeSnapshot() {
    if (snapshot) return;
    snapshot = {
      sequence: state.sequence, generatedXml: state.generatedXml, events: state.events,
      meta: state.currentStudyMeta, phraseSource: state.phraseSource,
      base: ($('backingSelect') || {}).value || '', bpm: ($('bpmInput') || {}).value
    };
  }

  function scoreBox() { return $('osmd-container'); }

  function parkScoreInGenerator() {
    const box = scoreBox(), viewer = document.querySelector('section.viewer');
    if (box && viewer && box.parentNode !== viewer) viewer.insertBefore(box, $('phrasePanel'));
  }

  async function restoreGenerator() {
    parkScoreInGenerator();
    if (!snapshot) return;
    const s = snapshot; snapshot = null; selectedKey = null;
    state.sequence = s.sequence; state.generatedXml = s.generatedXml; state.events = s.events;
    state.currentStudyMeta = s.meta; state.phraseSource = s.phraseSource;
    if ($('backingSelect')) $('backingSelect').value = s.base;
    if ($('bpmInput') && s.bpm) { $('bpmInput').value = s.bpm; if ($('bpmValue')) $('bpmValue').textContent = s.bpm; }
    if (typeof updatePlayButtonState === 'function') updatePlayButtonState();
    B.render();
    if (s.generatedXml) { try { await renderXml(s.generatedXml); } catch (e) { console.warn(e); } }
    else {
      const box = scoreBox();
      const dict = (window.BSL_I18N_CONTENT || {})[lang()] || {};
      if (box) box.innerHTML = '<div class="empty" data-i18n="emptyScore">' + (dict.emptyScore || 'Notation will appear here.') + '</div>';
    }
  }

  function fragmentFor(unit) {
    if (unit === 'Rest') return makeRestFragment(state.fragments[0]);
    const f = findFragmentByPatternId(unit);
    return f ? cloneFragmentForStudy(f) : makeRestFragment(state.fragments[0]);
  }

  async function showPhrase(key) {
    const p = B.bank.phrases[key];
    if (!p || !state.fragments.length) return false;
    takeSnapshot();
    try { stopPlayback(); } catch (e) {}
    selectedKey = key;
    const frags = p.units.map(fragmentFor);
    state.sequence = frags;
    // no title: two bars only
    state.generatedXml = buildScoreFromFragments(frags, FRAGS_PER_BAR);
    state.events = parsePlaybackEventsFromGeneratedXml(state.generatedXml);
    state.currentStudyMeta = { modeLabel: 'My phrases', bars: 2 };
    state.phraseSource = null;
    renderSelected(); renderList();
    const slot = $('mpScoreSlot'), box = scoreBox();
    if (slot && box && box.parentNode !== slot) slot.appendChild(box);
    try {
      await renderXml(state.generatedXml);
      // two bars only: no title above them
      if (state.osmd) { state.osmd.setOptions({ drawTitle: false }); state.osmd.render(); applyScoreDarkMode(); }
    } catch (e) { console.warn(e); }
    return true;
  }

  async function playPhrase(key) {
    if (!(await showPhrase(key))) return;
    if ($('backingSelect')) $('backingSelect').value = playSet.base || '';
    if ($('bpmInput')) { $('bpmInput').value = playSet.bpm; if ($('bpmValue')) $('bpmValue').textContent = playSet.bpm; }
    if ($('loopInput')) $('loopInput').checked = true;
    // played without the generator's harmonic pad
    const pad = $('padSelect'); const prevPad = pad ? pad.value : '';
    if (pad) pad.value = '';
    try { await play({ callResponse: false }); } catch (e) { console.warn(e); }
    finally { if (pad) pad.value = prevPad; }
  }

  // ---- list ----------------------------------------------------------------------

  function short(track) {
    const words = track.name.split(/\s+/);
    return words.length > 1 ? words.map(w => w[0]).join('').toUpperCase() : track.name.slice(0, 3);
  }

  function lastDate(p) {
    let d = p.created || '';
    Object.keys(p.bases).forEach(b => p.bases[b].forEach(v => { if (v.date > d) d = v.date; }));
    return d;
  }

  function dislikeCount(key) {
    const p = B.bank.phrases[key];
    return Object.keys(p.bases).filter(b => B.voteOn(key, b) === 'dislike').length;
  }

  function matches(key) {
    const p = B.bank.phrases[key];
    if (filters.base) {
      const v = B.voteOn(key, filters.base);
      return filters.vote === 'all' ? !!v : v === filters.vote;
    }
    if (filters.vote === 'all') return true;
    return Object.keys(p.bases).some(b => B.voteOn(key, b) === filters.vote);
  }

  function pills(units) {
    return units.map(u => '<span class="pill ' + (u === 'Rest' ? 'quality-rest' : (u[0] === 'B' ? 'quality-b' : 'quality-a')) + '">' + esc(u) + '</span>').join('');
  }

  function baseMap(key) {
    const p = B.bank.phrases[key];
    return '<span class="mp-map">' + TRACKS.map(tr => {
      const v = B.voteOn(key, tr.id);
      const list = p.bases[tr.id];
      const last = list && list[list.length - 1];
      const info = v ? (v === 'like' ? '👍' : '👎') + (last.bpm ? ' · ' + last.bpm + ' BPM' : '') + ' · ' + String(last.date).slice(0, 10) : t('notTested');
      return '<span class="mp-cell ' + (v === 'like' ? 'mp-like' : v === 'dislike' ? 'mp-dislike' : 'mp-none') + '" title="' + esc(tr.name + ': ' + info) + '">' +
        esc(short(tr)) + (v === 'like' ? ' 👍' : v === 'dislike' ? ' 👎' : '') + '</span>';
    }).join('') + '</span>';
  }

  function renderList() {
    const el = $('mpList');
    if (!el) return;
    if (!B.ready) { el.innerHTML = '<p class="hint">' + esc(t('loading')) + '</p>'; return; }
    const keys = Object.keys(B.bank.phrases).filter(matches)
      .sort((a, b) => lastDate(B.bank.phrases[b]).localeCompare(lastDate(B.bank.phrases[a])));
    $('mpCount').textContent = t(keys.length === 1 ? 'count1' : 'count', { n: keys.length });
    if (!keys.length) { el.innerHTML = '<p class="hint">' + esc(t('none')) + '</p>'; return; }
    const base = playSet.base;
    const baseName = base ? B.trackName(base) : '';
    el.innerHTML = '<table class="mp-table"><thead><tr><th></th><th>' + esc(t('units')) + '</th><th>' + esc(t('map')) +
      '</th><th>' + esc(base ? t('voteHere', { b: baseName }) : '') + '</th><th></th></tr></thead><tbody>' +
      keys.map(key => {
        const p = B.bank.phrases[key];
        const v = base ? B.voteOn(key, base) : null;
        const dis = base ? '' : ' disabled title="' + esc(t('needBase')) + '"';
        const nDis = dislikeCount(key);
        const suggest = nDis >= SUGGEST_DELETE_AFTER;
        return '<tr data-key="' + esc(key) + '" class="' + (key === selectedKey ? 'mp-selected' : '') + '">' +
          '<td><button type="button" class="accent-yellow mp-play" data-act="play" title="' + esc(t('play')) + '">▶</button></td>' +
          '<td><span class="mp-units" data-act="show">' + pills(p.units) + '</span></td>' +
          '<td>' + baseMap(key) + '</td>' +
          '<td class="mp-votes"><button type="button" class="phrase-vote' + (v === 'like' ? ' on-like' : '') + '" data-act="like"' + dis + '>👍</button>' +
          '<button type="button" class="phrase-vote' + (v === 'dislike' ? ' on-dislike' : '') + '" data-act="dislike"' + dis + '>👎</button></td>' +
          '<td><button type="button" class="secondary mp-del' + (suggest ? ' mp-suggest' : '') + '" data-act="delete" title="' +
          esc(suggest ? t('suggestDelete', { n: nDis }) : t('del')) + '">🗑</button></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderSelected() {
    const el = $('mpSelected');
    if (!el) return;
    const p = selectedKey && B.bank.phrases[selectedKey];
    el.innerHTML = p ? '<strong>' + esc(t('selected')) + '</strong> ' + pills(p.units) : '<span class="hint">' + esc(t('pick')) + '</span>';
    $('mpScoreSlot').hidden = !p;
  }

  function trackOptions(selected, withAll) {
    return (withAll ? '<option value="">' + esc(withAll) + '</option>' : '') +
      TRACKS.map(tr => '<option value="' + esc(tr.id) + '"' + (tr.id === selected ? ' selected' : '') + '>' + esc(tr.name) + '</option>').join('');
  }

  function render() {
    // keep the score element alive while the screen is rebuilt
    const box = scoreBox();
    const keepScore = box && root.contains(box);
    if (keepScore) parkScoreInGenerator();

    root.innerHTML =
      '<h2>' + esc(t('title')) + '</h2>' +
      '<p class="hint">' + esc(t('intro')) + '</p>' +
      '<div class="mp-controls">' +
      '<label class="mp-field"><span>' + esc(t('fBase')) + '</span><select id="mpFilterBase">' + trackOptions(filters.base, t('all')) + '</select></label>' +
      '<label class="mp-field"><span>' + esc(t('fVote')) + '</span><select id="mpFilterVote">' +
      ['like', 'dislike', 'all'].map(v => '<option value="' + v + '"' + (v === filters.vote ? ' selected' : '') + '>' + esc(t(v === 'like' ? 'likes' : v === 'dislike' ? 'dislikes' : 'all')) + '</option>').join('') +
      '</select></label>' +
      '<label class="mp-field"><span>' + esc(t('playOn')) + '</span><select id="mpPlayBase">' + trackOptions(playSet.base, t('metronomeOnly')) + '</select></label>' +
      '<label class="mp-field"><span>' + esc(t('tempo')) + ': <b id="mpBpmValue">' + playSet.bpm + '</b> BPM</span>' +
      '<input id="mpBpm" type="range" min="60" max="140" step="5" value="' + playSet.bpm + '"></label>' +
      '<button type="button" class="danger mp-stop" data-act="stop">' + esc(t('stop')) + '</button>' +
      '</div>' +
      '<div id="mpSelected" class="mp-selected-line"></div>' +
      '<div id="mpScoreSlot" class="mp-score" hidden></div>' +
      '<div class="mp-listhead"><strong id="mpCount"></strong><span class="hint">' + esc(t('legend')) + '</span></div>' +
      '<div id="mpList"></div>';

    renderSelected();
    if (keepScore || selectedKey) { const slot = $('mpScoreSlot'); if (slot && box) slot.appendChild(box); }
    renderList();
  }

  // ---- events ----------------------------------------------------------------------

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    const act = btn.getAttribute('data-act');
    const row = btn.closest('tr[data-key]');
    const key = row ? row.getAttribute('data-key') : null;
    if (act === 'stop') { try { stopPlayback(); } catch (err) {} return; }
    if (!key || !B.bank.phrases[key]) return;
    if (act === 'play') playPhrase(key);
    else if (act === 'show') showPhrase(key);
    else if (act === 'like' || act === 'dislike') {
      if (!playSet.base) return;
      B.toggleVote(B.bank.phrases[key].units.slice(), playSet.base, act, playSet.bpm);
      if (!B.bank.phrases[key] && key === selectedKey) selectedKey = null;
      B.save(); B.render();
      renderSelected(); renderList();
    } else if (act === 'delete') {
      if (!window.confirm(t('confirmDelete', { p: key }))) return;
      B.deletePhrase(key);
      if (key === selectedKey) { selectedKey = null; try { stopPlayback(); } catch (err) {} parkScoreInGenerator(); }
      B.save(); B.render();
      renderSelected(); renderList();
    }
  });

  root.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'mpFilterBase') { filters.base = e.target.value; writeJson('bslPhrases.filters', filters); renderList(); }
    else if (id === 'mpFilterVote') { filters.vote = e.target.value; writeJson('bslPhrases.filters', filters); renderList(); }
    else if (id === 'mpPlayBase') {
      try { stopPlayback(); } catch (err) {}
      playSet.base = e.target.value;
      const tr = TRACKS.find(x => x.id === playSet.base);
      if (tr && tr.suggestedBpm) playSet.bpm = tr.suggestedBpm;
      writeJson('bslPhrases.play', playSet);
      $('mpBpm').value = playSet.bpm; $('mpBpmValue').textContent = playSet.bpm;
      renderList();
    }
  });

  root.addEventListener('input', (e) => {
    if (e.target.id !== 'mpBpm') return;
    try { stopPlayback(); } catch (err) {}
    playSet.bpm = Number(e.target.value);
    $('mpBpmValue').textContent = playSet.bpm;
    writeJson('bslPhrases.play', playSet);
  });

  document.querySelectorAll('.view-tab').forEach(b => b.addEventListener('click', () => showView(b.getAttribute('data-view'))));
  document.addEventListener('bsl:phrasebankchanged', () => { if (currentView() === 'bank') renderList(); });
  document.addEventListener('bsl:languagechange', () => { renderTabs(); render(); });

  // ---- start ----------------------------------------------------------------------

  renderTabs();
  let startView = 'gen';
  try { startView = localStorage.getItem('bslPhrases.view') || 'gen'; } catch (e) {}
  document.body.setAttribute('data-view', startView === 'bank' ? 'bank' : 'gen');
  document.querySelectorAll('.view-tab').forEach(b => {
    const on = b.getAttribute('data-view') === document.body.getAttribute('data-view');
    b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  render();
})();
