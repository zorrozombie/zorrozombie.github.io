(() => {
  'use strict';

  /* ============================================================
     CONFIGURACIÓN Y UTILIDADES
     ============================================================ */
  const USER_CFG = window.CONFIG || {};
  const C = Object.assign({
    nombre: 'Estela', creadoPor: '', de: '', edad: 5, petalos: 3, mensajeFinal: [],
    imageBase: 'assets/img/', bgExt: ['webp', 'jpg', 'png'], charExt: ['png', 'webp'],
    dedicatoria: '', fondoFoco: {},
    alias: {}, placeholders: true, marcoDialogo: false, velocidad: 24, musica: ''
  }, USER_CFG);
  const TARTA_DEF = {
    modo: 'auto',
    nombre: { mostrar: true, x: 50, y: 56, ancho: 34, rotacion: 0, color: '#f7d98a' },
    velas: [], zoomMovil: 1.9, foco: 50
  };
  C.tarta = Object.assign({}, TARTA_DEF, USER_CFG.tarta || {});
  C.tarta.nombre = Object.assign({}, TARTA_DEF.nombre, (USER_CFG.tarta && USER_CFG.tarta.nombre) || {});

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
    [['petalFull', 'u03'], ['petalEmpty', 'u04'], ['book', 'u01'], ['card', 'u02'], ['hourglass', 'u06'], ['frame', 'u05']].forEach((p) => {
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
      const full = i < state.petals;
      const p = document.createElement('i');
      p.className = 'petal' + (full ? '' : ' empty');
      const url = full ? UI.petalFull : UI.petalEmpty;
      if (url) { p.classList.add('img'); p.style.backgroundImage = 'url("' + url + '")'; }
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
    if (UI.card) card.style.backgroundImage = 'url("' + UI.card + '")';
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
    if (UI.book) $('#notebook .book').style.backgroundImage = 'url("' + UI.book + '")';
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
    cakeOn = false;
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
    cakeOn = false;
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
      petalsFx.push({ x: rand(0, fW), y: -20, vy: rand(0.6, 1.4), vx: rand(-0.3, 0.3), rot: rand(0, 6.28), vr: rand(-0.03, 0.03), s: rand(7, 12), ph: rand(0, 6.28), c: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)] });
    }
    for (let i = petalsFx.length - 1; i >= 0; i--) {
      const p = petalsFx[i];
      p.y += p.vy * f; p.x += (p.vx + Math.sin(t * 0.002 + p.ph) * 0.6) * f; p.rot += p.vr * f;
      if (p.y > fH + 30) { petalsFx.splice(i, 1); continue; }
      fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot); fc.globalAlpha = 0.85;
      fc.fillStyle = p.c; fc.beginPath(); fc.ellipse(0, 0, p.s * 0.55, p.s, 0, 0, 6.2832); fc.fill();
      fc.restore();
    }
  }

  /* ============================================================
     LA TARTA (igual que antes: velas interactivas con llamas que
     reaccionan al ratón y botón de soplar)
     ============================================================ */
  const cv = $('#cake'), cc = cv.getContext('2d');
  let cW = 0, cH = 0, cDpr = 1, cScale = 1, offX = 0, offY = 0;
  let candles = [], smoke = [];
  let cakeOn = false, blowing = false, gustT0 = 0, lastOut = 0, finished = false;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0, active: false };
  const PALETTE = ['#ff9ec4', '#8fd8ff', '#ffe08a', '#b6f0a8', '#d9b3ff'];

  function resizeCake() {
    cDpr = Math.min(window.devicePixelRatio || 1, 2);
    cW = cv.clientWidth; cH = cv.clientHeight;
    cv.width = Math.round(cW * cDpr); cv.height = Math.round(cH * cDpr);
    cScale = Math.min(cW / 720, (cH * 0.86) / 400, 1.35);
    offX = (cW - 800 * cScale) / 2;
    offY = cH * 0.5 - 350 * cScale;
  }

  function makeCandles() {
    const n = clamp(parseInt(C.edad, 10) || 5, 1, 12);
    candles = [];
    const cx = 400, cy = 284, rx = 120, ry = 18;
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      const th = n === 1 ? Math.PI / 2 : Math.PI * (0.1 + 0.8 * i / (n - 1));
      const x = cx + rx * Math.cos(th), y = cy + ry * Math.sin(th);
      const h = 52 + (i % 3) * 3;
      candles.push({
        x, y, h, fy: y - h - 7, color: PALETTE[i % PALETTE.length],
        lit: true, ignited: false, igniteAt: 0, size: 0, lean: 0, vel: 0, agit: 0,
        ph: rand(0, 6.28), outAt: 0, ember: 0, fl: 1, sway: 0
      });
    }
    candles.sort((a, b) => a.x - b.x);
    candles.forEach((k, i) => { k.igniteAt = t0 + 500 + i * 230; });
  }

  let cakeWait = 0;
  function startCake(node) {
    // si las imágenes de la tarta aún se están cargando, espera un momento (máx. 3 s)
    if (!(CAKEIMG.litDone && CAKEIMG.offDone) && cakeWait++ < 25) { setTimeout(() => startCake(node), 120); return; }
    cakeWait = 0;
    overlay = 'cake';
    $('#ui').hidden = true;
    $('#end').hidden = true;
    $('#title').hidden = true;
    hideChoices();
    updateHud();
    const sc = $('#cake-scene');
    sc.hidden = false; sc.classList.remove('fade');
    resizeCake();
    cakeImgOn = useCakeImage();
    if (cakeImgOn) { candles = []; setupImgCandles(); } else makeCandles();
    blowing = false; finished = false; smoke = []; smokeImg = []; cakeMix = 0; cakeT0 = performance.now();
    mouse.active = false; mouse.x = mouse.y = -999;
    cakeOn = true;
    const hint = $('#cake-hint');
    const hintLines = ((node && node.hint) || ['Acerca el cursor a las llamas… y cuando quieras, sopla.']).slice();
    if (cakeImgOn && hintLines.length > 1) hintLines[hintLines.length - 1] = 'Cuando quieras, sopla.';
    hint.textContent = sub(hintLines.join('\n'));
    hint.classList.remove('gone');
    const b = $('#blow');
    b.classList.remove('gone'); b.disabled = true;
    const wait = cakeImgOn ? 1000 : 500 + candles.length * 230 + 500;
    setTimeout(() => { if (cakeOn && !blowing) b.disabled = false; }, wait);
  }

  /* ----- Interacción ----- */
  function setMouse(e) {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left - offX) / cScale;
    const y = (e.clientY - r.top - offY) / cScale;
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
    if (cakeImgOn) {
      imgCandles.forEach((k, i) => { k.outAt = gustT0 + 650 + i * 140 + rand(0, 80); });
      lastOut = gustT0 + 650 + 900;   // fin del fundido a la imagen de velas apagadas
    } else {
      candles.forEach((k, i) => { k.outAt = gustT0 + 380 + i * 170 + rand(0, 90); });
      lastOut = Math.max.apply(null, candles.map((k) => k.outAt));
    }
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

  /* ----- Física de las llamas ----- */
  function updateFlame(k, t, dt) {
    const f = dt / 16.67;
    if (!k.ignited && t >= k.igniteAt) k.ignited = true;
    if (k.lit && k.ignited) k.size = Math.min(1, k.size + 0.035 * f);
    if (!k.lit) k.size = Math.max(0, k.size - 0.14 * f);
    if (k.lit && blowing && t >= k.outAt) { k.lit = false; k.ember = 1; spawnSmoke(k); }

    let target = 0, agit = 0;
    const dx = k.x - mouse.x, dy = (k.fy - 14) - mouse.y, d = Math.hypot(dx, dy), R = 150;
    if (mouse.active && d < R) {
      const p = 1 - d / R, s = p * p * (3 - 2 * p);
      const dir = dx / (Math.abs(dx) + 25);
      target = dir * s * 0.85 + clamp(mouse.vx * 0.04, -0.6, 0.6) * s;
      agit = s;
    }
    if (blowing) {
      const w = clamp((t - gustT0) / 220, 0, 1);
      target = 0.95 * w + Math.sin(t * 0.03 + k.ph) * 0.15 * w;
      agit = w;
    }
    k.agit += (agit - k.agit) * 0.12 * f;
    k.vel += (target - k.lean) * 0.09 * f;
    k.vel *= Math.pow(0.84, f);
    k.lean = clamp(k.lean + k.vel * f, -1.1, 1.1);
    const sp = 1 + k.agit * 2.2;
    k.fl = 1 + 0.07 * Math.sin(t * 0.019 * sp + k.ph) + 0.05 * Math.sin(t * 0.047 * sp + k.ph * 2.1) + 0.03 * Math.sin(t * 0.11 * sp + k.ph * 3.7);
    k.sway = Math.sin(t * 0.0021 + k.ph) * 0.06 + Math.sin(t * 0.0057 + k.ph * 1.7) * 0.03;
    if (!k.lit && k.ember > 0) k.ember = Math.max(0, k.ember - 0.004 * f);
  }

  function spawnSmoke(k) {
    for (let i = 0; i < 14; i++) {
      smoke.push({ x: k.x + rand(-1, 1), y: k.fy + rand(-2, 4), vx: rand(0.2, 0.7) * (blowing ? 1 : 0.3) + rand(-0.1, 0.1), vy: -rand(0.5, 1.1), life: 1 + i * 0.01, size: rand(2.5, 4.5), dr: rand(0, 6.28) });
    }
  }

  /* ----- Dibujo de la tarta ----- */
  function tier(c, cx, topY, w, h, dark, mid, frost) {
    const rx = w / 2, ry = w * 0.085;
    const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, dark); g.addColorStop(0.35, mid); g.addColorStop(0.7, mid); g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx - rx, topY);
    c.lineTo(cx - rx, topY + h);
    c.ellipse(cx, topY + h, rx, ry, 0, Math.PI, 0, true);
    c.lineTo(cx + rx, topY);
    c.ellipse(cx, topY, rx, ry, 0, 0, Math.PI, true);
    c.closePath();
    c.fill();
    const tg = c.createRadialGradient(cx, topY, 10, cx, topY, rx);
    tg.addColorStop(0, '#fffaf0'); tg.addColorStop(1, frost);
    c.fillStyle = tg;
    c.beginPath(); c.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff1e0'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.ellipse(cx, topY, rx - 3, ry - 2, 0, 0.04 * Math.PI, 0.96 * Math.PI); c.stroke();
    c.fillStyle = '#fff1e0';
    const drips = Math.round(w / 34);
    for (let i = 0; i < drips; i++) {
      const x = cx - rx + 22 + (w - 44) * (i + 0.5) / drips;
      const ex = clamp((x - cx) / rx, -1, 1);
      const edge = topY + ry * Math.sqrt(1 - ex * ex);
      const len = 14 + 16 * Math.abs(Math.sin(i * 2.7 + 1));
      c.beginPath();
      c.moveTo(x - 8, edge - 4);
      c.lineTo(x - 8, edge + len);
      c.arc(x, edge + len, 8, Math.PI, 0, true);
      c.lineTo(x + 8, edge - 4);
      c.closePath(); c.fill();
    }
  }

  function fitText(c, txt, maxW, size, font) {
    c.font = '700 ' + size + 'px ' + font;
    while (c.measureText(txt).width > maxW && size > 12) { size -= 2; c.font = '700 ' + size + 'px ' + font; }
  }

  function drawCakeBody(c) {
    const cx = 400, FONT = '"Cinzel Decorative", Georgia, serif';
    const pg = c.createRadialGradient(cx, 480, 40, cx, 480, 345);
    pg.addColorStop(0, '#f8f3ff'); pg.addColorStop(1, '#a99ac9');
    c.fillStyle = pg; c.beginPath(); c.ellipse(cx, 482, 345, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(40,20,70,.25)'; c.beginPath(); c.ellipse(cx, 478, 285, 40, 0, 0, Math.PI * 2); c.fill();

    tier(c, cx, 370, 480, 95, '#4d1731', '#8c3257', '#e9cdb8');
    for (let i = 0; i < 11; i++) {
      const th = Math.PI * (0.05 + 0.9 * i / 10);
      const x = cx + 207 * Math.cos(th), y = 370 + 35 * Math.sin(th) + 1;
      c.fillStyle = '#b3134f'; c.beginPath(); c.arc(x, y, 7, 0, 6.2832); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(x - 2.2, y - 2.4, 2, 0, 6.2832); c.fill();
      if (i % 2 === 0) { c.fillStyle = '#3f9a5a'; c.beginPath(); c.ellipse(x + 8, y - 5, 6, 2.6, -0.6, 0, 6.2832); c.fill(); }
    }
    tier(c, cx, 282, 340, 88, '#a8456a', '#f08fae', '#f6d9d0');
    for (let i = 0; i < 24; i++) {
      const th = Math.PI * (0.03 + 0.94 * i / 23);
      const x = cx + 152 * Math.cos(th), y = 282 + 25 * Math.sin(th);
      const pgr = c.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.5);
      pgr.addColorStop(0, '#ffffff'); pgr.addColorStop(1, '#e8d9ea');
      c.fillStyle = pgr; c.beginPath(); c.arc(x, y, 4.2, 0, 6.2832); c.fill();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 3; c.shadowOffsetY = 1;
    c.fillStyle = '#fff3d6';
    fitText(c, NAME, 380, 40, FONT); c.fillText(NAME, cx, 458);
    c.fillStyle = '#fff6f0';
    c.font = '700 22px ' + FONT; c.fillText('Feliz cumpleaños', cx, 352);
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  }

  function drawCandle(c, k) {
    const w = 12, x = k.x, y = k.y, top = y - k.h;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + 3, y + 1, 10, 3.5, 0, 0, 6.2832); c.fill();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(0.4, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
    c.fillStyle = k.color; c.fillRect(x - w / 2, top, w, k.h);
    c.fillStyle = g; c.fillRect(x - w / 2, top, w, k.h);
    c.save();
    c.beginPath(); c.rect(x - w / 2, top, w, k.h); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3;
    for (let yy = -6; yy < k.h + 8; yy += 13) { c.beginPath(); c.moveTo(x - w / 2 - 1, top + yy); c.lineTo(x + w / 2 + 1, top + yy + 8); c.stroke(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x, top, w / 2, 2.6, 0, 0, 6.2832); c.fill();
    c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + k.lean * 1.5, top - 4, x + k.lean * 2.5, k.fy + 1); c.stroke();
  }

  function flamePath(c, bx, by, w, h, tx, ty, mx) {
    c.beginPath();
    c.moveTo(bx - w, by);
    c.bezierCurveTo(bx - w * 1.35, by - h * 0.38, mx - w * 0.45, by - h * 0.72, tx, ty);
    c.bezierCurveTo(mx + w * 0.45, by - h * 0.72, bx + w * 1.35, by - h * 0.38, bx + w, by);
    c.bezierCurveTo(bx + w * 0.7, by + w * 0.75, bx - w * 0.7, by + w * 0.75, bx - w, by);
    c.closePath();
  }

  function drawFlame(c, k, t) {
    const bx = k.x, by = k.fy;
    const lean = k.lean + k.sway;
    const H = 36 * k.size * k.fl * (1 - Math.abs(lean) * 0.12);
    const Wd = 8.5 * k.size * (1 + k.agit * 0.15);
    const tipx = bx + lean * H * 0.95 + Math.sin(t * 0.02 + k.ph) * (0.6 + k.agit * 1.6);
    const tipy = by - H * (1 - Math.min(Math.abs(lean), 1) * 0.22);
    const midx = bx + lean * H * 0.28;
    c.save();
    c.globalAlpha = clamp(k.size * 1.4, 0, 1);
    const layers = [
      { s: 1,    stops: [[0, 'rgba(255,190,80,.95)'], [0.55, 'rgba(255,110,20,.85)'], [1, 'rgba(220,60,10,0)']] },
      { s: 0.68, stops: [[0, 'rgba(255,245,170,1)'],  [0.6, 'rgba(255,205,70,.95)'],  [1, 'rgba(255,150,30,0)']] },
      { s: 0.38, stops: [[0, 'rgba(255,255,255,1)'],  [1, 'rgba(255,250,200,0)']] }
    ];
    layers.forEach((L) => {
      const tx = bx + (tipx - bx) * L.s, ty = by - (by - tipy) * L.s, mx = bx + (midx - bx) * L.s;
      const g = c.createLinearGradient(bx, by, tx, ty);
      L.stops.forEach((s) => g.addColorStop(s[0], s[1]));
      c.fillStyle = g;
      flamePath(c, bx, by, Wd * L.s, H * L.s, tx, ty, mx);
      c.fill();
    });
    const bg = c.createRadialGradient(bx, by + 1, 0, bx, by + 1, Wd * 1.1);
    bg.addColorStop(0, 'rgba(80,130,255,.65)'); bg.addColorStop(1, 'rgba(80,130,255,0)');
    c.fillStyle = bg; c.beginPath(); c.arc(bx, by + 1, Wd * 1.1, 0, 6.2832); c.fill();
    c.restore();
  }

  function drawGlow(c, k) {
    const r = 210, cx = k.x + k.lean * 12, cy = k.fy - 14;
    const a = 0.3 * clamp(k.size, 0, 1) * k.fl;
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
    c.beginPath(); c.arc(k.x + k.lean * 2.5, k.fy + 1, 1.8, 0, 6.2832); c.fill();
    c.shadowBlur = 0; c.shadowColor = 'transparent';
  }

  function cakeStepCode(t, dt) {
    const f = dt / 16.67;
    mouse.vx *= Math.pow(0.9, f); mouse.vy *= Math.pow(0.9, f);
    candles.forEach((k) => updateFlame(k, t, dt));

    const c = cc;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(cDpr * cScale, 0, 0, cDpr * cScale, cDpr * offX, cDpr * offY);
    drawCakeBody(c);
    candles.forEach((k) => drawCandle(c, k));

    let sum = 0;
    candles.forEach((k) => { if (k.lit) sum += k.size; });
    const lf = candles.length ? sum / candles.length : 0;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = 'rgba(6,3,22,' + (0.36 + 0.5 * (1 - lf)).toFixed(3) + ')';
    c.fillRect(0, 0, cv.width, cv.height);

    c.setTransform(cDpr * cScale, 0, 0, cDpr * cScale, cDpr * offX, cDpr * offY);
    c.globalCompositeOperation = 'lighter';
    candles.forEach((k) => { if (k.size > 0.02) drawGlow(c, k); });
    c.globalCompositeOperation = 'source-over';
    candles.forEach((k) => {
      if (k.size > 0.02) drawFlame(c, k, t);
      if (!k.lit && k.ember > 0) drawEmber(c, k);
    });

    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i];
      p.x += p.vx + Math.sin(t * 0.004 + p.dr) * 0.25 * f;
      p.y += p.vy * f; p.vy *= 0.996; p.size += 0.09 * f; p.life -= 0.0075 * f;
      if (p.life <= 0) { smoke.splice(i, 1); continue; }
      const a = clamp(p.life, 0, 1) * 0.22;
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
      g.addColorStop(0, 'rgba(220,220,232,' + a.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(220,220,232,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(p.x, p.y, p.size * 2, 0, 6.2832); c.fill();
    }

    if (blowing && !finished && t > lastOut + 1700 && candles.every((k) => !k.lit)) {
      finished = true;
      if (cakeReplay) {
        setTimeout(() => { if (cakeOn) { cakeReplay = false; showEnd(); } }, 950);
      } else {
        $('#cake-scene').classList.add('fade');
        setTimeout(() => { if (cakeOn) goto((STORY.cake && STORY.cake.after) || 'end'); }, 950);
      }
    }
  }

  /* ============================================================
     TARTA CON IMÁGENES
       cg/cg08      = tarta con las velas encendidas
       cg/cg08_off  = la misma tarta con las velas apagadas (opcional)
     El nombre se escribe por código sobre la imagen.
     ============================================================ */
  const CAKEIMG = { lit: null, off: null, back: null };
  let cakeImgOn = false, cakeMix = 0, cakeT0 = 0, imgCandles = [], smokeImg = [];
  const CAKE_FONT = '"Cinzel Decorative", Georgia, serif';

  function loadCakeImages() {
    loadFirstUrl(urlsFor(['cg/cg08'], exts(C.bgExt)), (u, img) => {
      CAKEIMG.lit = img;
      const t = document.createElement('canvas');   // versión minúscula para el fondo desenfocado
      t.width = 32; t.height = Math.max(8, Math.round(32 * img.naturalHeight / img.naturalWidth));
      t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
      CAKEIMG.back = t;
      CAKEIMG.litDone = true;
    }, () => { CAKEIMG.litDone = true; });
    loadFirstUrl(urlsFor(['cg/cg08_off'], exts(C.bgExt)),
      (u, img) => { CAKEIMG.off = img; CAKEIMG.offDone = true; },
      () => { CAKEIMG.offDone = true; });
  }
  function useCakeImage() { return !!CAKEIMG.lit && C.tarta.modo !== 'codigo'; }
  function setupImgCandles() { imgCandles = (C.tarta.velas || []).map((v) => ({ x: v.x, y: v.y, outAt: 0, done: false })); }

  // Calcula dónde se dibuja la imagen (entera en horizontal; ampliada en móvil vertical)
  function imgRect(img, W, H) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const sContain = Math.min(W / iw, H / ih), sCover = Math.max(W / iw, H / ih);
    const portrait = W / H < 1;
    const s = Math.min(sContain * (portrait ? C.tarta.zoomMovil : 1), sCover);
    const dw = iw * s, dh = ih * s;
    let left = (W - dw) / 2;
    if (dw > W) left = clamp(W / 2 - (portrait ? C.tarta.foco / 100 : 0.5) * dw, W - dw, 0);
    return { left, top: (H - dh) / 2, dw, dh };
  }

  function drawNameOnCake(c, r) {
    const cfg = C.tarta.nombre;
    if (!cfg.mostrar) return;
    const txt = '¡Feliz cumpleaños, ' + NAME + '!';
    c.save();
    c.translate(r.left + cfg.x / 100 * r.dw, r.top + cfg.y / 100 * r.dh);
    c.rotate((cfg.rotacion || 0) * Math.PI / 180);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    fitText(c, txt, cfg.ancho / 100 * r.dw, Math.max(14, r.dw * 0.05), CAKE_FONT);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = r.dw * 0.004; c.shadowOffsetY = r.dw * 0.0015;
    c.fillStyle = cfg.color || '#f7d98a';
    c.fillText(txt, 0, 0);
    c.restore();
  }

  function spawnSmokeImg(px, py, dw) {
    const u = dw / 1000;
    for (let i = 0; i < 12; i++) {
      smokeImg.push({ x: px + rand(-1, 1) * u, y: py + rand(-2, 2) * u, vx: rand(0.1, 0.6) * u, vy: -rand(0.5, 1.1) * u, life: 1 + i * 0.01, size: rand(2.5, 4.5) * u, u, dr: rand(0, 6.28) });
    }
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

  function cakeStep(t, dt) { if (cakeImgOn) cakeStepImg(t, dt); else cakeStepCode(t, dt); }

  function cakeStepImg(t, dt) {
    const f = dt / 16.67;
    const c = cc, W = cv.width, H = cv.height, img = CAKEIMG.lit;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    if (CAKEIMG.back) { c.imageSmoothingEnabled = true; c.drawImage(CAKEIMG.back, 0, 0, W, H); }
    c.fillStyle = 'rgba(6,3,22,.5)'; c.fillRect(0, 0, W, H);
    const r = imgRect(img, W, H);
    const fadeIn = clamp((t - cakeT0) / 900, 0, 1);
    if (blowing) cakeMix = clamp((t - gustT0 - 650) / 900, 0, 1);

    c.globalAlpha = fadeIn;
    c.drawImage(img, r.left, r.top, r.dw, r.dh);
    if (cakeMix > 0) {
      if (CAKEIMG.off) { c.globalAlpha = fadeIn * cakeMix; c.drawImage(CAKEIMG.off, r.left, r.top, r.dw, r.dh); }
      else { c.globalAlpha = 1; c.fillStyle = 'rgba(6,3,22,' + (0.55 * cakeMix).toFixed(3) + ')'; c.fillRect(r.left, r.top, r.dw, r.dh); }
    }
    c.globalAlpha = 1;

    // brillo que parpadea y humo en cada mecha (solo si configuras tarta.velas)
    const flick = 1 + 0.12 * Math.sin(t * 0.02 * (blowing ? 3 : 1)) + 0.08 * Math.sin(t * 0.053);
    c.globalCompositeOperation = 'lighter';
    imgCandles.forEach((k) => {
      const px = r.left + k.x / 100 * r.dw, py = r.top + k.y / 100 * r.dh;
      if (!k.done && blowing && t >= k.outAt) { k.done = true; spawnSmokeImg(px, py, r.dw); }
      if (!k.done) {
        const rad = r.dw * 0.09, a = (0.26 * flick * fadeIn).toFixed(3);
        const g = c.createRadialGradient(px, py, 1, px, py, rad);
        g.addColorStop(0, 'rgba(255,170,70,' + a + ')'); g.addColorStop(1, 'rgba(255,90,30,0)');
        c.fillStyle = g; c.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }
    });
    c.globalCompositeOperation = 'source-over';

    for (let i = smokeImg.length - 1; i >= 0; i--) {
      const p = smokeImg[i];
      p.x += p.vx + Math.sin(t * 0.004 + p.dr) * 0.25 * p.u * f;
      p.y += p.vy * f; p.size += 0.09 * p.u * f; p.life -= 0.0075 * f;
      if (p.life <= 0) { smokeImg.splice(i, 1); continue; }
      const a = clamp(p.life, 0, 1) * 0.22;
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
      g.addColorStop(0, 'rgba(220,220,232,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(220,220,232,0)');
      c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.size * 2, 0, 6.2832); c.fill();
    }

    drawNameOnCake(c, r);

    if (DEBUG) {   // ?debug=1 → rejilla del 10 % para colocar el nombre y las velas
      c.save();
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.fillStyle = '#fff'; c.lineWidth = 1;
      c.font = Math.max(10, Math.round(r.dw * 0.014)) + 'px monospace';
      for (let p = 0; p <= 100; p += 10) {
        const x = r.left + p / 100 * r.dw, y = r.top + p / 100 * r.dh;
        c.beginPath(); c.moveTo(x, r.top); c.lineTo(x, r.top + r.dh); c.moveTo(r.left, y); c.lineTo(r.left + r.dw, y); c.stroke();
        c.fillText(p, x + 3, r.top + 14); c.fillText(p, r.left + 3, y - 3);
      }
      c.restore();
    }

    if (blowing && !finished && t > lastOut + 1500) finishCake();
  }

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

  function saveCakePngImg() {
    const img = CAKEIMG.lit;
    const sc = Math.min(1, 1800 / img.naturalWidth);
    const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
    const cnv = document.createElement('canvas');
    cnv.width = W; cnv.height = H;
    const c = cnv.getContext('2d');
    c.drawImage(img, 0, 0, W, H);
    drawNameOnCake(c, { left: 0, top: 0, dw: W, dh: H });
    downloadCanvas(cnv);
  }

  /* ----- Guardar la tarta como imagen ----- */
  function saveCakePng() {
    if (useCakeImage()) { saveCakePngImg(); return; }
    try {
      if (!candles.length) makeCandles();
      const W = 1200, H = 900, cnv = document.createElement('canvas');
      cnv.width = W; cnv.height = H;
      const c = cnv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a0b2e'); g.addColorStop(1, '#4a1636');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const s = 1.4;
      c.setTransform(s, 0, 0, s, (W - 800 * s) / 2, H * 0.52 - 350 * s);
      const cs = candles.map((k) => Object.assign({}, k, { lit: true, size: 1, lean: 0, vel: 0, agit: 0, fl: 1, sway: 0 }));
      drawCakeBody(c);
      cs.forEach((k) => drawCandle(c, k));
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.4;
      cs.forEach((k) => drawGlow(c, k));
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      cs.forEach((k) => drawFlame(c, k, 0));
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#ffe7a8';
      fitText(c, '¡Feliz cumpleaños, ' + NAME + '!', W - 160, 54, '"Cinzel Decorative", Georgia, serif');
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10;
      c.fillText('¡Feliz cumpleaños, ' + NAME + '!', W / 2, 70);
      cnv.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tarta-' + NAME.replace(/[^\wÁÉÍÓÚÜÑáéíóúüñ-]+/g, '_') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, 'image/png');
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
