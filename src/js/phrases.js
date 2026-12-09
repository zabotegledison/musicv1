// Phrase bank (beta): like / dislike on fixed pairs of bars.
//
// A phrase is one pair of 2/4 bars = 4 units, one per beat, identified by
// its units (e.g. "A1 B1 Rest B7"). Each phrase keeps, per backing, the list
// of votes with tempo and date. Dislike never deletes a phrase.
//
// Step 1 of the beta: the bank is kept in this browser (IndexedDB). The link
// to a JSON file on the computer comes in step 2.

window.BSLPhrases = (function () {
  const DB_NAME = 'bsl-phrases';
  const STORE = 'kv';
  const BANK_KEY = 'bank';
  const UNITS_PER_PHRASE = 4;
  // Modes where generated phrases can be voted.
  const VOTING_MODES = ['random', 'hybrid', 'creativeFlow'];

  const STRINGS = {
    en: {
      title: 'Phrases', tip: 'Like = “I would play this in a solo, over this backing.”',
      needBase: 'Choose a backing to vote.', phrase: 'Phrase {n} · bars {a}–{b}',
      likeAll: '👍 Whole study', onlyRests: 'rests only', otherBases: 'Other backings:',
      count: '{n} phrases in the bank (saved in this browser).', saveFail: 'Could not save in this browser.',
      like: 'Like', dislike: 'Dislike', loading: 'Loading the phrase bank…'
    },
    it: {
      title: 'Frasi', tip: 'Like = “la suonerei in un assolo, su questa base.”',
      needBase: 'Scegli una base per votare.', phrase: 'Frase {n} · batt. {a}–{b}',
      likeAll: '👍 Tutto lo studio', onlyRests: 'solo pause', otherBases: 'Altre basi:',
      count: '{n} frasi nella banca (salvate in questo browser).', saveFail: 'Impossibile salvare in questo browser.',
      like: 'Mi piace', dislike: 'Non mi piace', loading: 'Caricamento della banca di frasi…'
    },
    pt: {
      title: 'Frases', tip: 'Like = “eu tocaria isso num solo, nesta base.”',
      needBase: 'Escolha uma base para votar.', phrase: 'Frase {n} · c. {a}–{b}',
      likeAll: '👍 Estudo inteiro', onlyRests: 'só pausas', otherBases: 'Outras bases:',
      count: '{n} frases no banco (salvas neste navegador).', saveFail: 'Não foi possível salvar neste navegador.',
      like: 'Gostei', dislike: 'Não gostei', loading: 'Carregando o banco de frases…'
    },
    es: {
      title: 'Frases', tip: 'Like = “lo tocaría en un solo, sobre esta base.”',
      needBase: 'Elige una base para votar.', phrase: 'Frase {n} · comp. {a}–{b}',
      likeAll: '👍 Estudio entero', onlyRests: 'solo silencios', otherBases: 'Otras bases:',
      count: '{n} frases en el banco (guardadas en este navegador).', saveFail: 'No se pudo guardar en este navegador.',
      like: 'Me gusta', dislike: 'No me gusta', loading: 'Cargando el banco de frases…'
    }
  };

  function lang() {
    try { const l = localStorage.getItem('bslInfoLang'); return STRINGS[l] ? l : 'en'; } catch (e) { return 'en'; }
  }
  function t(key, vars) {
    let s = STRINGS[lang()][key] || STRINGS.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c])); }

  // ---- data ----------------------------------------------------------------

  function emptyBank() { return { app: 'BSL-phrases', version: 1, phrases: {} }; }
  let bank = emptyBank();
  let ready = false;
  let saveError = false;

  // Both rests in the fragment library (A7, B10) and generated rests are "Rest".
  function unitId(fragment) {
    const id = fragment && fragment.id;
    if (!id || id === 'Rest' || id === 'A7' || id === 'B10' || fragment.quality === 'REST') return 'Rest';
    return id;
  }
  function keyOf(units) { return units.join(' '); }

  // Current vote of a phrase on a backing: 'like', 'dislike' or null.
  function voteOn(key, base) {
    const p = bank.phrases[key];
    const list = p && p.bases[base];
    return list && list.length ? list[list.length - 1].vote : null;
  }

  // Clicking the vote already shown cancels it (removes that last vote).
  // Any other click adds a vote to the backing's list.
  function toggleVote(units, base, vote, bpm) {
    const key = keyOf(units);
    if (voteOn(key, base) === vote) { removeLastVote(key, base); return; }
    addVote(units, base, vote, bpm);
  }

  function addVote(units, base, vote, bpm) {
    const key = keyOf(units);
    const now = new Date().toISOString();
    if (!bank.phrases[key]) bank.phrases[key] = { units: units.slice(), created: now, bases: {} };
    const p = bank.phrases[key];
    if (!p.bases[base]) p.bases[base] = [];
    p.bases[base].push({ vote, bpm: Number(bpm) || null, date: now });
  }

  function removeLastVote(key, base) {
    const p = bank.phrases[key];
    if (!p || !p.bases[base]) return;
    p.bases[base].pop();
    if (!p.bases[base].length) delete p.bases[base];
    // A phrase with no vote left was never really evaluated: drop it.
    if (!Object.keys(p.bases).length) delete bank.phrases[key];
  }

  // ---- browser storage (IndexedDB) -----------------------------------------

  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function dbGet(key) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function dbPut(key, value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // Saves run one after the other, each with the bank as it is then.
  let saving = Promise.resolve();
  function save() {
    const snapshot = JSON.parse(JSON.stringify(bank));
    saving = saving.then(() => dbPut(BANK_KEY, snapshot))
      .then(() => { saveError = false; })
      .catch(e => { console.warn('Phrase bank not saved:', e); saveError = true; })
      .then(renderStatus);
    return saving;
  }

  async function load() {
    try {
      const stored = await dbGet(BANK_KEY);
      if (stored && stored.version === 1 && stored.phrases) bank = stored;
    } catch (e) { console.warn('Phrase bank not readable:', e); saveError = true; }
    ready = true;
    render();
    document.dispatchEvent(new CustomEvent('bsl:phrasebankchanged'));
  }

  // ---- panel under the score -----------------------------------------------

  const $ = (id) => document.getElementById(id);

  function currentBase() { const s = $('backingSelect'); return s ? s.value : ''; }
  function currentBpm() { const b = $('bpmInput'); return b ? Number(b.value) : null; }
  function trackName(id) {
    const tr = (typeof AUDIO_TRACKS !== 'undefined' ? AUDIO_TRACKS : []).find(x => x.id === id);
    return tr ? tr.name : id;
  }

  // Phrases of the study on screen: [{ units, firstBar }]
  function studyPhrases() {
    const src = typeof state !== 'undefined' ? state.phraseSource : null;
    if (!src || !VOTING_MODES.includes(src.mode)) return [];
    const units = src.units.map(unitId);
    const list = [];
    for (let i = 0; i + UNITS_PER_PHRASE <= units.length; i += UNITS_PER_PHRASE) {
      const n = i / UNITS_PER_PHRASE;
      // with phrase rests on, every phrase is followed by 2 bars of rest
      list.push({ units: units.slice(i, i + UNITS_PER_PHRASE), firstBar: (src.expanded ? n * 4 : n * 2) + 1 });
    }
    return list;
  }

  function unitPill(id) {
    const cls = id === 'Rest' ? 'quality-rest' : (id[0] === 'B' ? 'quality-b' : 'quality-a');
    return '<span class="pill ' + cls + '">' + esc(id) + '</span>';
  }

  function otherBasesHtml(key, base) {
    const p = bank.phrases[key];
    if (!p) return '';
    const parts = Object.keys(p.bases).filter(b => b !== base).map(b => {
      const v = voteOn(key, b);
      return esc(trackName(b)) + ' ' + (v === 'like' ? '👍' : '👎');
    });
    return parts.length ? '<span class="phrase-others">' + esc(t('otherBases')) + ' ' + parts.join(', ') + '</span>' : '';
  }

  function render() {
    const panel = $('phrasePanel');
    if (!panel) return;
    const phrases = studyPhrases();
    if (!phrases.length) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    if (!ready) { panel.innerHTML = '<p class="hint">' + esc(t('loading')) + '</p>'; return; }

    const base = currentBase();
    const locked = !base;
    const rows = phrases.map((ph, i) => {
      const key = keyOf(ph.units);
      const onlyRests = ph.units.every(u => u === 'Rest');
      const v = base ? voteOn(key, base) : null;
      const dis = locked || onlyRests ? ' disabled' : '';
      return '<div class="phrase-row" data-index="' + i + '">' +
        '<span class="phrase-label">' + esc(t('phrase', { n: i + 1, a: ph.firstBar, b: ph.firstBar + 1 })) + '</span>' +
        '<span class="phrase-units">' + ph.units.map(unitPill).join('') + '</span>' +
        '<span class="phrase-buttons">' +
        '<button type="button" class="phrase-vote' + (v === 'like' ? ' on-like' : '') + '" data-vote="like" title="' + esc(t('like')) + '" aria-pressed="' + (v === 'like') + '"' + dis + '>👍</button>' +
        '<button type="button" class="phrase-vote' + (v === 'dislike' ? ' on-dislike' : '') + '" data-vote="dislike" title="' + esc(t('dislike')) + '" aria-pressed="' + (v === 'dislike') + '"' + dis + '>👎</button>' +
        '</span>' +
        (onlyRests ? '<span class="phrase-others">' + esc(t('onlyRests')) + '</span>' : otherBasesHtml(key, base)) +
        '</div>';
    }).join('');

    panel.innerHTML =
      '<div class="phrase-head"><strong>' + esc(t('title')) + '</strong>' +
      '<span class="hint">' + esc(locked ? t('needBase') : t('tip')) + '</span>' +
      '<button type="button" class="secondary phrase-likeall" data-vote="likeAll"' + (locked ? ' disabled' : '') + '>' + esc(t('likeAll')) + '</button></div>' +
      rows +
      '<p id="phraseStatus" class="phrase-status"></p>';
    renderStatus();
  }

  function renderStatus() {
    const el = $('phraseStatus');
    if (!el) return;
    el.textContent = saveError ? t('saveFail') : t('count', { n: Object.keys(bank.phrases).length });
    el.classList.toggle('error', saveError);
  }

  function onClick(e) {
    const btn = e.target.closest('[data-vote]');
    if (!btn || btn.disabled || !ready) return;
    const base = currentBase();
    if (!base) return;
    const phrases = studyPhrases();
    const vote = btn.getAttribute('data-vote');
    if (vote === 'likeAll') {
      // Like every phrase not yet voted on this backing. An explicit dislike
      // stays as it is; rests-only pairs are skipped.
      phrases.forEach(ph => {
        if (ph.units.every(u => u === 'Rest')) return;
        if (!voteOn(keyOf(ph.units), base)) addVote(ph.units, base, 'like', currentBpm());
      });
    } else {
      const row = btn.closest('.phrase-row');
      const ph = phrases[Number(row.getAttribute('data-index'))];
      if (!ph) return;
      toggleVote(ph.units, base, vote, currentBpm());
    }
    render();
    save();
    document.dispatchEvent(new CustomEvent('bsl:phrasebankchanged'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const panel = $('phrasePanel');
    if (panel) panel.addEventListener('click', onClick);
    const sel = $('backingSelect');
    if (sel) sel.addEventListener('change', render);
  });
  if (document.readyState !== 'loading') {
    const panel = $('phrasePanel');
    if (panel) panel.addEventListener('click', onClick);
    const sel = $('backingSelect');
    if (sel) sel.addEventListener('change', render);
  }
  document.addEventListener('bsl:studygenerated', render);
  document.addEventListener('bsl:languagechange', render);

  load();

  // Used by the next steps (file link, "My phrases", new modes).
  return {
    get bank() { return bank; }, set bank(b) { bank = b; },
    get ready() { return ready; },
    keyOf, voteOn, addVote, removeLastVote, toggleVote, save, render, trackName,
    deletePhrase(key) { delete bank.phrases[key]; }
  };
})();
