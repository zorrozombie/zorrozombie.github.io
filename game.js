(() => {
  'use strict';

  /* ============================================================
     CONFIGURACIÓN Y UTILIDADES
     ============================================================ */
  const USER_CFG = window.CONFIG || {};
  const C = Object.assign({
    nombre: 'Estela', creadoPor: '', de: '', edad: 5, petalos: 3, mensajeFinal: [],
    imageBase: 'assets/img/', bgExt: ['webp', 'jpg', 'png'], charExt: ['png', 'webp'],
    dedicatoria: '', fondoNotas: false, fondoFoco: {},
    alias: {}, placeholders: true, marcoDialogo: false, velocidad: 24, musica: ''
  }, USER_CFG);
  const TARTA_DEF = {
    arriba: { ancho: 70, solape: 12 },
    velas: { cantidad: 3, x1: 30, x2: 70, y: 24, curva: 3, alto: 22 },
    llama: { alto: 60, baja: 14 },
    titulo: { color: '#f7d98a' }
  };
  const UT = USER_CFG.tarta || {};
  C.tarta = {};
  Object.keys(TARTA_DEF).forEach((k) => { C.tarta[k] = Object.assign({}, TARTA_DEF[k], UT[k] || {}); });

  const qs = new URLSearchParams(location.search);
  const DEBUG = qs.has('debug');
  const DEFAULT_NAME = (C.nombre && C.nombre !== 'NOMBRE') ? C.nombre : 'Estela';
  const PREFILL = (qs.get('nombre') || DEFAULT_NAME).slice(0, 24);
  let NAME = PREFILL;

  const STORY = window.STORY, A = window.ASSETS, CLUES = window.CLUES, NIGHTS = window.NIGHTS;
  const SAVE_KEY = 'caraval-cinco-noches-save';

  const $ = (s) => document.querySelector(s);
  const sub = (s) => String(s || '').replace(/\{n\}|\{NOMBRE\}/g, NAME);
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const exts = (v) => [].concat(v);
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  function urlsFor(bases, list) {
    const out = [];
    bases.forEach((b) => list.forEach((e) => out.push(C.imageBase + b + '.' + e)));
    return out;
  }
  function loadFirstUrl(urls, ok, fail) {
    let i = 0;
    (function next() {
      if (i >= urls.length) { if (fail) fail(); return; }
      const u = urls[i++];
      const img = new Image();
      img.onload = () => ok(u, img);
      img.onerror = next;
      img.src = u;
    })();
  }

  /* ============================================================
     ESTADO
     ============================================================ */
  const freshState = () => ({
    bg: null, cg: null, left: null, right: null, night: 0, pal: '0',
    clues: [], petals: C.petalos, nightStart: null, repeat: false, seen: {}, name: ''
  });
  let state = freshState();
  let curId = null, curNode = null;
  let typing = false, typeTimer = null, fullText = '', pendingCb = null;
  let overlay = 'title'; // title | game | cake | end
  let modal = false;
  let cakeReplay = false;

  function save(id) { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ id, state })); } catch (e) {} }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && STORY[s.id] && s.state) return s; } catch (e) {} return null; }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  /* ============================================================
     IMÁGENES: FONDOS, CG, PERSONAJES E INTERFAZ
     ============================================================ */
  let layerIdx = 0;
  // Caché de imágenes: lo ya cargado se pinta al instante y no se pide dos veces.
  const IMG_CACHE = {};
  function cachedLoad(urls, cb) {            // cb(url, img)  ·  si no existe ninguna: cb(null, null)
    const key = urls.join('|');
    let e = IMG_CACHE[key];
    if (!e) {
      e = IMG_CACHE[key] = { done: false, url: null, img: null, cbs: [] };
      const fin = () => { e.done = true; const l = e.cbs; e.cbs = []; l.forEach((f) => f(e.url, e.img)); };
      loadFirstUrl(urls, (u, img) => { e.url = u; e.img = img; fin(); }, fin);
    }
    if (e.done) cb(e.url, e.img); else e.cbs.push(cb);
  }
  const bgUrls = (k) => { const b = ['bg/' + k]; if (C.alias && C.alias[k]) b.push(C.alias[k]); return urlsFor(b, exts(C.bgExt)); };
  const cgUrls = (k) => urlsFor(['cg/' + k], exts(C.bgExt));
  const charUrls = (id) => urlsFor(['char/' + id], exts(C.charExt));

  // Precarga en segundo plano (en el orden de la historia) para que nada «aparezca tarde».
  function preloadAll() {
    const q = [], seen = {};
    const add = (k, u) => { if (!seen[k]) { seen[k] = 1; q.push(u); } };
    Object.keys(STORY).forEach((id) => {
      const n = STORY[id];
      if (n.bg) add('b' + n.bg, bgUrls(n.bg));
      if (n.cg) add('c' + n.cg, cgUrls(n.cg));
      if (n.left) add('s' + n.left, charUrls(n.left));
      if (n.right) add('s' + n.right, charUrls(n.right));
    });
    let active = 0;
    (function pump() {
      while (active < 3 && q.length) { active++; cachedLoad(q.shift(), () => { active--; pump(); }); }
    })();
  }

  function setBg(key) {
    const layers = [$('#bg0'), $('#bg1')];
    const next = layers[1 - layerIdx], prev = layers[layerIdx];
    const cols = (A.bgc && A.bgc[key]) || ['#1b1035', '#3a1a4f'];
    next.style.backgroundImage = 'linear-gradient(160deg,' + cols[0] + ',' + cols[1] + ')';
    next.style.backgroundPosition = (key && C.fondoFoco && C.fondoFoco[key]) || 'center center';
    next.removeAttribute('data-label');
    next.dataset.key = key || '';
    if (key) {
      if (C.placeholders) next.setAttribute('data-label', '[ falta imagen: bg/' + key + '.' + exts(C.bgExt)[0] + ' · ' + ((A.bg && A.bg[key]) || '') + ' ]');
      cachedLoad(bgUrls(key), (url) => {
        if (!url || next.dataset.key !== key) return;
        next.style.backgroundImage = 'url("' + url + '")';
        next.removeAttribute('data-label');
      });
    }
    next.style.opacity = 1;
    prev.style.opacity = 0;
    layerIdx = 1 - layerIdx;
  }

  function setCg(key) {
    const el = $('#cg'), game = $('#game');
    el.dataset.key = key || '';
    if (!key) { el.style.opacity = 0; game.classList.remove('cg-on'); el.removeAttribute('data-label'); return; }
    game.classList.add('cg-on');
    el.style.backgroundImage = 'linear-gradient(160deg,#1a0b2e,#5a1a44)';
    if (C.placeholders) el.setAttribute('data-label', '[ falta imagen: cg/' + key + '.' + exts(C.bgExt)[0] + ' · ' + ((A.cg && A.cg[key]) || '') + ' ]');
    else el.removeAttribute('data-label');
    cachedLoad(cgUrls(key), (url) => {
      if (!url || el.dataset.key !== key) return;
      el.style.backgroundImage = 'url("' + url + '")';
      el.removeAttribute('data-label');
    });
    el.style.opacity = 1;
  }

  // Fondo ligeramente difuminado cuando hay personajes en pantalla (y no hay CG a pantalla completa)
  function updateStage() {
    $('#game').classList.toggle('has-chars', !!(state.left || state.right) && !state.cg);
  }

  const CHAR_COLORS = { s: '#4f7fe0', t: '#e2467f', j: '#d08a3c', l: '#7a35b8', d: '#4a4a5a', a: '#2fa99f', n: '#8a5a3a', r: '#c94a4a', g: '#6a6a7a', c: '#a02a3a', p: '#9a8ab8' };
  function charColor(id) { return id.startsWith('jo') ? '#c78a3a' : (CHAR_COLORS[id[0]] || '#888'); }

  // Un solo personaje en pantalla → se centra; dos → uno a cada lado
  function updateCharLayout() {
    const l = !!$('#char-left').dataset.id, r = !!$('#char-right').dataset.id;
    $('#chars').classList.toggle('solo', l !== r);
  }

  function setChar(slot, id) {
    const el = $('#char-' + slot);
    el.classList.remove('show', 'ghost', 'speaking', 'dim');
    el.innerHTML = '';
    el.dataset.id = id || '';
    updateCharLayout();
    if (!id) return;
    const info = (A.poses && A.poses[id]) || [id, ''];
    const wrap = document.createElement('div');
    wrap.className = 'sprite';
    el.appendChild(wrap);
    if (id === 'p01') el.classList.add('ghost');

    const reveal = () => { void el.offsetWidth; el.classList.add('show'); applySpeaker(); };
    // El monigote solo aparece si la imagen NO existe; si existe, se espera a tenerla lista.
    cachedLoad(charUrls(id), (url) => {
      if (el.dataset.id !== id) return;
      if (!url) {
        const col = charColor(id);
        wrap.className = 'sprite ph';
        wrap.innerHTML =
          '<svg viewBox="0 0 200 400" aria-hidden="true"><ellipse cx="100" cy="95" rx="48" ry="55" fill="' + col + '"/>' +
          '<path d="M18 400 C18 250 60 188 100 188 C140 188 182 250 182 400 Z" fill="' + col + '"/></svg>';
        if (C.placeholders) {
          const sp = document.createElement('span');
          sp.textContent = info[0] + ' · ' + info[1] + '\n[ falta: char/' + id + '.' + exts(C.charExt)[0] + ' ]';
          wrap.appendChild(sp);
        }
        reveal();
        return;
      }
      const im = new Image();
      im.alt = info[0]; im.draggable = false;
      im.src = url;
      const done = () => { if (el.dataset.id === id) { wrap.appendChild(im); reveal(); } };
      if (im.decode) im.decode().then(done, done); else im.onload = done;
    });
  }

  /* ---- Resaltar a quien habla ---- */
  let curWho = null;
  const normName = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, ' ').trim();
  function speakerSlot(who) {
    const w = normName(who);
    if (!w) return null;
    for (const slot of ['left', 'right']) {
      const id = $('#char-' + slot).dataset.id;
      if (!id || id === 'p01') continue;
      const nm = normName((A.poses && A.poses[id] && A.poses[id][0]) || '');
      if (nm && (w === nm || w.startsWith(nm + ' '))) return slot;
    }
    return null;
  }
  function applySpeaker() {
    const slot = speakerSlot(curWho);
    ['left', 'right'].forEach((s) => {
      const el = $('#char-' + s);
      el.classList.toggle('speaking', slot === s);
      el.classList.toggle('dim', !!slot && slot !== s && !!el.dataset.id);
    });
    const sp = $('#speaker');
    if (slot) sp.style.setProperty('--sc', charColor($('#char-' + slot).dataset.id));
    else sp.style.removeProperty('--sc');
  }

  const UI = {};
  function loadUi() {
    const ex = exts(C.charExt);
    [['petal1', 'petalo1'], ['petal2', 'petalo2'], ['petal3', 'petalo3'], ['book', 'u01'], ['card', 'u02'], ['hourglass', 'u06'], ['frame', 'u05']].forEach((p) => {
      if (p[0] === 'frame' && !C.marcoDialogo) return;
      loadFirstUrl(urlsFor(['ui/' + p[1]], ex), (url) => { UI[p[0]] = url; applyUi(); });
    });
  }
  function applyUi() {
    updateHud();
    if (UI.frame) { const d = $('#dialog'); d.style.backgroundImage = 'url("' + UI.frame + '")'; d.classList.add('framed'); }
  }

  function applyPal() { $('#game').dataset.pal = state.pal || '0'; }
  function renderState() {
    setBg(state.bg);
    setCg(state.cg);
    setChar('left', state.left);
    setChar('right', state.right);
    updateStage();
    applyPal();
    updateHud();
  }

  /* ============================================================
     HUD, DESTELLOS, AVISOS
     ============================================================ */
  function updateHud() {
    $('#hud').hidden = state.night === 0 || overlay === 'cake' || overlay === 'end' || overlay === 'title';
    $('#night-label').textContent = 'Noche ' + state.night + ' de 5';
    const box = $('#petals');
    box.innerHTML = '';
    for (let i = 0; i < C.petalos; i++) {
      const full = i < state.petals, k = (i % 3) + 1;
      const p = document.createElement('i');
      p.className = 'petal' + (full ? '' : ' empty');
      const url = UI['petal' + k];
      if (url) { p.classList.add('img'); p.style.backgroundImage = 'url("' + url + '")'; }
      else if (C.placeholders) { p.classList.add('miss'); p.dataset.name = 'petalo' + k; }
      box.appendChild(p);
    }
    $('#book-count').textContent = state.clues.length + '/5';
  }

  let chapterTimer = null, sfxTimer = null, flashTimer = null, bwTimer = null;
  function showChapter(txt) {
    const el = $('#chapter');
    el.textContent = txt;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(chapterTimer);
    chapterTimer = setTimeout(() => el.classList.remove('show'), 3100);
  }
  function showSfx(txt) {
    const el = $('#sfx');
    el.textContent = '♪ [' + txt + ']';
    el.classList.add('show');
    clearTimeout(sfxTimer);
    sfxTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }
  function doFlash(kind) {
    if (kind === 'bw') {
      const g = $('#game');
      g.classList.add('bw');
      clearTimeout(bwTimer);
      bwTimer = setTimeout(() => g.classList.remove('bw'), 1600);
      return;
    }
    const f = $('#flash');
    f.className = 'f-' + kind;
    void f.offsetWidth;
    f.className = 'f-' + kind + ' run';
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { f.className = ''; }, 1100);
  }

  /* ============================================================
     DIÁLOGO (máquina de escribir)
     ============================================================ */
  function say(who, text, cb) {
    $('#ui').hidden = false;
    curWho = who || null;
    applySpeaker();
    const speaker = $('#speaker');
    speaker.textContent = who || '';
    speaker.style.display = who ? '' : 'none';
    $('#dialog').classList.toggle('narr', !who);
    fullText = sub(text);
    pendingCb = cb || null;
    $('#next-hint').style.visibility = 'hidden';
    const el = $('#text');
    el.textContent = '';
    typing = true;
    let i = 0;
    clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      i++;
      el.textContent = fullText.slice(0, i);
      if (i >= fullText.length) finishTyping();
    }, C.velocidad);
  }
  function finishTyping() {
    clearInterval(typeTimer);
    typing = false;
    $('#text').textContent = fullText;
    $('#next-hint').style.visibility = (curNode && curNode.next && !curNode.input) ? 'visible' : 'hidden';
    if (pendingCb) { const f = pendingCb; pendingCb = null; f(); }
  }

  function hideChoices() { const b = $('#choices'); b.innerHTML = ''; b.hidden = true; }
  function showChoices(list, noShuffle, extraClass) {
    const box = $('#choices');
    box.innerHTML = '';
    (noShuffle ? list : shuffle(list.slice())).forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (extraClass ? ' ' + extraClass : '');
      b.textContent = sub(c.t);
      b.style.animationDelay = (i * 90) + 'ms';
      b.addEventListener('click', () => { hideChoices(); goto(c.next); });
      box.appendChild(b);
    });
    box.hidden = false;
  }

  function showNameInput(next) {
    const box = $('#choices');
    box.innerHTML = '';
    const f = document.createElement('form');
    f.className = 'name-form';
    const inp = document.createElement('input');
    inp.id = 'name-input'; inp.maxLength = 24; inp.placeholder = 'Escribe tu nombre…'; inp.autocomplete = 'off';
    inp.value = PREFILL;
    const b = document.createElement('button');
    b.type = 'submit'; b.className = 'choice'; b.textContent = 'Firmar el contrato ✒️';
    f.appendChild(inp); f.appendChild(b);
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const v = inp.value.trim();
      if (!v) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); inp.focus(); return; }
      NAME = v.slice(0, 24);
      state.name = NAME;
      hideChoices();
      goto(next);
    });
    box.appendChild(f);
    box.hidden = false;
    setTimeout(() => { inp.focus(); inp.select(); }, 60);
  }

  /* ============================================================
     PISTAS, CUADERNO, RELOJ DE ARENA
     ============================================================ */
  function showClueCard(n) {
    const c = CLUES[n - 1];
    if (!c) return;
    $('#clue-num').textContent = 'Pista ' + n + ' de 5';
    $('#clue-title').textContent = c.title;
    $('#clue-text').textContent = c.text;
    const card = $('#clue-card .clue-card');
    if (UI.card && C.fondoNotas) { card.style.backgroundImage = 'url("' + UI.card + '")'; card.classList.add('img'); }
    $('#clue-card').hidden = false;
    modal = true;
    setTimeout(() => $('#clue-ok').focus(), 50);
  }
  function closeModal(id) { $(id).hidden = true; modal = false; }
  $('#clue-ok').addEventListener('click', () => closeModal('#clue-card'));

  function openNotebook() {
    if (overlay !== 'game' || modal) return;
    const pages = $('#book-pages');
    pages.innerHTML = '';
    CLUES.forEach((c, i) => {
      const d = document.createElement('div');
      const got = state.clues.includes(i + 1);
      d.className = 'page' + (got ? '' : ' locked');
      if (got) { const b = document.createElement('b'); b.textContent = c.title; d.appendChild(b); d.appendChild(document.createTextNode(c.text)); }
      else d.textContent = 'Página ' + (i + 1) + ': aún en blanco…';
      pages.appendChild(d);
    });
    if (UI.book && C.fondoNotas) { const bk = $('#notebook .book'); bk.style.backgroundImage = 'url("' + UI.book + '")'; bk.classList.add('img'); }
    $('#notebook').hidden = false;
    modal = true;
  }
  $('#book-btn').addEventListener('click', openNotebook);
  $('#book-close').addEventListener('click', () => closeModal('#notebook'));

  function showHourglass() {
    const card = $('#hourglass .hourglass-card');
    if (UI.hourglass) card.style.backgroundImage = 'url("' + UI.hourglass + '")';
    state.petals = C.petalos;
    state.repeat = true;
    updateHud();
    save(state.nightStart || 'n1a');
    $('#hourglass').hidden = false;
    modal = true;
  }
  $('#hourglass-ok').addEventListener('click', () => { closeModal('#hourglass'); goto(state.nightStart || 'n1a'); });

  $('#size-btn').addEventListener('click', () => {
    const on = document.body.classList.toggle('big');
    try { localStorage.setItem('caraval-big', on ? '1' : ''); } catch (e) {}
  });
  try { if (localStorage.getItem('caraval-big')) document.body.classList.add('big'); } catch (e) {}

  /* ============================================================
     FLUJO DE LA HISTORIA
     ============================================================ */
  function applyNode(n, id, silent) {
    if (n.bg !== undefined && n.bg !== state.bg) { state.bg = n.bg; setBg(state.bg); }
    if ('cg' in n && n.cg !== state.cg) { state.cg = n.cg; setCg(n.cg); }
    if ('left' in n && n.left !== state.left) { state.left = n.left; setChar('left', n.left); }
    if ('right' in n && n.right !== state.right) { state.right = n.right; setChar('right', n.right); }
    updateStage();
    if (n.night && n.night !== state.night) { state.night = n.night; state.pal = String(n.night); applyPal(); }
    if (n.pal !== undefined && n.pal !== state.pal) { state.pal = n.pal; applyPal(); }
    if (n.start) {
      state.nightStart = id;
      if (!silent) showChapter('Noche ' + n.night + ' · ' + NIGHTS[n.night]);
    }
    if (n.clue && !state.clues.includes(n.clue)) {
      state.clues.push(n.clue);
      state.repeat = false;
      if (!silent) showClueCard(n.clue);
    }
    if (!silent) {
      if (n.flash) doFlash(n.flash);
      if (n.sfx) showSfx(n.sfx);
    }
    updateHud();
  }

  function loseHeart() {
    state.petals = Math.max(0, state.petals - 1);
    updateHud();
    const ps = $('#petals').querySelectorAll('.petal');
    if (ps[state.petals]) ps[state.petals].classList.add('lost');
    doFlash('red');
  }

  function showSkip() { $('#skip').hidden = false; }
  function hideSkip() { $('#skip').hidden = true; }
  $('#skip').addEventListener('click', () => {
    let n = curNode, id = curId;
    while (n.next && state.seen[n.next]) {
      const nx = STORY[n.next];
      if (!nx || nx.choices || nx.input || nx.fail || nx.type) break;
      id = n.next; n = nx;
      applyNode(n, id, true);
    }
    goto(n.next);
  });

  function goto(id, restoring) {
    const n = STORY[id];
    if (!n) { console.error('Nodo no encontrado:', id); return; }
    curId = id; curNode = n;
    hideChoices(); hideSkip();
    $('#game').classList.toggle('fail', !!n.fail);

    if (n.type === 'cake') { save(id); startCake(n); return; }
    if (n.type === 'end') { showEnd(); return; }

    overlay = 'game';
    setCakeOn(false);
    $('#cake-scene').hidden = true;
    $('#cake-scene').classList.remove('fade');
    $('#end').hidden = true;
    $('#title').hidden = true;

    applyNode(n, id, false);
    if (n.fail && !restoring) loseHeart();
    const wasSeen = !!state.seen[id];
    state.seen[id] = 1;
    save(n.fail ? n.retry : id);
    if (state.repeat && wasSeen && n.next && !n.choices && !n.input && !n.fail) showSkip();

    const text = n.fail && n.moral ? n.text + '\n\n«' + n.moral + '»' : n.text;
    say(n.who, text, () => {
      if (n.choices) showChoices(n.choices);
      else if (n.input) showNameInput(n.next);
      else if (n.fail) {
        if (state.petals <= 0) showHourglass();
        else showChoices([{ t: 'Volver a intentarlo ↺', next: n.retry }], true, 'retry');
      }
    });
  }

  function advance() {
    if (overlay !== 'game' || modal) return;
    if (typing) { finishTyping(); return; }
    if (curNode && curNode.next && !curNode.input && $('#choices').hidden) goto(curNode.next);
  }

  document.addEventListener('click', (e) => {
    if (overlay !== 'game' || modal) return;
    if (e.target.closest('button, input, form, #choices, #hud')) return;
    advance();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
    if (modal) {
      if (e.key === 'Escape' || e.key === 'Enter') {
        if (!$('#clue-card').hidden) closeModal('#clue-card');
        else if (!$('#notebook').hidden) closeModal('#notebook');
      }
      return;
    }
    if (overlay !== 'game') return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      advance();
    } else if (/^[1-4]$/.test(e.key)) {
      const b = $('#choices').querySelectorAll('button')[Number(e.key) - 1];
      if (b) b.click();
    }
  });

  /* ============================================================
     TÍTULO, FINAL, POST-CRÉDITOS Y MÚSICA
     ============================================================ */
  let bgm = null, musicOn = true;
  function startMusic() {
    if (!C.musica) return;
    try {
      if (!bgm) { bgm = new Audio(C.musica); bgm.loop = true; bgm.volume = 0.35; }
      if (musicOn) bgm.play().catch(() => {});
    } catch (e) {}
  }
  if (C.musica) {
    const mb = $('#music');
    mb.hidden = false;
    mb.addEventListener('click', () => {
      musicOn = !musicOn;
      mb.classList.toggle('off', !musicOn);
      if (bgm) { musicOn ? bgm.play().catch(() => {}) : bgm.pause(); } else startMusic();
    });
  }

  if (loadSave()) $('#btn-continue').hidden = false;

  $('#btn-start').addEventListener('click', () => {
    clearSave();
    state = freshState();
    NAME = PREFILL;
    renderState();
    startMusic();
    overlay = 'game';
    goto('p1');
  });
  $('#btn-continue').addEventListener('click', () => {
    const s = loadSave();
    if (!s) return;
    state = Object.assign(freshState(), s.state);
    if (state.name) NAME = state.name;
    renderState();
    startMusic();
    overlay = 'game';
    goto(s.id, true);
  });
  $('#btn-again').addEventListener('click', () => {
    stopEndBursts();
    $('#end').hidden = true;
    state = freshState();
    renderState();
    $('#title').hidden = false;
    overlay = 'title';
    $('#ui').hidden = true;
    $('#btn-continue').hidden = true;
    updateHud();
  });
  $('#btn-blow-again').addEventListener('click', () => {
    stopEndBursts();
    cakeReplay = true;
    startCake(STORY.cake);
  });
  $('#btn-save-cake').addEventListener('click', saveCakePng);
  $('#btn-post').addEventListener('click', () => {
    const fig = $('#post-figure');
    fig.innerHTML = '<svg viewBox="0 0 200 400" aria-hidden="true"><ellipse cx="100" cy="95" rx="48" ry="55" fill="#000"/><path d="M18 400 C18 250 60 188 100 188 C140 188 182 250 182 400 Z" fill="#000"/></svg>';
    loadFirstUrl(urlsFor(['char/t01'], exts(C.charExt)), (url, img) => { fig.innerHTML = ''; fig.appendChild(img); });
    const p = $('#post');
    p.hidden = false;
    ['#post-figure', '#post-line', '#post-title', '#post .btn'].forEach((s) => {
      const el = $(s); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
  });
  $('#post-close').addEventListener('click', () => { $('#post').hidden = true; });

  let endTimer = null;
  function stopEndBursts() { clearInterval(endTimer); endTimer = null; }
  function showEnd() {
    overlay = 'end';
    setCakeOn(false);
    clearSave();
    $('#ui').hidden = true;
    $('#cake-scene').hidden = true;
    $('#title').hidden = true;
    hideChoices();
    updateHud();
    $('#end-title').textContent = '¡Feliz cumpleaños, ' + NAME + '!';
    const msg = $('#end-msg');
    msg.innerHTML = '';
    (C.mensajeFinal || []).forEach((t) => { const p = document.createElement('p'); p.textContent = sub(t); msg.appendChild(p); });
    const creator = C.creadoPor || C.de;
    $('#end-sign').textContent = creator ? 'Juego creado por ' + creator : '';
    $('#end').hidden = false;
    burst(180);
    stopEndBursts();
    endTimer = setInterval(() => burst(40), 3000);
  }

  /* ============================================================
     EFECTOS: destellos, confeti y pétalos de rosa
     ============================================================ */
  const fx = $('#fx'), fc = fx.getContext('2d');
  let fW = 0, fH = 0, sparks = [], confetti = [], petalsFx = [];
  function resizeFx() { fW = fx.width = innerWidth; fH = fx.height = innerHeight; }
  const newSpark = (init) => ({ x: rand(0, fW), y: init ? rand(0, fH) : fH + 10, r: rand(0.8, 2.4), vy: rand(0.15, 0.5), ph: rand(0, 6.28), a: rand(0.35, 0.9), pink: Math.random() < 0.3 });
  function initSparks() { sparks = []; for (let i = 0; i < 46; i++) sparks.push(newSpark(true)); }
  const CONF_COLORS = ['#ffd98a', '#ff8fb1', '#9ee0ff', '#c9a6ff', '#b6f0a8', '#ffffff'];
  function burst(n) {
    for (let i = 0; i < n; i++) {
      confetti.push({ x: rand(0, fW), y: rand(-40, -5), vx: rand(-1.5, 1.5), vy: rand(1.5, 4.5), rot: rand(0, 6.28), vr: rand(-0.2, 0.2), w: rand(6, 12), h: rand(4, 8), c: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)] });
    }
  }
  const PETAL_COLORS = ['#c2185b', '#e8456f', '#ffffff', '#ffd6e0', '#a3123f'];
  const PIMG = [null, null, null];
  [1, 2, 3].forEach((n) => cachedLoad(urlsFor(['ui/petalo' + n], exts(C.charExt)), (u, img) => { PIMG[n - 1] = img; }));
  function fxStep(t, dt) {
    const f = dt / 16.67;
    fc.clearRect(0, 0, fW, fH);
    if (overlay !== 'cake') {
      for (const s of sparks) {
        s.y -= s.vy * f;
        s.x += Math.sin(t * 0.0006 + s.ph) * 0.25;
        if (s.y < -10) Object.assign(s, newSpark(false));
        const a = s.a * (0.5 + 0.5 * Math.sin(t * 0.003 + s.ph));
        fc.fillStyle = s.pink ? 'rgba(255,170,200,' + a + ')' : 'rgba(255,225,150,' + a + ')';
        fc.beginPath(); fc.arc(s.x, s.y, s.r, 0, 6.2832); fc.fill();
      }
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.x += p.vx * f; p.y += p.vy * f; p.vy += 0.03 * f; p.rot += p.vr * f;
      if (p.y > fH + 30) { confetti.splice(i, 1); continue; }
      fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot); fc.fillStyle = p.c; fc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); fc.restore();
    }
    // pétalos de rosa cayendo en la tarta y en el final
    if ((overlay === 'cake' || overlay === 'end') && petalsFx.length < 34 && Math.random() < 0.07 * f) {
      petalsFx.push({ x: rand(0, fW), y: -20, vy: rand(0.6, 1.4), vx: rand(-0.3, 0.3), rot: rand(0, 6.28), vr: rand(-0.03, 0.03), k: Math.floor(Math.random() * 3), s: rand(7, 12), ph: rand(0, 6.28), c: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)] });
    }
    for (let i = petalsFx.length - 1; i >= 0; i--) {
      const p = petalsFx[i];
      p.y += p.vy * f; p.x += (p.vx + Math.sin(t * 0.002 + p.ph) * 0.6) * f; p.rot += p.vr * f;
      if (p.y > fH + 30) { petalsFx.splice(i, 1); continue; }
      fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot); fc.globalAlpha = 0.85;
      const pi = PIMG[p.k];
      if (pi) { const ph = p.s * 3.2, pw = ph * pi.naturalWidth / pi.naturalHeight; fc.drawImage(pi, -pw / 2, -ph / 2, pw, ph); }
      else { fc.fillStyle = p.c; fc.beginPath(); fc.ellipse(0, 0, p.s * 0.55, p.s, 0, 0, 6.2832); fc.fill(); }
      fc.restore();
    }
  }

  /* ============================================================
     LA TARTA EN CAPAS — cada pieza es una imagen independiente
       tarta/base            piso de abajo
       tarta/arriba          piso de arriba
       tarta/vela            una vela (se repite para todas)
       tarta/llama1 … llama8 fotogramas del fuego (mínimo 3, hasta 8)
     Si falta una imagen se dibuja una silueta y se lista el archivo que falta.
     El texto «¡Feliz cumpleaños, NOMBRE!» se escribe por código ARRIBA y fuera de la tarta.
     ============================================================ */
  const cv = $('#cake'), cc = cv.getContext('2d');
  let cW = 0, cH = 0, cDpr = 1;
  let candles = [], smoke = [];
  let cakeOn = false, blowing = false, gustT0 = 0, lastOut = 0, finished = false, cakeT0 = 0;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0, active: false };
  const PALETTE = ['#ff9ec4', '#8fd8ff', '#ffe08a', '#b6f0a8', '#d9b3ff'];
  const CAKE_FONT = '"Cinzel Decorative", Georgia, serif';
  const MAX_LLAMAS = 8;
  const TK = { base: null, arriba: null, vela: null, llamas: [], pending: 3 + MAX_LLAMAS };
  const CK = { topR: 100, botR: 150, titleTop: 16, title: null };
  const COARSE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  function setCakeOn(v) { cakeOn = v; $('#game').classList.toggle('cake-on', !!v); }

  // Recorta los márgenes transparentes de la imagen (así las piezas encajan aunque el PNG tenga aire alrededor)
  function trim(img) {
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) return img;
      const t = document.createElement('canvas'); t.width = w; t.height = h;
      const x = t.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
        if (d[(y * w + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0 || (x0 === 0 && y0 === 0 && x1 === w - 1 && y1 === h - 1)) return img;
      const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext('2d').drawImage(t, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o;
    } catch (e) { return img; }                                   // p. ej. imágenes de otro dominio sin CORS
  }

  function loadCakeImages() {
    const ex = exts(C.charExt), done = () => { TK.pending--; };
    ['base', 'arriba', 'vela'].forEach((n) => cachedLoad(urlsFor(['tarta/' + n], ex), (u, img) => { TK[n] = img ? trim(img) : img; done(); }));
    for (let i = 1; i <= MAX_LLAMAS; i++) {
      ((j) => cachedLoad(urlsFor(['tarta/llama' + j], ex), (u, img) => { TK.llamas[j - 1] = img ? trim(img) : img; done(); }))(i);
    }
  }
  const cakeFrames = () => TK.llamas.filter(Boolean);
  function missingFiles() {
    const m = [], e = exts(C.charExt)[0];
    if (!TK.base) m.push('tarta/base.' + e);
    if (!TK.arriba) m.push('tarta/arriba.' + e);
    if (!TK.vela) m.push('tarta/vela.' + e);
    for (let i = 1; i <= 3; i++) if (!TK.llamas[i - 1]) m.push('tarta/llama' + i + '.' + e);
    return m;
  }

  /* ----- Medidas «en unidades»: la base mide 100 de ancho; después se escala a la pantalla ----- */
  let UL = null;
  function unitLayout() {
    const T = C.tarta;
    const asp = (im, d) => (im && im.height) ? im.width / im.height : d;
    const bW = 100, bH = bW / asp(TK.base, 2.6);
    const tW = bW * T.arriba.ancho / 100, tH = tW / asp(TK.arriba, 2.9);
    const tY = -tH + bH * T.arriba.solape / 100;                      // la base empieza en y = 0
    const candleH = tW * T.velas.alto / 100, candleW = candleH * asp(TK.vela, 0.16);
    const flameH = candleH * T.llama.alto / 100;
    const cant = parseInt(T.velas.cantidad, 10);
    const n = clamp(cant > 0 ? cant : (parseInt(C.edad, 10) || 5), 1, 12);
    const ks = [];
    let minY = tY;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1);
      const ux = (bW - tW) / 2 + tW * (T.velas.x1 + (T.velas.x2 - T.velas.x1) * u) / 100;
      const uy = tY + tH * T.velas.y / 100 + tH * T.velas.curva / 100 * Math.sin(Math.PI * u);
      minY = Math.min(minY, uy - candleH + flameH * T.llama.baja / 100 - flameH);
      ks.push({ ux, uy });
    }
    UL = { bW, bH, tW, tH, tY, candleH, candleW, flameH, ks, minY };
    return UL;
  }

  const LAY = { s: 1, ox: 0, oy: 0, fh: 10, ch: 10, cw: 3 };
  function fitLayout(w, h, topR, botR) {
    const padX = Math.max(10, w * 0.04);
    const DOWN = 34, availW = w - 2 * padX, availH = Math.max(60, h - topR - botR - DOWN);
    const gh = UL.bH - UL.minY;
    const s = Math.min(availW / UL.bW, availH / gh);
    LAY.s = s;
    LAY.ox = (w - UL.bW * s) / 2;
    LAY.oy = topR + DOWN + (availH - gh * s) / 2 - UL.minY * s;            // y de pantalla = oy + y_unidades * s
    LAY.fh = UL.flameH * s; LAY.ch = UL.candleH * s; LAY.cw = UL.candleW * s;
  }
  function placeCandles(ks) {
    const baja = C.tarta.llama.baja / 100;
    ks.forEach((k) => {
      k.px = LAY.ox + k.ux * LAY.s; k.py = LAY.oy + k.uy * LAY.s;
      k.fx = k.px; k.fy = k.py - LAY.ch + LAY.fh * baja;              // base de la llama (la mecha)
    });
  }

  /* ----- Título «¡Feliz cumpleaños, NOMBRE!» (arriba, fuera de la tarta) ----- */
  function fitSize(c, txt, maxW, maxS) {
    c.font = '700 100px ' + CAKE_FONT;
    const w100 = c.measureText(txt).width || 1;
    return Math.max(10, Math.min(maxS, maxW / w100 * 100));
  }
  function titleLayout(c, w) {
    const maxW = w * 0.92, l1 = '¡Feliz cumpleaños,', l2 = NAME + '!';
    const maxS = clamp(w * 0.055, 24, 60);
    const sOne = fitSize(c, l1 + ' ' + l2, maxW, maxS);
    if (sOne >= maxS * 0.78) return { lines: [{ t: l1 + ' ' + l2, s: sOne }], h: sOne * 1.3 };
    const s1 = fitSize(c, l1, maxW, clamp(w * 0.07, 20, 34));
    const s2 = fitSize(c, l2, maxW, clamp(w * 0.12, 30, 72));
    return { lines: [{ t: l1, s: s1 }, { t: l2, s: s2 }], h: s1 * 1.25 + s2 * 1.2 };
  }
  function drawTitle(c, tl, w, top) {
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'top';
    c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 10; c.shadowOffsetY = 2;
    c.fillStyle = C.tarta.titulo.color;
    let y = top;
    tl.lines.forEach((L) => { c.font = '700 ' + L.s + 'px ' + CAKE_FONT; c.fillText(L.t, w / 2, y); y += L.s * 1.22; });
    c.restore();
  }

  function measureCake() {
    const r = cv.getBoundingClientRect(), foot = $('#cake-foot').getBoundingClientRect();
    const safeTop = parseFloat(getComputedStyle($('#cake-scene')).paddingTop) || 0;
    CK.title = titleLayout(cc, cW);
    CK.titleTop = safeTop + Math.max(12, cH * 0.025);
    CK.topR = CK.titleTop + CK.title.h + Math.max(8, cH * 0.02);
    CK.botR = Math.max(0, r.bottom - foot.top) + 8;
  }
  function resizeCake() {
    cDpr = Math.min(window.devicePixelRatio || 1, 2);
    cW = cv.clientWidth; cH = cv.clientHeight;
    cv.width = Math.round(cW * cDpr); cv.height = Math.round(cH * cDpr);
    measureCake();
  }

  function makeCandles() {
    unitLayout();
    const t0 = performance.now();
    candles = UL.ks.map((p, i) => ({
      ux: p.ux, uy: p.uy, color: PALETTE[i % PALETTE.length],
      lit: true, ignited: false, igniteAt: 0, size: 0, lean: 0, vel: 0, agit: 0,
      ph: rand(0, 6.28), outAt: 0, ember: 0, fl: 1, sway: 0, frame: 0, ft: rand(500, 1400),
      px: 0, py: 0, fx: 0, fy: 0
    }));
    candles.sort((a, b) => a.ux - b.ux);
    candles.forEach((k, i) => { k.igniteAt = t0 + 500 + i * 230; });
  }

  let cakeWait = 0;
  function startCake(node) {
    // espera (máx. 3 s) a que terminen de cargar las imágenes de la tarta
    if (TK.pending > 0 && cakeWait++ < 25) { setTimeout(() => startCake(node), 120); return; }
    cakeWait = 0;
    overlay = 'cake';
    $('#ui').hidden = true;
    $('#end').hidden = true;
    $('#title').hidden = true;
    hideChoices();
    updateHud();
    const sc = $('#cake-scene');
    sc.hidden = false; sc.classList.remove('fade');
    setCakeOn(true);
    let hintTxt = sub(((node && node.hint) || ['Acerca el cursor a las llamas… y cuando quieras, sopla.']).join('\n'));
    if (COARSE) hintTxt = hintTxt.replace('Acerca el cursor a las llamas', 'Pasa el dedo sobre las llamas');
    const hint = $('#cake-hint');
    hint.textContent = hintTxt;
    hint.classList.remove('gone');
    const b = $('#blow');
    b.classList.remove('gone'); b.disabled = true;
    resizeCake();
    if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Cinzel Decorative"').then(() => { if (cakeOn) measureCake(); }).catch(() => {});
    makeCandles();
    blowing = false; finished = false; smoke = []; cakeT0 = performance.now();
    mouse.active = false; mouse.x = mouse.y = -999;
    setTimeout(() => { if (cakeOn && !blowing) b.disabled = false; }, 500 + candles.length * 230 + 500);
  }

  /* ----- Interacción: ratón o dedo sobre las llamas ----- */
  function setMouse(e) {
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const now = performance.now();
    const dt = Math.max(8, now - mouse.t);
    mouse.vx = clamp((x - mouse.x) / dt * 16, -40, 40);
    mouse.vy = clamp((y - mouse.y) / dt * 16, -40, 40);
    if (!mouse.active) { mouse.vx = 0; mouse.vy = 0; }
    mouse.x = x; mouse.y = y; mouse.t = now; mouse.active = true;
  }
  cv.addEventListener('pointermove', setMouse);
  cv.addEventListener('pointerdown', setMouse);
  cv.addEventListener('pointerleave', () => { mouse.active = false; });
  cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') setTimeout(() => { mouse.active = false; }, 500); });

  $('#blow').addEventListener('click', () => {
    if (blowing || !cakeOn) return;
    blowing = true;
    gustT0 = performance.now();
    candles.forEach((k, i) => { k.outAt = gustT0 + 380 + i * 170 + rand(0, 90); });
    lastOut = Math.max.apply(null, candles.map((k) => k.outAt));
    $('#cake-hint').classList.add('gone');
    $('#blow').classList.add('gone'); $('#blow').disabled = true;
    whoosh();
  });

  function whoosh() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      const len = Math.floor(ac.sampleRate * 1.1);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
      f.frequency.setValueAtTime(500, ac.currentTime);
      f.frequency.exponentialRampToValueAtTime(1800, ac.currentTime + 0.5);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.5, ac.currentTime + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.0);
      src.connect(f); f.connect(g); g.connect(ac.destination);
      src.start();
      setTimeout(() => ac.close && ac.close(), 1600);
    } catch (e) {}
  }

  /* ----- Física de cada llama + elección del fotograma ----- */
  function updateFlame(k, t, dt) {
    const f = dt / 16.67;
    if (!k.ignited && t >= k.igniteAt) k.ignited = true;
    if (k.lit && k.ignited) k.size = Math.min(1, k.size + 0.035 * f);
    if (!k.lit) k.size = Math.max(0, k.size - 0.14 * f);
    if (k.lit && blowing && t >= k.outAt) { k.lit = false; k.ember = 1; spawnSmoke(k); }

    let target = 0, agit = 0;
    const FH = LAY.fh;
    const dx = k.fx - mouse.x, dy = (k.fy - FH * 0.5) - mouse.y, d = Math.hypot(dx, dy);
    const R = Math.max(FH * 2.6, 70) * (COARSE ? 1.35 : 1);
    if (mouse.active && d < R) {
      const p = 1 - d / R, s = p * p * (3 - 2 * p);
      const dir = dx / (Math.abs(dx) + FH * 0.7);
      target = dir * s * 0.85 + clamp(mouse.vx * 0.04, -0.6, 0.6) * s;
      agit = s;
    }
    if (blowing) {
      const w = clamp((t - gustT0) / 220, 0, 1);
      target = 0.95 * w + Math.sin(t * 0.03 + k.ph) * 0.15 * w;
      agit = Math.max(agit, w);
    }
    k.agit += (agit - k.agit) * 0.12 * f;
    k.vel += (target - k.lean) * 0.09 * f;
    k.vel *= Math.pow(0.84, f);
    k.lean = clamp(k.lean + k.vel * f, -1.1, 1.1);
    const sp = 1 + k.agit * 2.2;
    k.fl = 1 + 0.07 * Math.sin(t * 0.019 * sp + k.ph) + 0.05 * Math.sin(t * 0.047 * sp + k.ph * 2.1) + 0.03 * Math.sin(t * 0.11 * sp + k.ph * 3.7);
    k.sway = Math.sin(t * 0.0021 + k.ph) * 0.06 + Math.sin(t * 0.0057 + k.ph * 1.7) * 0.03;
    if (!k.lit && k.ember > 0) k.ember = Math.max(0, k.ember - 0.004 * f);

    // Fotogramas: en reposo se queda en llama1 con parpadeos rápidos y cortos;
    // con el ratón/dedo (o al soplar) cambia de imagen sin parar → el fuego «se mueve».
    const fr = cakeFrames();
    if (fr.length > 1 && k.lit && k.size > 0.2) {
      k.ft -= dt;
      if (k.agit > 0.15 && k.ft > 150) k.ft = 0;
      if (k.ft <= 0) {
        const other = () => { let n; do { n = Math.floor(Math.random() * fr.length); } while (n === k.frame); return n; };
        if (k.agit > 0.15) { k.frame = other(); k.ft = rand(85, 135); }
        else if (k.frame !== 0) { k.frame = 0; k.ft = rand(900, 1800); }
        else { k.frame = other(); k.ft = rand(120, 170); }
      }
    } else if (fr.length <= 1) k.frame = 0;
  }

  function spawnSmoke(k) {
    const u = LAY.ch / 52;
    for (let i = 0; i < 14; i++) {
      smoke.push({ x: k.fx + rand(-1, 1) * u, y: k.fy + rand(-2, 4) * u, vx: (rand(0.2, 0.7) * (blowing ? 1 : 0.3) + rand(-0.1, 0.1)) * u, vy: -rand(0.5, 1.1) * u, life: 1 + i * 0.01, size: rand(2.5, 4.5) * u, u, dr: rand(0, 6.28) });
    }
  }

  /* ----- Dibujo ----- */
  function silTier(c, x, y, w, h, label) {        // silueta de un piso de la tarta
    const ry = Math.min(h * 0.45, w * 0.085), cx = x + w / 2;
    c.save();
    c.beginPath();
    c.moveTo(x, y + ry); c.lineTo(x, y + h - ry);
    c.ellipse(cx, y + h - ry, w / 2, ry, 0, Math.PI, 0, true);
    c.lineTo(x + w, y + ry);
    c.ellipse(cx, y + ry, w / 2, ry, 0, 0, Math.PI, true);
    c.closePath();
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(0.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,.07)');
    c.fillStyle = g; c.fill();
    c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.stroke();
    c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(cx, y + ry, w / 2 - 1, ry, 0, 0, Math.PI * 2); c.fill();
    if (label) {
      c.font = '600 ' + clamp(w * 0.045, 11, 17) + 'px ui-monospace, Menlo, Consolas, monospace';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(255,255,255,.85)'; c.shadowColor = '#000'; c.shadowBlur = 4;
      c.fillText(label, cx, y + h / 2 + ry * 0.3);
    }
    c.restore();
  }

  function drawCandle(c, k) {
    const w = LAY.cw, h = LAY.ch, x = k.px, y = k.py;
    if (TK.vela) { c.drawImage(TK.vela, x - w / 2, y - h, w, h); return; }
    c.save();                                                       // silueta de vela
    c.fillStyle = k.color; c.fillRect(x - w / 2, y - h, w, h);
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(0.4, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
    c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
    c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1.5, w * 0.22);
    const st = Math.max(10, h * 0.25);
    for (let yy = -st / 2; yy < h + st; yy += st) { c.beginPath(); c.moveTo(x - w / 2 - 1, y - h + yy); c.lineTo(x + w / 2 + 1, y - h + yy + st * 0.6); c.stroke(); }
    c.restore();
    c.strokeStyle = '#2a1a12'; c.lineWidth = Math.max(1.2, w * 0.12); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - LAY.fh * 0.12); c.stroke();
  }

  function flamePath(c, bx, by, w, h, tx, ty, mx) {
    c.beginPath();
    c.moveTo(bx - w, by);
    c.bezierCurveTo(bx - w * 1.35, by - h * 0.38, mx - w * 0.45, by - h * 0.72, tx, ty);
    c.bezierCurveTo(mx + w * 0.45, by - h * 0.72, bx + w * 1.35, by - h * 0.38, bx + w, by);
    c.bezierCurveTo(bx + w * 0.7, by + w * 0.75, bx - w * 0.7, by + w * 0.75, bx - w, by);
    c.closePath();
  }
  function drawFlameCode(c, k, t) {                 // silueta del fuego si faltan las imágenes llama1…
    const bx = k.fx, by = k.fy, q = LAY.fh / 36;
    const lean = k.lean + k.sway;
    const H = LAY.fh * k.size * k.fl * (1 - Math.abs(lean) * 0.12);
    const Wd = LAY.fh * 0.236 * k.size * (1 + k.agit * 0.15);
    const tipx = bx + lean * H * 0.95 + Math.sin(t * 0.02 + k.ph) * (0.6 + k.agit * 1.6) * q;
    const tipy = by - H * (1 - Math.min(Math.abs(lean), 1) * 0.22);
    const midx = bx + lean * H * 0.28;
    c.save();
    c.globalAlpha = clamp(k.size * 1.4, 0, 1);
    [{ s: 1, stops: [[0, 'rgba(255,190,80,.95)'], [0.55, 'rgba(255,110,20,.85)'], [1, 'rgba(220,60,10,0)']] },
     { s: 0.68, stops: [[0, 'rgba(255,245,170,1)'], [0.6, 'rgba(255,205,70,.95)'], [1, 'rgba(255,150,30,0)']] },
     { s: 0.38, stops: [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,250,200,0)']] }].forEach((L) => {
      const tx = bx + (tipx - bx) * L.s, ty = by - (by - tipy) * L.s, mx = bx + (midx - bx) * L.s;
      const g = c.createLinearGradient(bx, by, tx, ty);
      L.stops.forEach((s) => g.addColorStop(s[0], s[1]));
      c.fillStyle = g;
      flamePath(c, bx, by, Wd * L.s, H * L.s, tx, ty, mx);
      c.fill();
    });
    c.restore();
  }
  function drawFlameImg(c, k) {                     // el fotograma elegido, girado según la inclinación
    const fr = cakeFrames();
    const im = fr[Math.min(k.frame, fr.length - 1)];
    const a = clamp(k.size * 1.4, 0, 1);
    if (!im || a <= 0.01) return;
    const lean = k.lean + k.sway;
    const sx = k.size * (1 + k.agit * 0.08), sy = k.size * k.fl * (1 - Math.abs(lean) * 0.08);
    const fw = LAY.fh * (im.width / im.height);
    c.save();
    c.globalAlpha = a;
    c.translate(k.fx, k.fy); c.rotate(lean * 0.42); c.scale(sx, sy);
    c.drawImage(im, -fw / 2, -LAY.fh, fw, LAY.fh);
    c.restore();
  }
  function drawGlow(c, k, mult) {
    const r = LAY.fh * 4.5, cx = k.fx + k.lean * LAY.fh * 0.3, cy = k.fy - LAY.fh * 0.5;
    const a = 0.3 * mult * clamp(k.size, 0, 1) * k.fl;
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255,170,70,' + a.toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(255,110,40,' + (a * 0.32).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,90,30,0)');
    c.fillStyle = g;
    c.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  function drawEmber(c, k) {
    c.fillStyle = 'rgba(255,90,30,' + (k.ember * 0.9).toFixed(3) + ')';
    c.shadowColor = 'rgba(255,90,30,.9)'; c.shadowBlur = 6;
    c.beginPath(); c.arc(k.fx + k.lean * 2, k.fy + 1, Math.max(1.4, LAY.fh * 0.05), 0, 6.2832); c.fill();
    c.shadowBlur = 0; c.shadowColor = 'transparent';
  }

  // Dibuja todo (el contexto ya está escalado a píxeles CSS). live = false → imagen para guardar
  function drawCakeScene(c, w, h, t, live, ks, tl, titleTop) {
    const s = LAY.s, ox = LAY.ox, oy = LAY.oy;
    const bw = UL.bW * s, bh = UL.bH * s, tw = UL.tW * s, th = UL.tH * s;
    const tx = ox + (UL.bW - UL.tW) / 2 * s, ty = oy + UL.tY * s;
    const ph = C.placeholders, ext = exts(C.charExt)[0];

    c.fillStyle = 'rgba(0,0,0,.2)';
    c.beginPath(); c.ellipse(ox + bw / 2, oy + bh - 2, bw * 0.46, Math.max(3, bw * 0.025), 0, 0, 6.2832); c.fill();
    if (TK.base) c.drawImage(TK.base, ox, oy, bw, bh); else silTier(c, ox, oy, bw, bh, ph ? 'falta: tarta/base.' + ext : '');
    if (TK.arriba) c.drawImage(TK.arriba, tx, ty, tw, th); else silTier(c, tx, ty, tw, th, ph ? 'falta: tarta/arriba.' + ext : '');
    ks.slice().sort((a, b) => a.uy - b.uy).forEach((k) => drawCandle(c, k));

    if (live) {                                       // oscurece la sala según se apagan las velas
      let sum = 0;
      ks.forEach((k) => { if (k.lit) sum += k.size; });
      const lf = ks.length ? sum / ks.length : 0;
      c.fillStyle = 'rgba(6,3,22,' + (0.16 + 0.6 * (1 - lf)).toFixed(3) + ')';
      c.fillRect(0, 0, w, h);
    }

    const hasFr = cakeFrames().length > 0;
    c.globalCompositeOperation = 'lighter';
    ks.forEach((k) => { if (k.size > 0.02) drawGlow(c, k, live ? 1 : 0.4); });
    c.globalCompositeOperation = 'source-over';
    ks.forEach((k) => {
      if (k.size > 0.02) { if (hasFr) drawFlameImg(c, k); else drawFlameCode(c, k, t); }
      if (!k.lit && k.ember > 0) drawEmber(c, k);
    });

    if (live) {
      const f = 1;
      for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        p.x += p.vx + Math.sin(t * 0.004 + p.dr) * 0.25 * p.u * f;
        p.y += p.vy * f; p.vy *= 0.996; p.size += 0.09 * p.u * f; p.life -= 0.0075 * f;
        if (p.life <= 0) { smoke.splice(i, 1); continue; }
        const a = clamp(p.life, 0, 1) * 0.22;
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
        g.addColorStop(0, 'rgba(220,220,232,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(220,220,232,0)');
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.size * 2, 0, 6.2832); c.fill();
      }
    }

    drawTitle(c, tl, w, titleTop);

    // lista de imágenes que faltan (desaparece sola cuando las subes)
    const miss = ph ? missingFiles().filter((m) => !/tarta\/(base|arriba)\./.test(m)) : [];
    if (miss.length) {
      c.save();
      const fs = clamp(w * 0.028, 10, 13), lines = ['Imágenes que faltan:'].concat(miss);
      c.font = '600 ' + fs + 'px ui-monospace, Menlo, Consolas, monospace';
      const bwid = Math.max.apply(null, lines.map((l) => c.measureText(l).width)) + 16, bhei = lines.length * fs * 1.35 + 10;
      const px = Math.max(6, ox + bw / 2 - bwid / 2), py = oy + bh - bhei - 6;
      c.fillStyle = 'rgba(10,5,25,.72)'; c.fillRect(px, py, bwid, bhei);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.textAlign = 'left'; c.textBaseline = 'top';
      lines.forEach((l, i) => c.fillText(l, px + 8, py + 6 + i * fs * 1.35));
      c.restore();
    }

    if (live && DEBUG) {                              // ?debug=1 → cajas de cada pieza para ajustar config.js
      c.save();
      c.lineWidth = 1; c.font = '11px monospace'; c.fillStyle = '#0ff';
      c.strokeStyle = 'rgba(0,255,255,.8)'; c.strokeRect(ox, oy, bw, bh); c.fillText('base', ox + 4, oy + 12);
      c.strokeStyle = 'rgba(255,255,0,.8)'; c.strokeRect(tx, ty, tw, th); c.fillStyle = '#ff0'; c.fillText('arriba', tx + 4, ty + 12);
      ks.forEach((k) => {
        c.strokeStyle = 'rgba(255,0,255,.8)'; c.strokeRect(k.px - LAY.cw / 2, k.py - LAY.ch, LAY.cw, LAY.ch);
        c.strokeStyle = 'rgba(255,128,0,.9)'; c.strokeRect(k.fx - LAY.fh * 0.3, k.fy - LAY.fh, LAY.fh * 0.6, LAY.fh);
      });
      c.fillStyle = '#fff'; c.fillText('escala ' + s.toFixed(2) + ' px/unidad · ' + Math.round(w) + 'x' + Math.round(h), 8, h - 8);
      c.restore();
    }
  }

  function cakeStep(t, dt) {
    const f = dt / 16.67;
    mouse.vx *= Math.pow(0.9, f); mouse.vy *= Math.pow(0.9, f);
    fitLayout(cW, cH, CK.topR, CK.botR);
    placeCandles(candles);
    candles.forEach((k) => updateFlame(k, t, dt));
    const c = cc;
    c.setTransform(cDpr, 0, 0, cDpr, 0, 0);
    c.clearRect(0, 0, cW, cH);
    drawCakeScene(c, cW, cH, t, true, candles, CK.title, CK.titleTop);

    if (blowing && !finished && t > lastOut + 1700 && candles.every((k) => !k.lit)) finishCake();
  }

  function finishCake() {
    finished = true;
    if (cakeReplay) {
      setTimeout(() => { if (cakeOn) { cakeReplay = false; showEnd(); } }, 950);
    } else {
      $('#cake-scene').classList.add('fade');
      setTimeout(() => { if (cakeOn) goto((STORY.cake && STORY.cake.after) || 'end'); }, 950);
    }
  }

  /* ----- Guardar la tarta como imagen ----- */
  function downloadCanvas(cnv) {
    try {
      cnv.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tarta-' + NAME.replace(/[^\wÁÉÍÓÚÜÑáéíóúüñ-]+/g, '_') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, 'image/png');
    } catch (e) {
      alert('No se pudo guardar la imagen. Si las imágenes están en otro dominio, ese servidor debe permitir CORS.');
    }
  }

  function saveCakePng() {
    try {
      const W = 1200, H = 1500, cnv = document.createElement('canvas');
      cnv.width = W; cnv.height = H;
      const c = cnv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a0b2e'); g.addColorStop(1, '#4a1636');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      unitLayout();
      const ks = UL.ks.map((p, i) => ({ ux: p.ux, uy: p.uy, color: PALETTE[i % PALETTE.length], lit: true, size: 1, lean: 0, vel: 0, agit: 0, fl: 1, sway: 0, frame: 0, ember: 0, ph: 0, px: 0, py: 0, fx: 0, fy: 0 }));
      const tl = titleLayout(c, W), titleTop = 70;
      fitLayout(W, H, titleTop + tl.h + 50, 70);
      placeCandles(ks);
      drawCakeScene(c, W, H, 0, false, ks, tl, titleTop);
      downloadCanvas(cnv);
    } catch (e) { console.error(e); }
  }

  /* ============================================================
     BUCLE PRINCIPAL Y ARRANQUE
     ============================================================ */
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(50, t - last); last = t;
    fxStep(t, dt);
    if (cakeOn) cakeStep(t, dt);
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', () => { resizeFx(); if (cakeOn) resizeCake(); });

  resizeFx(); initSparks(); loadUi(); loadCakeImages();
  setTimeout(preloadAll, 200);
  (function dedication() {
    const d = $('#dedication');
    if (d && C.dedicatoria) { d.textContent = 'Este juego está dedicado a ' + C.dedicatoria + ' ♥'; d.hidden = false; }
  })();
  state.bg = 'b01';
  setBg('b01');
  requestAnimationFrame(frame);

  // iPhone: cuando sale el teclado (al escribir el nombre) la pantalla del juego
  // se ajusta al área visible para que el campo no quede tapado.
  if (window.visualViewport) {
    const g = $('#game'), vv = window.visualViewport;
    const fit = () => {
      if (vv.scale > 1.02) { g.style.height = ''; g.style.top = ''; return; }
      g.style.height = vv.height + 'px';
      g.style.top = vv.offsetTop + 'px';
    };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    fit();
  }

  // Atajo para probar escenas:  ?ir=c3   ?ir=fin5   ?ir=cake
  const jump = qs.get('ir');
  if (jump && STORY[jump]) {
    state = freshState();
    state.bg = 'b14'; state.night = 5; state.pal = 'final';
    state.clues = [1, 2, 3, 4, 5];
    state.name = NAME;
    renderState();
    overlay = 'game';
    $('#title').hidden = true;
    goto(jump);
  }
})();
