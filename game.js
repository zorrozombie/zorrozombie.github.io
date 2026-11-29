(() => {
  'use strict';

  /* ============================================================
     CONFIGURACIÓN Y UTILIDADES
     ============================================================ */
  const C = Object.assign({
    nombre: 'NOMBRE', de: '', edad: 5, mensajeFinal: [],
    imageBase: 'assets/img/', bgExt: ['webp', 'jpg', 'png'], charExt: ['png', 'webp'],
    placeholders: true, velocidad: 24, musica: ''
  }, window.CONFIG || {});

  const qs = new URLSearchParams(location.search);
  if (qs.get('nombre')) C.nombre = qs.get('nombre').slice(0, 40);
  const NAME = C.nombre;
  const STORY = window.STORY, CHARS = window.CHARS || {};
  const SAVE_KEY = 'caraval-zorrozombie-save';

  const $ = (s) => document.querySelector(s);
  const sub = (s) => String(s || '').replace(/\{n\}/g, NAME);
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const exts = (v) => [].concat(v);
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  document.title = 'Caraval · para ' + NAME;

  /* Carga una imagen probando varias extensiones en orden */
  function loadFirst(base, list, ok) {
    let i = 0;
    (function next() {
      if (i >= list.length) return;
      const url = C.imageBase + base + '.' + list[i++];
      const img = new Image();
      img.onload = () => ok(url, img);
      img.onerror = next;
      img.src = url;
    })();
  }

  /* ============================================================
     ESTADO
     ============================================================ */
  const freshState = () => ({ bg: null, bgc: ['#1b1035', '#3a1a4f'], left: null, right: null, night: 0, clues: [] });
  let state = freshState();
  let curId = null, curNode = null;
  let typing = false, typeTimer = null, fullText = '', pendingCb = null;
  let overlay = 'title'; // title | game | cake | end

  function save(id) { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ id, state })); } catch (e) {} }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && STORY[s.id] && s.state) return s; } catch (e) {} return null; }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  /* ============================================================
     FONDOS Y PERSONAJES
     ============================================================ */
  let layerIdx = 0;
  function setBg(key, cols) {
    const layers = [$('#bg0'), $('#bg1')];
    const next = layers[1 - layerIdx], prev = layers[layerIdx];
    cols = cols || ['#1b1035', '#3a1a4f'];
    next.style.backgroundImage = 'linear-gradient(160deg,' + cols[0] + ',' + cols[1] + ')';
    next.removeAttribute('data-label');
    next.dataset.key = key || '';
    if (key) {
      if (C.placeholders) next.setAttribute('data-label', '[ falta imagen: bg_' + key + '.' + exts(C.bgExt)[0] + ' ]');
      loadFirst('bg_' + key, exts(C.bgExt), (url) => {
        if (next.dataset.key !== key) return;
        next.style.backgroundImage = 'url("' + url + '")';
        next.removeAttribute('data-label');
      });
    }
    next.style.opacity = 1;
    prev.style.opacity = 0;
    layerIdx = 1 - layerIdx;
  }

  function setChar(slot, id) {
    const el = $('#char-' + slot);
    el.classList.remove('show');
    el.innerHTML = '';
    el.dataset.id = id || '';
    if (!id) return;
    const def = CHARS[id] || { name: id, color: '#888' };
    const wrap = document.createElement('div');
    wrap.className = 'sprite ph';
    wrap.innerHTML =
      '<svg viewBox="0 0 200 400" aria-hidden="true"><ellipse cx="100" cy="95" rx="48" ry="55" fill="' + def.color + '"/>' +
      '<path d="M18 400 C18 250 60 188 100 188 C140 188 182 250 182 400 Z" fill="' + def.color + '"/></svg>';
    if (C.placeholders) {
      const sp = document.createElement('span');
      sp.textContent = def.name + '\n[ falta: char_' + id + '.' + exts(C.charExt)[0] + ' ]';
      sp.style.whiteSpace = 'pre-line';
      wrap.appendChild(sp);
    }
    el.appendChild(wrap);
    loadFirst('char_' + id, exts(C.charExt), (url, img) => {
      if (el.dataset.id !== id) return;
      img.alt = def.name;
      wrap.className = 'sprite';
      wrap.innerHTML = '';
      wrap.appendChild(img);
    });
    void el.offsetWidth;
    el.classList.add('show');
  }

  function renderState() {
    setBg(state.bg, state.bgc);
    setChar('left', state.left);
    setChar('right', state.right);
    updateHud();
  }

  /* ============================================================
     HUD
     ============================================================ */
  let toastTimer = null;
  function updateHud() {
    $('#hud').hidden = state.night === 0;
    const moons = $('#moons');
    moons.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const m = document.createElement('i');
      m.className = 'moon' + (i <= state.clues.length ? ' done' : (i === state.night ? ' now' : ''));
      moons.appendChild(m);
    }
    $('#night-label').textContent = 'Noche ' + state.night + ' de 5';
    $('#clue-count').textContent = '✦ ' + state.clues.length + '/5';
  }
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ============================================================
     DIÁLOGO (máquina de escribir)
     ============================================================ */
  function say(who, text, cb) {
    $('#ui').hidden = false;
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
    $('#next-hint').style.visibility = (curNode && curNode.next) ? 'visible' : 'hidden';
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

  /* ============================================================
     FLUJO DE LA HISTORIA
     ============================================================ */
  function applyNode(n) {
    if (n.bg !== undefined && n.bg !== state.bg) {
      state.bg = n.bg;
      if (n.bgc) state.bgc = n.bgc;
      setBg(state.bg, state.bgc);
    }
    if ('left' in n && n.left !== state.left) { state.left = n.left; setChar('left', n.left); }
    if ('right' in n && n.right !== state.right) { state.right = n.right; setChar('right', n.right); }
    if (n.night && n.night !== state.night) { state.night = n.night; updateHud(); }
    if (n.clue && !state.clues.includes(n.clue)) {
      state.clues.push(n.clue);
      updateHud();
      toast('✦ Pista conseguida: ' + n.clue);
    }
  }

  function goto(id) {
    const n = STORY[id];
    if (!n) { console.error('Nodo no encontrado:', id); return; }
    curId = id; curNode = n;
    hideChoices();
    $('#game').classList.toggle('fail', !!n.fail);

    if (n.type === 'cake') { save(id); startCake(); return; }
    if (n.type === 'end') { showEnd(); return; }

    overlay = 'game';
    cakeOn = false;
    $('#cake-scene').hidden = true;
    $('#cake-scene').classList.remove('fade');
    $('#end').hidden = true;
    $('#title').hidden = true;

    applyNode(n);
    save(n.fail ? n.retry : id);
    say(n.who, n.text, () => {
      if (n.choices) showChoices(n.choices);
      else if (n.fail) showChoices([{ t: 'Volver a intentarlo ↺', next: n.retry }], true, 'retry');
    });
  }

  function advance() {
    if (overlay !== 'game') return;
    if (typing) { finishTyping(); return; }
    if (curNode && curNode.next && $('#choices').hidden) goto(curNode.next);
  }

  document.addEventListener('click', (e) => {
    if (overlay !== 'game') return;
    if (e.target.closest('button')) return;
    advance();
  });
  document.addEventListener('keydown', (e) => {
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
     TÍTULO, FINAL Y MÚSICA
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

  $('#title-sub').textContent = 'Un juego para ' + NAME;
  const saved = loadSave();
  if (saved) $('#btn-continue').hidden = false;

  $('#btn-start').addEventListener('click', () => {
    clearSave();
    state = freshState();
    renderState();
    startMusic();
    goto('intro1');
  });
  $('#btn-continue').addEventListener('click', () => {
    const s = loadSave();
    if (!s) return;
    state = s.state;
    renderState();
    startMusic();
    goto(s.id);
  });
  $('#btn-again').addEventListener('click', () => {
    stopEndBursts();
    $('#end').hidden = true;
    state = freshState();
    renderState();
    $('#title').hidden = false;
    overlay = 'title';
    $('#ui').hidden = true;
    $('#hud').hidden = true;
    $('#btn-continue').hidden = true;
  });

  let endTimer = null;
  function stopEndBursts() { clearInterval(endTimer); endTimer = null; }
  function showEnd() {
    overlay = 'end';
    cakeOn = false;
    clearSave();
    $('#ui').hidden = true;
    $('#hud').hidden = true;
    $('#cake-scene').hidden = true;
    $('#title').hidden = true;
    hideChoices();
    $('#end-title').textContent = '¡Feliz cumpleaños, ' + NAME + '!';
    const msg = $('#end-msg');
    msg.innerHTML = '';
    (C.mensajeFinal || []).forEach((t) => { const p = document.createElement('p'); p.textContent = sub(t); msg.appendChild(p); });
    $('#end-sign').textContent = C.de ? '— ' + C.de : '';
    $('#end').hidden = false;
    burst(180);
    stopEndBursts();
    endTimer = setInterval(() => burst(50), 2600);
  }

  /* ============================================================
     EFECTOS: destellos y confeti
     ============================================================ */
  const fx = $('#fx'), fc = fx.getContext('2d');
  let fW = 0, fH = 0, sparks = [], confetti = [];
  function resizeFx() { fW = fx.width = innerWidth; fH = fx.height = innerHeight; }
  const newSpark = (init) => ({ x: rand(0, fW), y: init ? rand(0, fH) : fH + 10, r: rand(0.8, 2.4), vy: rand(0.15, 0.5), ph: rand(0, 6.28), a: rand(0.35, 0.9), pink: Math.random() < 0.3 });
  function initSparks() { sparks = []; for (let i = 0; i < 46; i++) sparks.push(newSpark(true)); }
  const CONF_COLORS = ['#ffd98a', '#ff8fb1', '#9ee0ff', '#c9a6ff', '#b6f0a8', '#ffffff'];
  function burst(n) {
    for (let i = 0; i < n; i++) {
      confetti.push({ x: rand(0, fW), y: rand(-40, -5), vx: rand(-1.5, 1.5), vy: rand(1.5, 4.5), rot: rand(0, 6.28), vr: rand(-0.2, 0.2), w: rand(6, 12), h: rand(4, 8), c: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)] });
    }
  }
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
  }

  /* ============================================================
     LA TARTA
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

  function startCake() {
    overlay = 'cake';
    $('#ui').hidden = true;
    $('#end').hidden = true;
    $('#title').hidden = true;
    hideChoices();
    const sc = $('#cake-scene');
    sc.hidden = false; sc.classList.remove('fade');
    resizeCake(); makeCandles();
    blowing = false; finished = false; smoke = [];
    mouse.active = false; mouse.x = mouse.y = -999;
    cakeOn = true;
    $('#cake-hint').classList.remove('gone');
    const b = $('#blow');
    b.classList.remove('gone'); b.disabled = true;
    setTimeout(() => { if (cakeOn && !blowing) b.disabled = false; }, 500 + candles.length * 230 + 500);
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
    // cuerpo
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
    // superficie
    const tg = c.createRadialGradient(cx, topY, 10, cx, topY, rx);
    tg.addColorStop(0, '#fffaf0'); tg.addColorStop(1, frost);
    c.fillStyle = tg;
    c.beginPath(); c.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2); c.fill();
    // borde de crema delantero
    c.strokeStyle = '#fff1e0'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.ellipse(cx, topY, rx - 3, ry - 2, 0, 0.04 * Math.PI, 0.96 * Math.PI); c.stroke();
    // gotas de crema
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
    // plato
    const pg = c.createRadialGradient(cx, 480, 40, cx, 480, 345);
    pg.addColorStop(0, '#f8f3ff'); pg.addColorStop(1, '#a99ac9');
    c.fillStyle = pg; c.beginPath(); c.ellipse(cx, 482, 345, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(40,20,70,.25)'; c.beginPath(); c.ellipse(cx, 478, 285, 40, 0, 0, Math.PI * 2); c.fill();

    tier(c, cx, 370, 480, 95, '#4d1731', '#8c3257', '#e9cdb8');
    // frambuesas
    for (let i = 0; i < 11; i++) {
      const th = Math.PI * (0.05 + 0.9 * i / 10);
      const x = cx + 207 * Math.cos(th), y = 370 + 35 * Math.sin(th) + 1;
      c.fillStyle = '#b3134f'; c.beginPath(); c.arc(x, y, 7, 0, 6.2832); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(x - 2.2, y - 2.4, 2, 0, 6.2832); c.fill();
      if (i % 2 === 0) { c.fillStyle = '#3f9a5a'; c.beginPath(); c.ellipse(x + 8, y - 5, 6, 2.6, -0.6, 0, 6.2832); c.fill(); }
    }
    tier(c, cx, 282, 340, 88, '#a8456a', '#f08fae', '#f6d9d0');
    // perlas en el borde superior
    for (let i = 0; i < 24; i++) {
      const th = Math.PI * (0.03 + 0.94 * i / 23);
      const x = cx + 152 * Math.cos(th), y = 282 + 25 * Math.sin(th);
      const pgr = c.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.5);
      pgr.addColorStop(0, '#ffffff'); pgr.addColorStop(1, '#e8d9ea');
      c.fillStyle = pgr; c.beginPath(); c.arc(x, y, 4.2, 0, 6.2832); c.fill();
    }
    // texto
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
      { s: 1,    stops: [[0, 'rgba(255,190,80,.95)'],  [0.55, 'rgba(255,110,20,.85)'], [1, 'rgba(220,60,10,0)']] },
      { s: 0.68, stops: [[0, 'rgba(255,245,170,1)'],   [0.6, 'rgba(255,205,70,.95)'],  [1, 'rgba(255,150,30,0)']] },
      { s: 0.38, stops: [[0, 'rgba(255,255,255,1)'],   [1, 'rgba(255,250,200,0)']] }
    ];
    layers.forEach((L) => {
      const tx = bx + (tipx - bx) * L.s, ty = by - (by - tipy) * L.s, mx = bx + (midx - bx) * L.s;
      const g = c.createLinearGradient(bx, by, tx, ty);
      L.stops.forEach((s) => g.addColorStop(s[0], s[1]));
      c.fillStyle = g;
      flamePath(c, bx, by, Wd * L.s, H * L.s, tx, ty, mx);
      c.fill();
    });
    // base azulada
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

  function cakeStep(t, dt) {
    const f = dt / 16.67;
    mouse.vx *= Math.pow(0.9, f); mouse.vy *= Math.pow(0.9, f);
    candles.forEach((k) => updateFlame(k, t, dt));

    const c = cc;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(cDpr * cScale, 0, 0, cDpr * cScale, cDpr * offX, cDpr * offY);
    drawCakeBody(c);
    candles.forEach((k) => drawCandle(c, k));

    // oscuridad según velas encendidas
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

    // humo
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

    // ¿todas apagadas?
    if (blowing && !finished && t > lastOut + 1700 && candles.every((k) => !k.lit)) {
      finished = true;
      $('#cake-scene').classList.add('fade');
      setTimeout(() => { if (cakeOn) goto('fin3'); }, 950);
    }
  }

  /* ============================================================
     BUCLE PRINCIPAL
     ============================================================ */
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(50, t - last); last = t;
    fxStep(t, dt);
    if (cakeOn) cakeStep(t, dt);
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', () => { resizeFx(); if (cakeOn) resizeCake(); });

  /* ============================================================
     ARRANQUE
     ============================================================ */
  resizeFx(); initSparks();
  setBg('titulo', ['#160a35', '#6a1750']);
  requestAnimationFrame(frame);

  // Atajo para probar escenas:  ?ir=c3   ?ir=fin2   ?ir=cake
  const jump = qs.get('ir');
  if (jump && STORY[jump]) {
    state = freshState();
    state.bg = 'salon-tarta'; state.bgc = ['#2a1020', '#7a2d4a'];
    state.night = 5; state.clues = ['Llave de cristal', 'Caja de música', 'Máscara de plata', 'Fragmento de espejo', 'La última llave'];
    renderState();
    goto(jump);
  }
})();
