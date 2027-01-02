/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';
(function () {
  const VERSION = '1.0.0';
  const W = G.W, H = G.H, T = G.T, spr = G.spr, tiles = G.tiles;
  const cv = document.getElementById('game'), sx = cv.getContext('2d'), stageEl = document.getElementById('stage');

  const bx = sx;
  const up = G.mk(1, 1), upCtx = up.getContext('2d');
  const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  const HERO = [
    { name: 'Fei', speed: 72, desc: 'Wide staff sweeps. Hold to charge a big Spin Slash.' },
    { name: 'Yu', speed: 84, desc: 'Light on her feet. Fast charge and spin.' }
  ];
  const SAVE_KEY = 'kenny_games_adventure_slot', SLOTS = 10;

  const TOUCH = new URLSearchParams(location.search).get('touch') === '1' || (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0);
  const PAD_H = 230;


  let S = 3; const texts = [];
  function resize() {


    const portrait = TOUCH && innerHeight - PAD_H > innerWidth * H / W * 0.8;
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.min(innerWidth / W, (innerHeight - (portrait ? PAD_H : 0)) / H);
    const cw = Math.floor(W * k), ch = Math.floor(H * k);
    document.body.style.alignItems = portrait ? 'flex-start' : '';
    stageEl.style.marginTop = portrait ? Math.max(0, Math.floor((innerHeight - PAD_H - ch) / 2)) + 'px' : '';
    stageEl.style.width = cw + 'px'; stageEl.style.height = ch + 'px'; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); S = cv.width / W;
    const n = Math.max(1, Math.ceil(cv.width / G.BW)); up.width = G.BW * n; up.height = G.BH * n;
  }

  let vig = null;
  function present(img) {
    upCtx.imageSmoothingEnabled = false; upCtx.drawImage(img, 0, 0, up.width, up.height);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high';
    sx.drawImage(up, 0, 0, cv.width, cv.height);
    if (!vig || vig.w !== cv.width) {
      const g = sx.createRadialGradient(cv.width / 2, cv.height * 0.46, cv.height * 0.35, cv.width / 2, cv.height / 2, cv.width * 0.62);
      g.addColorStop(0, 'rgba(10,8,24,0)'); g.addColorStop(1, 'rgba(10,8,24,0.5)'); vig = { w: cv.width, g };
    }
    sx.fillStyle = vig.g; sx.fillRect(0, 0, cv.width, cv.height);
    sx.setTransform(S, 0, 0, S, 0, 0); sx.imageSmoothingEnabled = false;
  }
  addEventListener('resize', resize); resize();
  const FONT = G.FONT, EN = G.lang === 'en';

  let ui = null;
  const ease = k => 1 - (1 - k) ** 3, since = (o, len) => { if (o.t0 == null || o.t0 > st.t) o.t0 = st.t; return Math.min(1, (st.t - o.t0) / len + 0.12); };
  function popUI(k, cx, cy, dy, fn) {
    if (k >= 1 || ui) return fn();
    const z = dy ? 1 : 0.94 + 0.06 * ease(k); ui = { z, cx, cy, dy: dy * (1 - ease(k)), a: Math.min(1, k * 1.6) };
    bx.save(); bx.translate(cx, cy + ui.dy); bx.scale(z, z); bx.translate(-cx, -cy); bx.globalAlpha = ui.a;
    try { fn(); } finally { bx.restore(); ui = null; }
  }
  const uiX = x => ui ? ui.cx + (x - ui.cx) * ui.z : x, uiY = y => ui ? ui.cy + (y - ui.cy) * ui.z + ui.dy : y;

  function glide(o, key, to) { const a = key + '_at', dt = Math.min(0.1, Math.max(0, st.t - (o[a] == null ? st.t : o[a]))); o[a] = st.t; if (o[key] == null) o[key] = to; o[key] += (to - o[key]) * (1 - Math.exp(-dt * 26)); return o[key]; }

  const HALF = { '：': ': ', '／': '/', '（': ' (', '）': ')', '！': '!', '？': '?', '，': ', ', '。': '. ', '、': ', ', '「': '"', '」': '"' }, half = s => typeof s === 'string' && /[：／（）！？，。、　「」]/.test(s) ? s.replace(/」「/g, '", "').replace(/[：／（）！？，。、「」]/g, c => HALF[c]).replace(/(?!^)　/g, '  ').replace(/^ \(/, '(') : s;

  function fitTexts() {
    const B = [], L = [], cut = (t, k) => { k = Math.max(0.55, k); if (k >= 1) return; t.y += t.size * (1 - k) * 0.5; t.size *= k; t.w *= k; };
    for (const t of texts) {
      if (t.cover) { B.push(t.cover); continue; } let b = [-2, -2, 324, 204]; for (const c of B) if (t.x >= c[0] && t.x <= c[0] + c[2] && t.y >= c[1] && t.y + t.size * 0.5 <= c[1] + c[3]) b = c;
      const l = b[0] + 5, r = b[0] + b[2] - 5, m = Math.min(t.mw || 999, t.align === 'left' ? r - t.x : t.align === 'right' ? t.x - l : 2 * Math.min(t.x - l, r - t.x)); t.w = G.tw(String(t.s)) * t.size; t.b = b;
      if (m > 12 && t.w > m) cut(t, m / t.w); L.push(t);
    }
    for (const t of L) if (t.align === 'right') for (const u of L) if (u.align === 'left' && u.b === t.b && u.x < t.x && Math.abs(u.y - t.y) < 4 && u.x + u.w + 3 > t.x - t.w) { const k = (t.x - u.x - 3) / (u.w + t.w); cut(u, k); cut(t, k); }
  }
  function text(s, x, y, o) { const t = Object.assign({ s: EN ? half(keyfy(s)) : keyfy(s), x, y, size: 10, color: '#fff', align: 'left', outline: true }, o); if (ui) { t.x = uiX(x); t.y = uiY(y); t.size *= ui.z; t.a = ui.a; } texts.push(t); }
  function flushText() {
    if (EN) fitTexts();
    for (let i = 0; i < texts.length; i++) {
      const t = texts[i]; if (t.cover) continue;

      let clip = false;
      for (let j = i + 1; j < texts.length; j++) { const c = texts[j].cover; if (!c) continue; if (!clip) { sx.save(); clip = true; } sx.beginPath(); sx.rect(0, 0, sx.canvas.width, sx.canvas.height); sx.rect(c[0] * S, c[1] * S, c[2] * S, c[3] * S); sx.clip('evenodd'); }
      sx.globalAlpha = t.a == null ? 1 : t.a; sx.font = `bold ${t.size * S}px ${FONT}`; sx.textBaseline = 'top'; sx.textAlign = t.align;
      if (t.outline) { sx.lineJoin = 'round'; sx.lineWidth = Math.max(2, S * 0.9); sx.strokeStyle = '#1a1020'; sx.strokeText(t.s, t.x * S, t.y * S); }
      sx.fillStyle = t.color; sx.fillText(t.s, t.x * S, t.y * S);
      if (clip) sx.restore();
    }
    sx.globalAlpha = 1; texts.length = 0;
  }


  function pxImg(im, x, y) { bx.imageSmoothingEnabled = false; bx.drawImage(im, x, y, G.iw(im) / G.K, G.ih(im) / G.K); }
  function icon(name, x, y, k) { pxImg(k == null ? spr[name] : spr[name][k], x, y); }
  function heart(mode, x, y) { pxImg(spr.heart[mode], x, y); }

  const silCache = {};
  function fishImg(id, k, f) { return G.fishFrame(id, k || 2, f || 0).im; }
  G.fishImg = fishImg;
  function fishIcon(id, x, y, s, known) {
    const F0 = G.fishFrame(id, s < 20 ? 1 : 3, s < 20 || known === false ? 0 : Math.floor(st.t * 7 + x * 0.05)); let im = F0.im;
    if (known === false) {
      if (!silCache[id]) { const c = G.mk(im.width, im.height), cx = c.getContext('2d'); cx.drawImage(im, 0, 0, im.width, im.height); cx.globalCompositeOperation = 'source-in'; cx.fillStyle = '#0c0a1e'; cx.fillRect(0, 0, c.width, c.height); c.hd = im.hd; silCache[id] = c; }
      im = silCache[id];
    }
    const sc = s < 20 ? 1 / G.K : 2, w = G.iw(im) * sc, h = G.ih(im) * sc; bx.imageSmoothingEnabled = false; bx.drawImage(im, x + s / 2 - F0.at[0] * sc, y + s / 2 - F0.at[1] * sc, w, h);
  }

  function toScreen(px, py, h) { return { x: px - st.cam.x, y: py - st.cam.y - h }; }
  function rr(x, y, w, h, r) { bx.beginPath(); bx.moveTo(x + r, y); bx.arcTo(x + w, y, x + w, y + h, r); bx.arcTo(x + w, y + h, x, y + h, r); bx.arcTo(x, y + h, x, y, r); bx.arcTo(x, y, x + w, y, r); bx.closePath(); }
  function box(x, y, w, h) {
    const z = ui ? ui.z : 1; texts.push({ cover: [uiX(x - 1), uiY(y - 1), (w + 2) * z, (h + 2) * z] });

    bx.fillStyle = 'rgba(6,4,18,0.35)'; rr(x + 0.6, y + 1.8, w, h, 3); bx.fill();
    let g = bx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(42,48,98,0.95)'); g.addColorStop(1, 'rgba(19,18,46,0.95)'); rr(x, y, w, h, 3); bx.fillStyle = g; bx.fill();
    g = bx.createLinearGradient(0, y, 0, y + Math.min(h, 18)); g.addColorStop(0, 'rgba(150,170,255,0.16)'); g.addColorStop(1, 'rgba(150,170,255,0)'); bx.fillStyle = g; rr(x, y, w, Math.min(h, 18), 3); bx.fill();
    g = bx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fbe08a'); g.addColorStop(0.4, '#e8c45a'); g.addColorStop(1, '#b0803a'); rr(x, y, w, h, 3); bx.lineWidth = 1; bx.strokeStyle = g; bx.stroke();
    rr(x + 2, y + 2, w - 4, h - 4, 2); bx.lineWidth = 0.5; bx.strokeStyle = 'rgba(232,196,90,0.35)'; bx.stroke();
  }

  function pickBar(x, y, w, h) { const g = bx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(255,210,58,0.3)'); g.addColorStop(1, 'rgba(255,210,58,0.05)'); bx.fillStyle = g; rr(x, y, w, h, 1.5); bx.fill(); }
  function midImg(im, x, y, k) { k = (k || 1) / G.K; const w = G.iw(im) * k, h = G.ih(im) * k; bx.imageSmoothingEnabled = false; bx.drawImage(im, x - w / 2, y - h / 2, w, h); }


  const down = {}, pressed = {};

  const ACTS = [['up', 'Up'], ['down', 'Down'], ['left', 'Left'], ['right', 'Right'], ['act', 'Attack / OK'], ['magic', 'Use item'], ['dash', 'Wheel dash'],
    ['red', 'Drink red'], ['green', 'Drink blue'], ['fish', 'Fish'], ['esc', 'Pause menu'], ['bgm', 'Music on/off']];
  const DEF_KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', act: 'KeyZ', magic: 'KeyX', dash: 'KeyC', red: 'KeyV', green: 'KeyB', fish: 'KeyF', esc: 'Escape', bgm: 'KeyM' };
  const KV2 = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', esc: 'KeyA' };
  const FIXED = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'esc', Enter: 'esc', NumpadEnter: 'esc', Digit1: 'esc', Numpad1: 'esc' };
  const EXTRA = { Space: 'act', KeyJ: 'act', KeyK: 'magic', KeyL: 'fish' };
  const CFG = { bgm: 5, sfx: 5, va: 3, shake: true, autosave: true, fps: 60, kv: 3, keys: Object.assign({}, DEF_KEYS) };
  try {
    const o = JSON.parse(localStorage.getItem('yunlai_cfg') || 'null');
    if (o) { for (const k of ['bgm', 'sfx', 'lastBgm']) if (typeof o[k] === 'number') CFG[k] = o.va === 3 || !(o[k] > 0) ? Math.max(0, Math.min(10, Math.round(o[k]))) : 5;  for (const k of ['shake', 'autosave']) if (typeof o[k] === 'boolean') CFG[k] = o[k]; if (o.fps === 0) CFG.fps = 0; if (o.keys) { for (const [a] of ACTS) if (a in o.keys) CFG.keys[a] = o.keys[a] || null; if (o.kv === 2) for (const a of ['esc', 'up', 'down', 'left', 'right']) if (CFG.keys[a] === KV2[a] && !ACTS.some(([b]) => b !== a && CFG.keys[b] === DEF_KEYS[a])) CFG.keys[a] = DEF_KEYS[a];
      for (const [a] of ACTS) if (FIXED[CFG.keys[a]] && FIXED[CFG.keys[a]] !== a) CFG.keys[a] = ACTS.some(([b]) => CFG.keys[b] === DEF_KEYS[a]) ? null : DEF_KEYS[a]; } }
    else if (localStorage.getItem('yunlai_bgm') === '0') CFG.bgm = 0;
  } catch (e) {  }
  let KEY = {};
  function buildKeys() { KEY = Object.assign({}, EXTRA); for (const [a] of ACTS) if (CFG.keys[a]) KEY[CFG.keys[a]] = a; Object.assign(KEY, FIXED); }
  buildKeys();
  function saveCfg() { try { localStorage.setItem('yunlai_cfg', JSON.stringify(CFG)); } catch (e) {  } }
  const KNAME = { Space: 'Space', Escape: 'Esc', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl',
    AltLeft: 'L Alt', AltRight: 'R Alt', Tab: 'Tab', Backspace: 'Backspace', CapsLock: 'Caps', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`' };
  const keyName = c => !c ? '(none)' : KNAME[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
  const kn = a => keyName(CFG.keys[a] || Object.keys(FIXED).find(c => FIXED[c] === a));
  let padUse = false;
  const PADN = { act: 'A', magic: 'B', dash: 'X', fish: 'Y', red: 'LB', green: 'RB', esc: 'Start' }, hint = a => padUse && PADN[a] ? a === 'esc' && menuOpen() ? 'B' : PADN[a] : kn(a);
  const keyfy = s => typeof s === 'string' && s.indexOf('{') >= 0 ? (padUse && EN ? s.replace(/^Arrows\b/, 'D-pad') : s).replace(/\{(\w+)\}/g, (m, a) => a in DEF_KEYS ? hint(a) : m) : s;
  function bindKey(a, code) {
    const old = CFG.keys[a], b = ACTS.map(x => x[0]).find(x => x !== a && CFG.keys[x] === code);
    CFG.keys[a] = code; if (b) CFG.keys[b] = old && !FIXED[old] ? old : null;
    for (const k in down) down[k] = false; buildKeys(); saveCfg(); return b;
  }
  let keyWait = null;
  addEventListener('keydown', e => { if (keyWait) { e.preventDefault(); e.stopImmediatePropagation(); const f = keyWait; keyWait = null; f(e.code); } }, true);

  const isEnter = c => c === 'Enter' || c === 'NumpadEnter';
  const keyAct = c => KEY[c] === 'esc' && isEnter(c) && (st.mode !== 'play' || st.dialog) && !st.pause && !st.cfgUI && !st.slots ? 'act' : KEY[c];
  addEventListener('keydown', e => {
    const k = keyAct(e.code); if (!k) return; e.preventDefault(); unlockAudio(); if (!down[k] && !(e.repeat && isEnter(e.code))) pressed[k] = true; down[k] = true;
  });
  addEventListener('keyup', e => {
    const k = KEY[e.code]; if (k) down[k] = false; if (isEnter(e.code)) down.act = false;
  });

  let away = false;
  addEventListener('blur', () => { for (const k in down) down[k] = false; away = true; });
  addEventListener('focus', () => { away = false; }); addEventListener('pointerdown', () => { away = false; }, true); addEventListener('keydown', () => { away = false; padUse = false; }, true);




  function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {  } }
  function setKey(k, on) { if (on && !down[k]) pressed[k] = true; down[k] = on; }
  if (TOUCH) {
    const css = document.createElement('style');
    css.textContent = `
      body{touch-action:none;-webkit-user-select:none;user-select:none}
      #pad{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:${'"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif'}}
      #pad .b{position:absolute;pointer-events:auto;border-radius:50%;background:rgba(255,255,255,0.14);border:2px solid rgba(255,255,255,0.35);color:rgba(255,255,255,0.9);
        display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:bold;line-height:1.05;-webkit-tap-highlight-color:transparent}
      #pad .b.on{background:rgba(255,210,58,0.45);border-color:#ffe066}
      #pad .b small{font-size:11px;font-weight:normal;opacity:.85}
      #stick{position:absolute;pointer-events:auto;width:136px;height:136px;left:22px;bottom:26px;border-radius:50%;background:rgba(255,255,255,0.1);border:2px solid rgba(255,255,255,0.3)}
      #knob{position:absolute;width:56px;height:56px;left:40px;top:40px;border-radius:50%;background:rgba(255,255,255,0.35);border:2px solid rgba(255,255,255,0.6)}`;
    document.head.appendChild(css);
    const pad = document.createElement('div'); pad.id = 'pad';
    pad.innerHTML = '<div id="stick"><div id="knob"></div></div>' +
      '<div class="b" data-k="act" style="width:78px;height:78px;right:24px;bottom:44px;font-size:22px">Z<small>Attack</small></div>' +
      '<div class="b" data-k="magic" style="width:62px;height:62px;right:110px;bottom:22px;font-size:18px">X<small>Item</small></div>' +
      '<div class="b" data-k="dash" style="width:50px;height:50px;right:182px;bottom:92px;font-size:15px">C<small>Dash</small></div>' +
      '<div class="b" data-k="red" style="width:44px;height:44px;right:78px;bottom:136px;font-size:15px;color:#ff9a8a">Red</div>' +
      '<div class="b" data-k="green" style="width:44px;height:44px;right:134px;bottom:150px;font-size:15px;color:#8ac8ff">Blue</div>' +
      '<div class="b" data-k="fish" style="width:44px;height:44px;right:22px;bottom:140px;font-size:15px">Fish</div>' +
      '<div class="b" data-k="esc" style="width:46px;height:46px;right:12px;top:12px;font-size:18px;border-radius:12px">☰</div>';
    document.body.appendChild(pad);
    for (const b of pad.querySelectorAll('.b')) {
      const k = b.dataset.k, off = e => { e.preventDefault(); b.classList.remove('on'); setKey(k, false); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); unlockAudio(); grab(b, e); b.classList.add('on'); setKey(k, true); });
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    }
    function grab(el, e) { try { el.setPointerCapture(e.pointerId); } catch (err) {  } }

    const stick = pad.querySelector('#stick'), knob = pad.querySelector('#knob');
    const steer = e => {
      const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), m = 44;
      if (d > m) { dx = dx / d * m; dy = dy / d * m; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      const on = d > 14, ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
      setKey('right', on && ux > 0.38); setKey('left', on && ux < -0.38); setKey('down', on && uy > 0.38); setKey('up', on && uy < -0.38);
    };
    let sid = null;
    const release = e => { if (e.pointerId !== sid) return; sid = null; knob.style.transform = ''; for (const k of ['up', 'down', 'left', 'right']) setKey(k, false); };
    stick.addEventListener('pointerdown', e => { e.preventDefault(); unlockAudio(); sid = e.pointerId; grab(stick, e); steer(e); });
    stick.addEventListener('pointermove', e => { if (e.pointerId === sid) steer(e); });
    stick.addEventListener('pointerup', release); stick.addEventListener('pointercancel', release); stick.addEventListener('lostpointercapture', release);
    addEventListener('contextmenu', e => e.preventDefault());
  }



  const PADMAP = [[0, 'act'], [1, 'magic'], [2, 'dash'], [3, 'fish'], [4, 'red'], [5, 'green'], [9, 'esc'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
  const padOn = {};
  function pollPad() {
    const ps = navigator.getGamepads ? navigator.getGamepads() : [], now = {}; let gp = null;
    for (const g of ps) if (g && g.connected) { gp = g; break; }
    if (gp) {
      for (const [i, a] of PADMAP) if (gp.buttons[i] && gp.buttons[i].pressed) now[a] = true;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (ax < -0.45) now.left = true; if (ax > 0.45) now.right = true; if (ay < -0.45) now.up = true; if (ay > 0.45) now.down = true;
      if (now.magic && menuOpen()) { now.esc = true; delete now.magic; }
    }
    for (const a of new Set([...Object.keys(now), ...Object.keys(padOn)])) if (!!now[a] !== !!padOn[a]) { setKey(a, !!now[a]); if (now[a]) { unlockAudio(); padUse = true; } }
    for (const k in padOn) delete padOn[k]; Object.assign(padOn, now);
  }
  addEventListener('gamepadconnected', () => toast('Controller connected', 1.6));


  let ac = null;
  G.audio = () => ac;
  const volOf = v => Math.pow(v / 10, 1.5);

  const snd = (n, p, v, wait) => { if (G.sound) G.sound.play(n, v || 1, p, wait); };




  const RAINY = { hub: 1, reedbay: 1, forest: 1, river: 1, grave: 1, swamp: 1, gearcity: 1 };
  let rainSnd = null, sfxVol = null;

  function updateWeather(dt) {
    const w = st.wx || (st.wx = { on: false, k: 0, t: 180 + Math.random() * 120 });
    if (st.mode === 'play' && !st.pause) { w.t -= dt; if (w.t <= 0) { w.on = !w.on; w.t = w.on ? 40 + Math.random() * 50 : 240 + Math.random() * 240; } }
    w.k = Math.max(0, Math.min(1, w.k + (w.on ? dt : -dt) / 4));
    st.rain = st.mode === 'play' && RAINY[st.map] ? w.k : 0;

    const v = st.rain * 0.0095 * volOf(CFG.sfx);
    if (!rainSnd && v > 0 && ac) try {
      const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 900; lp.type = 'lowpass'; lp.frequency.value = 5200; g.gain.value = 0;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ac.destination); src.start(); rainSnd = g;
    } catch (e) { rainSnd = null; }
    if (rainSnd && Math.abs(rainSnd.gain.value - v) > 0.0005) rainSnd.gain.setTargetAtTime(v, ac.currentTime, 0.25);
  }
  const raining = () => (st.rain || 0) > 0.5;


  const st = { mode: 'title', menu: 0, heroSel: 0, p: null, map: null, grid: null, mw: 0, mh: 0, ents: [], cam: { x: 0, y: 0 }, dialog: null, fade: null, flags: {}, pause: null, slots: null, mini: null, t: 0, toast: null, help: false, fishing: null, book: false };
  G.st = st;


  for (const k in G.maps) {
    const d = G.maps[k], m = d.build(); d.base = m.g; d.w = m.w; d.h = m.h;
    const clear = (x, y) => { x = Math.floor(x); y = Math.floor(y); const c = m.g[y][x]; if ((tiles[c].solid || tiles[c].grass) && !tiles[c].water) m.g[y][x] = d.indoor ? m.g[y][x] : '.'; };
    for (const e of d.ents) if (e.type !== 'turret' && e.type !== 'prop' && e.type !== 'runlamp') clear(e.x, e.y);
  }
  for (const k in G.maps) for (const ex of G.maps[k].exits) { const d = G.maps[ex.to], c = d.base[ex.ty][ex.tx]; if (tiles[c].solid || tiles[c].grass) d.base[ex.ty][ex.tx] = '.'; }

  function newPlayer(hero) { return { hero, x: 0, y: 0, dir: 0, hp: 8, maxHp: 8, mp: 0, money: 100, gourds: [], atk: 0, inv: 0, kt: 0, kvx: 0, kvy: 0, walk: 0, spin: 0, chg: false, charge: 0, chargeK: 0, whirl: 0, whirlA: 0, item: null, items: [], basket: {} }; }




  const RW = G.ROOM.w, RH = G.ROOM.h, ENEMY = { ghost: 1, archer: 1, turret: 1, boss: 1, kappa: 1, crab: 1, jelly: 1, carp: 1, stormlet: 1, leech: 1, marionette: 1, tiangou: 1, mirrorboy: 1, kitbot: 1, gongman: 1, popmouse: 1, snowbadger: 1, paperdoll: 1, sandfox: 1, boltkid: 1, webspider: 1, cloudram: 1, hopper: 1, mole: 1, hopz: 1, bee: 1, twister: 1, salamander: 1, firebat: 1, wisp: 1, magma: 1, snowman: 1, icebat: 1, snowwolf: 1, icecrystal: 1, zombie: 1, lanternghost: 1, skeleton: 1, ghosthand: 1, sandworm: 1, scorpion: 1, vulture: 1, mirage: 1, tbird: 1, guard: 1, ballspark: 1, puppet: 1, xbow: 1, roller: 1, frog: 1, mud: 1, shroom: 1, tsoldier: 1, cloudbeast: 1, mistghost: 1 };
  const dun = () => !!(st.map && G.maps[st.map].dungeon);

  const MOB_DMG = [1, 2, 2, 3], MOB_HP = [0, 0, 1, 1], MOB_CD = [1, 1, 1 / 0.85, 1 / 0.75];
  const tier = () => (dun() && G.maps[st.map].tier) || 0, mobHurt = n => Math.max(n, (dun() && G.maps[st.map].mobDmg) || MOB_DMG[tier()]);


  function bossHurt(n) {
    const b = st.ents.find(e => e.boss && !e.dead), d = G.maps[st.map].bossDmg || 2; if (!b) return n;
    return !n && d === 2 ? 0 : d - (b.guard ? 1 : 0) + Math.max(0, n - 2);
  }
  const roomAt = (px, py) => ({ rx: Math.floor(px / (RW * T)), ry: Math.floor((py - 5) / (RH * T)) });
  const roomOfDef = d => ({ rx: Math.floor(d.x / RW), ry: Math.floor(d.y / RH) });
  const rkey = r => r.rx + ',' + r.ry;
  const clrFlag = r => 'clr_' + st.map + '_' + rkey(r);


  const floorOf = r => { const fl = G.maps[st.map].floors; return fl && r ? fl.findIndex(f => r.rx >= f.x && r.rx < f.x + f.w && r.ry >= f.y && r.ry < f.y + f.h) : -1; };
  const roomCam = r => ({ x: r.rx * RW * T, y: r.ry * RH * T - (H - RH * T) });
  const roomHasEnemies = r => G.maps[st.map].ents.some(d => ENEMY[d.type] && rkey(roomOfDef(d)) === rkey(r));
  const roomHasUnlit = r => { for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === 'U') return true; return false; };
  const SPIRIT = { ghost: 1, wisp: 1, lanternghost: 1, mirage: 1, mistghost: 1 };


  const QUESTY = { prop: 1, lampstand: 1, station: 1, gather: 1, icespring: 1, steam: 1, qpick: 1, plank: 1, camel: 1, pup: 1, pupf: 1, wolfcub: 1, wind: 1, runlamp: 1 }, QSOLID = { lampstand: 1, station: 1, gather: 1, icespring: 1, wolfcub: 1, pup: 1, camel: 1 };
  function spawn(d) {
    const e = Object.assign({}, d, { x: d.x * T + 8, y: d.y * T + 14, flash: 0, kt: 0, kvx: 0, kvy: 0, t: Math.random() * 3 });
    if (d.type === 'ghost') Object.assign(e, { hp: 2, enemy: true, ghost: true, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'mistghost') Object.assign(e, { hp: 2, enemy: true, ghost: true, state: 'hide', st: Math.random() * 1.5, mist: true, vis: 0.1, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'archer') Object.assign(e, { hp: 2, enemy: true, face: -1, cd: 1 });
    if (d.type === 'turret') Object.assign(e, { hp: 3, enemy: true, fixed: true, shots: 0, st: 0 });
    if (d.type === 'kappa') Object.assign(e, { hp: 3, enemy: true, wx: 0, wy: 0, wt: 0, cd: 1, wind: 0, dash: 0 });
    if (d.type === 'crab') Object.assign(e, { hp: 3, enemy: true, face: 1, pause: 0 });
    if (d.type === 'mirrorboy') Object.assign(e, { hp: 3, enemy: true, state: 'walk', st: 0, dir: 0, tc: 0.6, cd: 1.5 + Math.random(), wx: 0, wy: 0, wt: 0, rf: 0 });
    if (d.type === 'tiangou') Object.assign(e, { hp: 3, enemy: true, ghost: true, state: 'idle', st: 0, cd: 0, a: 0, spin: Math.random() < 0.5 ? -1 : 1, face: -1, shade: false, orb: null });
    if (d.type === 'marionette') Object.assign(e, { hp: 3, enemy: true, fixed: true, state: 'idle', st: 0, cd: 0, still: 0, mv: 0, lpx: null, lpy: null });
    if (d.type === 'leech') Object.assign(e, { hp: 2, enemy: true, poison: true, under: true, fixed: true, state: 'lurk', st: 0, cd: 1 + Math.random(), hx: e.x, hy: e.y, air: 0, lt: 0, face: -1 });
    if (d.type === 'stormlet') Object.assign(e, { hp: 2, enemy: true, ghost: true, state: 'drift', st: 0, charge: 0, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'carp') Object.assign(e, { hp: 3, enemy: true, under: true, fixed: true, state: 'swim', st: 0, cd: 1 + Math.random(), wx: 0, wy: 0, wt: 0, air: 0, face: -1, hx: e.x, hy: e.y, tx: e.x, ty: e.y });
    if (d.type === 'hopper') Object.assign(e, { hp: 2, enemy: true, fixed: true, cd: 0.6 + Math.random(), jump: 0, pat: 0 });
    if (d.type === 'mole') Object.assign(e, { hp: 2, enemy: true, under: true, state: 'hide', st: 0, hx: e.x, hy: e.y, cvx: 0, cvy: 0 });
    if (d.type === 'hopz') Object.assign(e, { hp: 4, enemy: true, hop: 0.5 + Math.random() * 0.5, air: 0, hvx: 0, hvy: 0 });
    if (d.type === 'bee') Object.assign(e, { hp: 1, enemy: true, ghost: true, hx: e.x, hy: e.y, ang: Math.random() * 6.283, cd: 1.5, dive: 0 });
    if (d.type === 'twister') Object.assign(e, { hp: 3, enemy: true, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'jelly') { const a = Math.random() * 6.283; Object.assign(e, { hp: 2, enemy: true, ghost: true, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30 }); }

    if (d.type === 'salamander') Object.assign(e, { hp: 3, enemy: true, ai: 'kappa', hot: true, wx: 0, wy: 0, wt: 0, cd: 1, wind: 0, dash: 0 });
    if (d.type === 'firebat') Object.assign(e, { hp: 1, enemy: true, ai: 'bee', hot: true, ghost: true, hx: e.x, hy: e.y, ang: Math.random() * 6.283, cd: 1.5, dive: 0 });
    if (d.type === 'wisp') Object.assign(e, { hp: 2, enemy: true, ai: 'ghost', hot: true, ghost: true, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'magma') Object.assign(e, { hp: 3, enemy: true, ai: 'hopper', hot: true, fixed: true, cd: 0.6 + Math.random(), jump: 0, pat: 0, shotKind: 'fire', rate: 2 });

    if (d.type === 'snowman') Object.assign(e, { hp: 3, enemy: true, ai: 'archer', cold: true, face: -1, cd: 1, shotKind: 'snowball' });
    if (d.type === 'icebat') Object.assign(e, { hp: 1, enemy: true, ai: 'bee', cold: true, ghost: true, hx: e.x, hy: e.y, ang: Math.random() * 6.283, cd: 1.5, dive: 0 });
    if (d.type === 'snowwolf') Object.assign(e, { hp: 3, enemy: true, ai: 'kappa', cold: true, wx: 0, wy: 0, wt: 0, cd: 1, wind: 0, dash: 0 });
    if (d.type === 'icecrystal') Object.assign(e, { hp: 3, enemy: true, ai: 'hopper', cold: true, fixed: true, cd: 0.6 + Math.random(), jump: 0, pat: 0, shotKind: 'iceShard', rate: 1.8 });

    if (d.type === 'zombie') Object.assign(e, { hp: 3, enemy: true, undead: true, state: 'walk', st: 0, cd: 1, wind: 0, dash: 0 });
    if (d.type === 'lanternghost') Object.assign(e, { hp: 2, enemy: true, ai: 'ghost', ghost: true, wx: 0, wy: 0, wt: 0, cd: 1.5 + Math.random() });
    if (d.type === 'skeleton') Object.assign(e, { hp: 2, enemy: true, ai: 'archer', undead: true, face: -1, cd: 1 });
    if (d.type === 'ghosthand') Object.assign(e, { hp: 2, enemy: true, ai: 'mole', undead: true, under: true, state: 'hide', st: 0, hx: e.x, hy: e.y, cvx: 0, cvy: 0 });

    if (d.type === 'sandworm') Object.assign(e, { hp: 3, enemy: true, under: true, state: 'roam', st: 0, cd: 0.5, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'scorpion') Object.assign(e, { hp: 3, enemy: true, state: 'walk', st: 0, face: -1, turn: 0, cd: 1, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'vulture') Object.assign(e, { hp: 2, enemy: true, ai: 'bee', ghost: true, hx: e.x, hy: e.y, ang: Math.random() * 6.283, cd: 1.5, dive: 0 });
    if (d.type === 'mirage') Object.assign(e, { hp: 3, enemy: true, ghost: true, state: 'idle', ang: 0, cd: 1.5, wx: 0, wy: 0, wt: 0 });

    if (d.type === 'tbird') Object.assign(e, { hp: 2, enemy: true, ai: 'bee', ghost: true, hx: e.x, hy: e.y, ang: Math.random() * 6.283, cd: 1.5, dive: 0 });
    if (d.type === 'guard') Object.assign(e, { hp: 3, enemy: true, state: 'statue', st: 0, cd: 1, cracked: false });
    if (d.type === 'ballspark') { const a = Math.random() * 6.283; Object.assign(e, { hp: 2, enemy: true, ghost: true, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, cd: 1.5 + Math.random(), pause: 0, pat: 0 }); }

    if (d.type === 'frog') Object.assign(e, { hp: 2, enemy: true, poison: true, state: 'sit', st: 0, cd: 1 + Math.random(), hop: 0.6 + Math.random() * 0.6, air: 0 });
    if (d.type === 'mud') Object.assign(e, { hp: 3, enemy: true, poison: true, under: true, state: 'hide', st: 0 });
    if (d.type === 'shroom') Object.assign(e, { hp: 2, enemy: true, poison: true, fixed: true, cd: 1.2 + Math.random(), swell: 0 });

    G.foes.make(d, e);
    if (d.type === 'trap') Object.assign(e, { trap: true, per: d.per || 2.4, off: d.off || 0, man: !!d.man, fire: 0 });

    if (d.type === 'tsoldier') Object.assign(e, { hp: 3, enemy: true, state: 'walk', st: 0, face: -1, turn: 0, cd: 1, wx: 0, wy: 0, wt: 0 });
    if (d.type === 'cloudbeast') Object.assign(e, { hp: 2, enemy: true, ghost: true, state: 'float', st: Math.random(), wx: 0, wy: 0, wt: 0 });
    if (d.type === 'sentry' || d.type === 'cloudpad' || d.type === 'altar' || d.type === 'board' || d.type === 'spring' || QSOLID[d.type]) e.solid = true;
    if (d.type === 'boss') { const B = BOSS[d.kind || 'bamboo']; const H = d.hp || (dun() && G.maps[st.map].bossHp) || B.hp; Object.assign(e, { guard: d.guard, kind: d.kind || 'bamboo', hp: H, max: H, enemy: true, boss: true, fixed: true, state: 'rise', st: 0, riseT: 2.2, vis: 0, under: true, phase: 1, shake: 0 }, B.init ? B.init(d) : {}); if (d.guard ? st.flags[d.guard] : st.flags['boss_' + st.map]) e.dead = true; }
    if (QUESTY[d.type] && (d.type === 'gather' || d.type === 'qpick' || d.type === 'plank' || d.lost) && st.flags[d.id]) e.dead = true;
    if (e.enemy && !e.boss && dun() && !G.foes.lean[e.type]) e.hp += G.maps[st.map].mobHp || MOB_HP[tier()];
    if (d.type === 'block') { e.solid = true; e.ox = e.x; e.oy = e.y; e.bid = 'bp_' + st.map + '_' + d.x + '_' + d.y; const sv = st.flags[e.bid]; if (sv) { e.x = sv[0] * T + 8; e.y = sv[1] * T + 14; } }
    if (d.type === 'bargate') { e.solid = true; e.gid = 'og_' + st.map + '_' + d.x + '_' + d.y; if (st.flags[e.gid]) e.dead = true; }
    if (d.type === 'plate') Object.assign(e, { tx: d.x, ty: d.y, heavy: !!d.heavy, down: false });
    if (d.type === 'npc' || d.type === 'sign' || d.type === 'chest' || d.type === 'pot') e.solid = true;
    if (d.type === 'pot') e.pot = true;
    if (d.type === 'chest') { e.open = !!st.flags[d.id]; if (d.clear && !e.open && !st.flags[clrFlag(roomOfDef(d))]) e.hidden = true; }
    if (d.type === 'chest' && d.lamp && !e.open && roomHasUnlit(roomOfDef(d))) e.hidden = true;
    if (d.type === 'chest' && d.charge && !e.open && roomHasUncharged(roomOfDef(d))) e.hidden = true;
    if (d.type === 'chest' && d.pure && !e.open && roomHasPoison(roomOfDef(d))) e.hidden = true;
    if (d.type === 'chest' && d.mech != null && !e.open && !st.flags['mk_' + st.map + d.mech]) e.hidden = true;
    if (d.type === 'chest' && d.plates != null && !e.open && !st.flags['pl_' + st.map + d.plates]) e.hidden = true;
    if (d.type === 'pick') { e.life = 9999; if (st.flags['pk_' + st.map + d.x + '_' + d.y]) e.dead = true; e.pid = 'pk_' + st.map + d.x + '_' + d.y; }
    if (e.enemy && G.maps[st.map].dungeon) {
      const r = roomOfDef(d); e.room = rkey(r);
      e.bounds = [(r.rx * RW + 1) * T + 6, (r.ry * RH + 2) * T + 10, (r.rx * RW + RW - 1) * T - 6, (r.ry * RH + RH - 1) * T - 2];
    }
    return e;
  }

  function loadMap(name, tx, ty, dir) {
    leftBoss(); if (st.ward !== name) st.ward = null;
    const d = G.maps[name]; if (d.ver && (st.flags['ver_' + name] || 1) < d.ver) migrateDun(name, d); if (d.fix) d.fix(st.flags);
    st.map = name; st.bossGate = null; G.beasts.plan(name); st.regrow = []; st.cool = {}; st.grid = d.base.map(r => r.slice()); st.mw = d.w; st.mh = d.h; st.mini = null; st.fishing = null; st.slide = null; st.room = null; st.banner = null; st.flare = 0; st.eclipse = 0;
    if (name === 'hub' && st.flags.gateOpen) for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'X') st.grid[y][x] = '_';
    (d.hidden || []).forEach((h, i) => { if (st.flags['hid_' + name + i]) st.grid[h.y][h.x] = h.to; });
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if ('nN'.includes(st.grid[y][x]) && st.flags['dr_' + name + '_' + x + '_' + y]) st.grid[y][x] = 'k';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'v' && st.flags['cr_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'k' : '_';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if ('zI('.includes(st.grid[y][x]) && st.flags['bz_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'k' : '_';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'Q' && st.flags['qz_' + name + '_' + x + '_' + y]) st.grid[y][x] = underQ(d, x, y);
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'M' && st.flags['mz_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'k' : '_';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'U' && st.flags['lt_' + name + '_' + x + '_' + y]) st.grid[y][x] = 'V';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === '8' && st.flags['sw_' + name + '_' + x + '_' + y]) st.grid[y][x] = '9';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'q' && st.flags['clr_' + name + '_' + Math.floor(x / RW) + ',' + Math.floor(y / RH)]) st.grid[y][x] = 'h';
    (d.lamps || []).forEach((g, i) => { if (st.flags['lg_' + name + i]) for (const [x, y, c] of g.set) st.grid[y][x] = c; });
    for (const s of d.switches || []) if (st.flags['sw_' + name + '_' + s.x + '_' + s.y]) { st.grid[s.y][s.x] = 'J'; if (swReady(name, s)) for (const [x, y, c] of s.set) st.grid[y][x] = c; }
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === '%' && st.flags['gb_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'k' : '_';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'A' && st.flags['sd_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'd' : '_';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'O' && st.flags['oz_' + name + '_' + x + '_' + y]) st.grid[y][x] = 'y';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'e' && st.flags['ch_' + name + '_' + x + '_' + y]) st.grid[y][x] = 'g';
    (d.posts || []).forEach((g, i) => { if (st.flags['pg_' + name + i]) for (const [x, y, c] of g.set) st.grid[y][x] = c; });
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === '*' && st.flags['sw_' + name + '_' + x + '_' + y]) st.grid[y][x] = '-';
    (d.gears || []).forEach((g, i) => { if (st.flags['gr_' + name + i]) setGear(g, true); });
    (d.lifts || []).forEach((l, i) => { if (st.flags['lf_' + name + i]) { st.grid[l[1]][l[0]] = ']'; st.grid[l[3]][l[2]] = ']'; } });
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'p' && st.flags['pz_' + name + '_' + x + '_' + y]) st.grid[y][x] = 't';
    (d.plates || []).forEach((g, i) => { if (st.flags['pl_' + name + i]) for (const [x, y, c] of g.set || []) st.grid[y][x] = c; }); st.plOpen = {};
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (st.grid[y][x] === 'a' && st.flags['az_' + name + '_' + x + '_' + y]) st.grid[y][x] = d.indoor ? 'k' : '_';
    for (const s of d.switches || []) if (s.toggle) st.grid[s.y][s.x] = st.flags['rev_' + name] ? 'J' : 'j';
    updateMechs(true); if (st.flags['rev_' + name]) swapBelts();
    st.copyOf = null; syncDoors(); buildQuick(); st.sentryT = 0; st.stairLock = null; st.stormT = 1.5; st.flash = 0; st.galeT = 0; st.galeHint2 = false; st.fogClear = 0;
    st.match = null; G.quests.stop(); G.games.stop(); st.ents = d.ents.filter(e => !(d.dungeon && ENEMY[e.type]) && (!e.when || e.when(st.flags))).map(e => { const o = spawn(e); if (e.when) o.def = e; return o; }).filter(e => !e.dead);
    const bd = d.ents.find(e => e.type === 'boss'); if (bd && name !== 'cloudpalace' && st.flags['boss_' + name] && !st.flags['pk_peach_' + name]) { const at = st.flags['peachAt_' + name] || [bd.x * T + 8, bd.y * T + 14]; st.ents.push(peachPick(at[0], at[1])); }
    const p = st.p; p.x = tx * T + 8; p.y = ty * T + 14; if (dir != null) p.dir = dir; p.atk = 0; p.kt = 0; stopCharge(p); p.whirl = 0; p.pole = null; p.leap = null; p.air = 0; p.ivx = 0; p.ivy = 0; p.cloak = 0; p.safe = [p.x, p.y]; p.blow = 0; p.sinkT = 0; p.dash = p.glide = null; p.psnT = 0; p.psnTick = 0; p.hole = null; p.climb = null; p.dropY = 0;
    if (d.dungeon) { st.room = roomAt(p.x, p.y); enterRoom(); } else keepAway();
    G.quests.addPup(); warmTown(st.ents);
    if (!st.arrive || st.arrive.map !== name) st.arrive = { map: name, tx, ty, dir };
    st.flags['vis_' + name] = true; camTarget(true); st.toast = { s: d.name, t: 2.2 };
  }

  function syncEnts() {
    for (const d of G.maps[st.map].ents) { if (!d.when || d.still) continue; const on = !!d.when(st.flags), o = st.ents.find(e => e.def === d);
      if (on && !o) { const e = spawn(d); e.def = d; if (!e.dead) st.ents.push(e); } else if (!on && o) st.ents = st.ents.filter(e => e !== o); }
    G.quests.addPup(); warmTown(st.ents); unstick();
  }

  function unstick() {
    const p = st.p; if (canStand(p, p.x, p.y)) return;
    for (let r = 2; r <= 32; r += 2) for (let a = 0; a < 16; a++) { const u = Math.cos(a * Math.PI / 8) * r, v = Math.sin(a * Math.PI / 8) * r; if (canStand({}, p.x + u, p.y + v) && !lavaOrSolid(p.x + u, p.y + v - 10) && !solidPx(p.x + u / 2, p.y - 3 + v / 2)) { p.x += u; p.y += v; return; } }
    for (let r = 4; r <= 48; r += 4) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * Math.PI / 8) * r, y = p.y + Math.sin(a * Math.PI / 8) * r; if (canStand(p, x, y)) { p.x = x; p.y = y; return; } }
    for (const d of Object.values(G.maps)) for (const q of d.exits || []) if (q.to === st.map) { p.x = q.tx * T + 8; p.y = q.ty * T + 14; if (canStand(p, p.x, p.y)) return; }
  }

  const warmed = {}, seen = [];
  function warmTown(L) {
    const all = [...new Set(L.filter(e => e.type === 'npc').map(e => e.spr))].filter(q => G.npcTowns.includes(q));
    if (all.length) { const i = seen.findIndex(s => s.map === st.map); if (i >= 0) seen.splice(i, 1); seen.push({ map: st.map, k: all }); while (seen.length > 4) { const o = seen.shift(); for (const q of o.k) if (!seen.some(s => s.k.includes(q))) { G.npcDrop(q); delete warmed[q]; } } }
    const k = all.filter(q => !warmed[q]); if (!k.length) return; k.forEach(q => { warmed[q] = 1; });
    G.warmFaces(k); const J = G.npcWarm(k), idle = window.requestIdleCallback || (f => setTimeout(f, 30)); const go = () => { const j = J.shift(); if (!j) return; j(); idle(go); }; idle(go);
  }

  function keepAway() {
    const p = st.p, dg = dun(), rp = dg && st.room;
    for (const e of st.ents) {
      if (!e.enemy || e.boss || e.minion || e.fake || e.keep || Math.hypot(e.x - p.x, e.y - p.y) >= 4 * T) continue;
      const tx0 = Math.floor(e.x / T), ty0 = Math.floor(e.y / T), c0 = tileAt(tx0, ty0), chk = !e.ghost && canStand(e, e.x, e.y);
      let best = null, bd = 1e9;
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        const tx = tx0 + dx, ty = ty0 + dy, x = tx * T + 8, y = ty * T + 14;
        if (tileAt(tx, ty) !== c0 || Math.hypot(x - p.x, y - p.y) < 5 * T) continue;
        if (rp && (Math.floor(tx / RW) !== rp.rx || Math.floor(ty / RH) !== rp.ry)) continue;
        if (chk && !canStand(e, x, y)) continue;
        if (e.bounds && !(x > e.bounds[0] && y > e.bounds[1] && x < e.bounds[2] && y < e.bounds[3])) continue;
        if (st.ents.some(o => o !== e && o.enemy && Math.abs(o.x - x) < 14 && Math.abs(o.y - y) < 14)) continue;
        const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [x, y]; }
      }
      if (!best) continue;
      const ddx = best[0] - e.x, ddy = best[1] - e.y; e.x = best[0]; e.y = best[1];
      for (const [kx, ky] of [['hx', 'hy'], ['tx', 'ty']]) if (typeof e[kx] === 'number') { e[kx] += ddx; e[ky] += ddy; }
    }
  }

  function enterRoom() {
    leftBoss(); openBoss(true);
    const r = st.room, k = rkey(r); st.flags['rm_' + st.map + '_' + k] = true; regrowShoots(0, true);
    st.ents = st.ents.filter(e => !e.enemy && e.type !== 'shot' && !(e.type === 'pick' && e.life < 9000)); st.waveQ = [];
    for (const d of G.maps[st.map].ents) if (ENEMY[d.type] && rkey(roomOfDef(d)) === k) { if (d.wave > 1) { if (!st.flags[clrFlag(r)]) { st.waveQ.push(d); continue; } if (G.maps[st.map].waveMsg) continue; } const e = spawn(d); if (e.dead) continue; st.ents.push(e); if (e.boss) { bossIntro(e); bossCheckpoint(); } }
    if (roomHasEnemies(r) && !st.flags[clrFlag(r)] && setShutters(r, true)) snd('gate');
    shutBoss(r);
    for (const b of st.ents) if (b.type === 'block' && !st.flags[b.bid] && rkey(roomAt(b.ox, b.oy)) === k) { b.x = b.ox; b.y = b.oy; b.mv = null; }
    keepAway();
  }



  const TWIN = 'nNq!?/zIQMZAma(%', TWIN_FLAG = { n: 'dr_', N: 'dr_', z: 'bz_', I: 'bz_', '(': 'bz_', Q: 'qz_', M: 'mz_', A: 'sd_', a: 'az_', '%': 'gb_' };
  for (const k in G.maps) {
    const d = G.maps[k]; if (!d.dungeon) continue; const g = d.base, L = d.passes = [], ok = c => c != null && (TWIN.includes(c) || !tiles[c].solid);
    for (let y = 0; y < d.h; y++) for (let x = RW - 1; x < d.w - 1; x += RW) if (ok(g[y][x]) && ok(g[y][x + 1])) L.push([[x, y, x - 1, y], [x + 1, y, x + 2, y]]);
    for (let x = 0; x < d.w; x++) for (let y = RH - 1; y < d.h - 2; y += RH) if (ok(g[y][x]) && ok(g[y + 1][x]) && ok(g[y + 2][x])) L.push([[x, y, x, y - 1], [x, y + 2, x, y + 3]]);
  }
  function syncDoors() {
    const L = G.maps[st.map].passes; if (!L) return; const g = st.grid, p = st.p; if (st.copyOf !== g) { st.copyOf = g; st.copies = {}; }
    const cp = st.copies;
    for (const S of L) for (const i of [0, 1]) {
      const [x, y] = S[i], O = S[1 - i], key = x + ',' + y, c = cp[key], from = c ? c.from : TWIN.includes(g[O[1]][O[0]]) && !cp[O[0] + ',' + O[1]] ? [O[0], O[1]] : TWIN.includes(g[O[3]][O[2]]) ? [O[2], O[3]] : null, src = from && g[from[1]][from[0]];
      const inside = p && Math.abs(p.x - x * T - 8) < 11.9 && p.y > y * T + 1 && p.y < y * T + T + 5.9;
      if (c) {
        if (g[y][x] === c.c && src === c.c) { if (inside && src !== '/') { g[y][x] = c.was; delete cp[key]; } continue; }
        if (g[y][x] !== c.c && src === c.c && TWIN_FLAG[c.c]) {
          const todo = [from], fl = c.c === 'A' ? 'd' : 'k'; while (todo.length) { const [a, b] = todo.pop(); if (tileAt(a, b) !== c.c || cp[a + ',' + b]) continue; g[b][a] = fl; st.flags[TWIN_FLAG[c.c] + st.map + '_' + a + '_' + b] = true; todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
        }
        g[y][x] = c.was; delete cp[key]; if (!TWIN.includes(g[from[1]][from[0]])) continue;
      }
      const now = from && g[from[1]][from[0]];
      if (!now || !TWIN.includes(now) || g[y][x] === 'h' || TWIN.includes(g[y][x])) continue;
      if (now !== '/' && inside) continue;
      cp[key] = { c: now, was: g[y][x], from }; g[y][x] = now;
    }
  }
  G.doorOf = (x, y) => { const c = st.copies && st.copies[x + ',' + y]; return c ? c.from : [x, y]; };

  function setShutters(r, close) {
    let any = false;
    for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) {
      const c = tileAt(x, y);
      if (close && c === 'h') { st.grid[y][x] = 'q'; any = true; }
      if (!close && c === 'q' && !(st.copies && st.copies[x + ',' + y])) { st.grid[y][x] = 'h'; fx_(x * T + 8, y * T + 8, 'puff'); any = true; }
    }
    return any;
  }

  function shutBoss(r) {
    if (!st.ents.some(e => e.boss && !e.dead)) return; const L = [];
    for (const S of G.maps[st.map].passes || []) for (const [x, y] of S) if (rkey({ rx: Math.floor(x / RW), ry: Math.floor(y / RH) }) === rkey(r)) { const c = tileAt(x, y), own = c === 'q' && G.maps[st.map].base[y][x] === 'h'; if (!own && tiles[c].solid) continue; L.push([x, y, own ? 'h' : c]); st.grid[y][x] = 'q'; }
    if (L.length) { st.bossGate = L; snd('gate'); }
  }
  function openBoss(left) {
    const L = st.bossGate; if (!L || (!left && st.ents.some(e => e.boss && !e.dead))) return; st.bossGate = null;
    for (const [x, y, c] of L) if (tileAt(x, y) === 'q') { st.grid[y][x] = c; if (!left) fx_(x * T + 8, y * T + 8, 'puff'); } if (!left) snd('gateUp');
  }

  function checkClear() {
    const r = st.room; if (!r || st.flags[clrFlag(r)] || !roomHasEnemies(r) || st.ents.some(e => e.enemy && !e.dead)) return;
    if (st.waveQ && st.waveQ.length) {
      const w = Math.min(...st.waveQ.map(d => d.wave)); for (const d of st.waveQ.filter(d => d.wave === w)) { const e = spawn(d); e.kt = 0; st.ents.push(e); fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 14, 'spark'); }
      st.waveQ = st.waveQ.filter(d => d.wave !== w); keepAway(); st.quake = 0.3; snd('drums'); { const M = G.maps[st.map].waveMsg || ['Another wave is coming!', 'This is the last wave!']; toast(M[st.waveQ.length ? 0 : 1], 2); } return;
    }
    st.flags[clrFlag(r)] = true;
    const opened = setShutters(r, false); let chest = false;
    for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.clear && rkey(roomAt(e.x, e.y)) === rkey(r)) { e.hidden = false; unstick(); chest = true; fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'spark'); }
    if (chest) { snd('solve'); toast('A chest appeared!'); }
    else if (opened) { snd('gateUp'); }
  }

  function startSlide(r) {
    const p = st.p, o = st.room; let x1 = p.x, y1 = p.y;
    if (r.rx > o.rx) x1 = (r.rx * RW + 1) * T + 8; else if (r.rx < o.rx) x1 = (r.rx * RW + RW - 2) * T + 8;
    else if (r.ry > o.ry) y1 = (r.ry * RH + 2) * T + 14; else y1 = (r.ry * RH + RH - 2) * T + 14;
    st.slide = { t: 0, c0: { x: st.cam.x, y: st.cam.y }, c1: roomCam(r), p0: { x: p.x, y: p.y }, p1: { x: x1, y: y1 } };
    st.room = r; p.atk = 0; p.kt = 0; p.whirl = 0; p.spin = 0; p.pole = null; p.leap = null; p.dash = null; p.air = 0; p.ivx = 0; p.ivy = 0; stopCharge(p);
    st.ents = st.ents.filter(e => e.type !== 'shot' && e.type !== 'fx' && e.type !== 'thunder' && e.type !== 'flag' && e.type !== 'puddle' && e.type !== 'wave');
  }
  function updateSlide(dt) {
    const s = st.slide, p = st.p; s.t = Math.min(1, s.t + dt / 0.45);
    const k = s.t < 0.5 ? 2 * s.t * s.t : 1 - 2 * (1 - s.t) * (1 - s.t);
    st.cam.x = s.c0.x + (s.c1.x - s.c0.x) * k; st.cam.y = s.c0.y + (s.c1.y - s.c0.y) * k;
    p.x = s.p0.x + (s.p1.x - s.p0.x) * s.t; p.y = s.p0.y + (s.p1.y - s.p0.y) * s.t; p.walk += dt * 8;
    if (s.t >= 1) { st.slide = null; enterRoom(); }
  }
  function camTarget(snap) {
    if (dun() && st.room) { if (!st.slide) { const c = roomCam(st.room); st.cam.x = c.x; st.cam.y = c.y; } return; }
    const p = st.p, mw = st.mw * T, mh = st.mh * T;
    const tx = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, p.x - W / 2));
    const ty = mh <= H ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, p.y - 8 - H / 2));
    st.cam.x = tx; st.cam.y = st.fest ? 127 : ty;

  }
  function startFade(cb) { st.fade = { t: 0, phase: 0, cb }; }


  function tileAt(tx, ty) { if (tx < 0 || ty < 0 || tx >= st.mw || ty >= st.mh) return null; return st.grid[ty][tx]; }
  function solidPx(x, y) { const c = tileAt(Math.floor(x / T), Math.floor(y / T)); return !c || tiles[c].solid || (tiles[c].deep && !st.flags.poisonpearl); }
  function lavaOrSolid(x, y, g) { const c = tileAt(Math.floor(x / T), Math.floor(y / T)); return !c || tiles[c].solid || (!g && !!tiles[c].grass) || !!tiles[c].lava || !!tiles[c].tide || !!tiles[c].cool || !!tiles[c].quick || !!tiles[c].poison || !!tiles[c].deep || !!tiles[c].fall || !!tiles[c].phase; }

  const phaseOn = (tx, ty) => G.phaseT(st.t, tx, ty) < 2.6;


  function tideAt(tx, ty) {
    const d = G.maps[st.map], k = Math.floor(tx / RW) + ',' + Math.floor(ty / RH), [P, H, ax, W] = (d.tide && d.tide[k]) || [5, 2, 'x', 0.9];
    const off = ax === 'y' ? (ty % RH) * 0.07 : (tx % RW) * 0.06, ph = ((st.t - off) % P + P) % P;
    return ph < W ? [1, ph / W] : ph < W + H ? [2, (ph - W) / H] : [0, (ph - W - H) / (P - W - H)];
  }
  G.tideAt = tideAt;
  const hotAt = (tx, ty) => { const c = tileAt(tx, ty); return c === 'l' || (c === '5' && tideAt(tx, ty)[0] === 2); };

  const COOL_T = 10;
  function coolLava(tx, ty, vx, vy) {
    const dx = Math.abs(vx) >= Math.abs(vy) ? Math.sign(vx) : 0, dy = dx ? 0 : Math.sign(vy), px = dy ? 1 : 0, py = dx ? 1 : 0; let n = 0;
    for (let a = 0; a < 3; a++) for (let b = -1; b <= 1; b++) { const x = tx + dx * a + px * b, y = ty + dy * a + py * b; if (tileAt(x, y) !== 'l') continue; st.grid[y][x] = '6'; st.cool[x + ',' + y] = COOL_T; n++; fx_(x * T + 8, y * T + 6, 'steam'); }
    if (!n) return; snd('steam'); snd('crumble', 1.3, 0.5, 0.2);
    if (!st.flags.coolhint) { st.flags.coolhint = true; toast('Water turned the lava to stone! (It will melt again.)', 2.8); }
  }
  G.coolLeft = (tx, ty) => st.cool ? st.cool[tx + ',' + ty] : 0;
  function updateCool(dt) {
    for (const k in st.cool) { if ((st.cool[k] -= dt) > 0) continue; delete st.cool[k]; const [x, y] = k.split(',').map(Number); if (tileAt(x, y) === '6') { st.grid[y][x] = 'l'; fx_(x * T + 8, y * T + 6, 'steam'); } }
  }


  function buildQuick() {
    const mw = st.mw, mh = st.mh, q = c => !!(c && tiles[c] && tiles[c].quick), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const depth = new Uint8Array(mw * mh), comp = new Int16Array(mw * mh).fill(-1), comps = []; let front = [];
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (q(st.grid[y][x]) && N4.some(([a, b]) => !q(tileAt(x + a, y + b)))) { depth[y * mw + x] = 1; front.push([x, y]); }
    if (!front.length) { st.quick = null; return; }
    while (front.length) { const next = []; for (const [x, y] of front) for (const [a, b] of N4) { const nx = x + a, ny = y + b, i = ny * mw + nx; if (nx < 0 || ny < 0 || nx >= mw || ny >= mh || depth[i] || !q(st.grid[ny][nx])) continue; depth[i] = depth[y * mw + x] + 1; next.push([nx, ny]); } front = next; }
    const v = G.maps[st.map].vortex;
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      if (!depth[y * mw + x] || comp[y * mw + x] >= 0) continue;
      const c = { cells: [], x0: x, y0: y, x1: x, y1: y, max: 0, cx: 0, cy: 0, vortex: false }, todo = [[x, y]]; comp[y * mw + x] = comps.length;
      while (todo.length) {
        const [tx, ty] = todo.pop(); c.cells.push([tx, ty]); c.x0 = Math.min(c.x0, tx); c.x1 = Math.max(c.x1, tx); c.y0 = Math.min(c.y0, ty); c.y1 = Math.max(c.y1, ty); c.max = Math.max(c.max, depth[ty * mw + tx]);
        if (v && v.x === tx && v.y === ty) c.vortex = true;
        for (const [a, b] of N4) { const nx = tx + a, ny = ty + b, i = ny * mw + nx; if (nx < 0 || ny < 0 || nx >= mw || ny >= mh || !depth[i] || comp[i] >= 0) continue; comp[i] = comps.length; todo.push([nx, ny]); }
      }
      const deep = c.cells.filter(([tx, ty]) => depth[ty * mw + tx] === c.max);
      c.cx = deep.reduce((s, [tx]) => s + tx * T + 8, 0) / deep.length; c.cy = deep.reduce((s, [, ty]) => s + ty * T + 8, 0) / deep.length;
      comps.push(c);
    }
    st.quick = { depth, comp, comps };
  }
  function quickAt(x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (!st.quick || tx < 0 || ty < 0 || tx >= st.mw || ty >= st.mh) return 0; return st.quick.depth[ty * st.mw + tx]; }

  function pullQuick(p, dt, d) {
    const Q = st.quick, tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T); let best = d, gx = tx, gy = ty;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const nx = tx + i, ny = ty + j; if (nx < 0 || ny < 0 || nx >= st.mw || ny >= st.mh) continue; const dd = Q.depth[ny * st.mw + nx]; if (dd > best) { best = dd; gx = nx; gy = ny; } }
    const dx = gx * T + 8 - p.x, dy = gy * T + 11 - p.y, dist = Math.hypot(dx, dy);
    if (dist > 1) { const s = Math.min(dist, (10 + d * 10) * dt); move(p, dx / dist * s, dy / dist * s); }
    p.sinkT = Math.max(0, (p.sinkT || 0) + (d >= 2 ? dt * (d - 1) : -dt * 0.5));
    if (p.sinkT >= 1) sinkQuick(p, Q.comps[Q.comp[ty * st.mw + tx]]);
  }

  function sinkQuick(p, c) {
    p.sinkT = 0; fx_(p.x, p.y - 4, 'sand'); snd('sand', 0.8);
    const v = G.maps[st.map].vortex;
    if (c && c.vortex && v) { p.kt = 9; p.kvx = 0; p.kvy = 0; toast('The quicksand swallowed you...!', 1.6); startFade(() => { loadMap(v.to, v.tx, v.ty, 0); autoSave(); toast('You fell into a city buried in sand!', 2.4); fx_(st.p.x, st.p.y - 4, 'sand'); snd('land', 0.9); }); return; }
    if (p.inv <= 0) { hurt(1, p.x, p.y); if (p.hp > 0) toast('You\'re sinking in quicksand!'); }
    toSafe(p);
  }

  function sentryBlow(p, sg) {
    st.sentryT = 0; p.blowV = sg.back * T < p.x ? -240 : 240; p.blow = Math.max(0.2, Math.abs(sg.back * T - p.x) / 240);
    snd('gale');
    st.flags.sentryN = (st.flags.sentryN || 0) + 1;
    toast(st.flags.sentryN >= 2 ? 'They blast sand on sight... If only they couldn\'t see you.' : 'The stone guardians blasted you back with sand!', 2.6);
  }

  const AIM_H = [[0, 0], [0, 7], [0, -4, 1], [0, 12, 1]], AIM_V = [[0, 0], [-5, 0], [5, 0], [-12, 0, 1], [12, 0, 1]];
  function aimTile(x, y, side, ok) {
    for (const [a, b, wide] of side ? AIM_H : AIM_V) { const tx = Math.floor((x + a) / T), ty = Math.floor((y + b) / T), c = tileAt(tx, ty); if (c && (!wide || c === '*') && ok(c, tx, ty)) return [tx, ty, c]; }
    return null;
  }
  const flyBlocked = (x, y, side) => shotBlocked(x, y + (side ? 1 : 0));
  function shotBlocked(x, y) { const c = tileAt(Math.floor(x / T), Math.floor(y / T)); return !c || tiles[c].shot; }


  const GRASS_SLOW = 0.6, grassAt = (x, y) => { const c = tileAt(Math.floor(x / T), Math.floor((y - 3) / T)); return !!c && !!tiles[c].grass; }, foeSolid = (x, y) => lavaOrSolid(x, y, true);
  function canStand(e, x, y, out) {
    if (e.ghost) { const b = e.bounds; return b ? x > b[0] && y > b[1] && x < b[2] && y < b[3] : x > 10 && y > 20 && x < st.mw * T - 10 && y < st.mh * T - 4; }
    const bad = e === st.p ? solidPx : e.enemy ? foeSolid : lavaOrSolid;
    if (bad(x - 4, y - 6) || bad(x + 4, y - 6) || bad(x - 4, y - 1) || bad(x + 4, y - 1)) return false;
    if (e.enemy && !e.fixed && e.state !== 'ram' && G.foes.hole(x, y) && !(out && G.foes.hole(e.x, e.y))) return false;
    for (const o of st.ents) if (o.solid && !o.hidden && !o.under && o !== e && Math.abs(x - o.x) < (o.boss ? 17 : 11) && Math.abs(y - o.y) < (o.boss ? 10 : 8) && !(out && Math.abs(e.x - o.x) < (o.boss ? 17 : 11) && Math.abs(e.y - o.y) < (o.boss ? 10 : 8) && Math.hypot(x - o.x, y - o.y) > Math.hypot(e.x - o.x, e.y - o.y))) return false;
    return true;
  }
  function moveB(e, dx, dy) { const b = e.bounds; if (b && (e.x + dx < b[0] || e.x + dx > b[2] || e.y + dy < b[1] || e.y + dy > b[3])) return false; return move(e, dx, dy); }
  function move(e, dx, dy) { let m = false; if (e.enemy && !e.ghost && !(e.kt > 0) && grassAt(e.x, e.y)) { dx *= GRASS_SLOW; dy *= GRASS_SLOW; } if (dx && canStand(e, e.x + dx, e.y, true)) { e.x += dx; m = true; } if (dy && canStand(e, e.x, e.y + dy, true)) { e.y += dy; m = true; } return m; }



  function wrap(s, n) {
    const out = []; s = keyfy(s);
    for (const part of s.split('\n')) {
      if (EN) { let ln = ''; for (const w of half(part).split(' ')) { const t = ln ? ln + ' ' + w : w; if (ln && G.tw(t) > n) { out.push(ln); ln = w; } else ln = t; } out.push(ln); continue; }
      for (let i = 0; i < part.length;) { let j = Math.min(part.length, i + n); if (j < part.length && '，。、！？）」』：；…”’'.includes(part[j])) j++; out.push(part.slice(i, j)); i = j; }
      if (!part.length) out.push('');
    }
    return out;
  }

  function para(s, n, m) {
    if (EN) for (let k = 1; k > 0.6; k -= 0.05) { const L = wrap(s, n / k); if (L.length <= Math.floor(m / k + 0.15)) return [L, k]; }
    return [wrap(s, n).slice(0, EN ? 99 : m), EN ? 0.6 : 1];
  }

  function pagesEn(s, n) {
    const out = []; let cur = ''; for (const q of s.split(/(?<=[.!?]["')]*) +|(?<=\n)/)) { const t = cur ? cur + (cur.endsWith('\n') ? '' : ' ') + q : q; if (cur && wrap(t, n).length > 3) { out.push(cur); cur = q; } else cur = t; } out.push(cur);
    return out.flatMap(p => { p = p.replace(/\n$/, ''); let L = wrap(p, n); const r = [], m = L.length; for (let k = n - 0.5; m > 1 && k > n * 0.7 && G.tw(L[L.length - 1]) < n * 0.35; k -= 0.5) { const q = wrap(p, k); if (q.length > m) break; L = q; }
      for (let i = 0; i < L.length; i += 3) r.push(L.slice(i, i + 3)); return r; });
  }

  const SPEAKER = { demon: ['Lord Mirage', 'demon'], tudi: ['Earth God', 'elder'], villager: ['Auntie Cai', 'villager'], fisher: ['Old Fisherman', 'fisher'], owner: ['Archery Master', 'owner'], merchant: ['Shopkeeper', 'merchant'], innkeeper: ['Innkeeper', 'innkeeper'], soupaunt: ['Auntie Wan', 'soupaunt'], boatwright: ['Boatwright', 'boatwright'], fishkid: ['Fisher Boy', 'fishkid'], grandpa: ['Grandpa', 'grandpa'], herbgran: ['Granny Herb', 'herbgran'], mason: ['Mason', 'mason'], drumkid: ['Little Drum', 'drumkid'], bathaunt: ['Spring Lady', 'bathaunt'], hunter: ['Hunter', 'hunter'], snowkid: ['Xueniu', 'snowkid'], camelman: ['Caravan Leader', 'camelman'], bowlman: ['Bowl Vendor', 'bowlman'], teller: ['Storyteller', 'teller'], smith: ['Old Smith', 'smith'], gearmaid: ['Sister Qiao', 'gearmaid'], cogboy: ['Cog', 'cogboy'], breadaunt: ['Bread Auntie', 'breadaunt'], gemman: ['Gem Trader', 'gemman'], jargirl: ['Water Maiden', 'jargirl'], oldchess: ['Old Chess', 'oldchess'], porter: ['Porter Kang', 'porter'], fiddler: ['Fiddler', 'fiddler'], innhost: ['Inn Manager', 'innhost'], coalboy: ['Coal Boy Hei', 'coalboy'], belltuner: ['Bell Tuner', 'belltuner'], nailkid: ['Nail', 'nailkid'], rivetkid: ['Rivet', 'rivetkid'], washgear: ['Parts Washer', 'washgear'], wheelbot: ['Wheels', 'wheelbot'], beggar: ['Old Beggar', 'beggar'], sugarman: ['Candy Man', 'sugarman'], waterboy: ['Ah Niu', 'waterboy'], washmaid: ['Ah Gui', 'washmaid'], beanaunt: ['Auntie Lin', 'beanaunt'], fatkid: ['Tubby', 'fatkid'], polegirl: ['Yaya', 'polegirl'], watchman: ['Night Watchman', 'watchman'], courier: ['Swift', 'courier'], peddler: ['Peddler', 'peddler'], netmender: ['Ah Hai', 'netmender'], fishmaid: ['Ah Zhu', 'fishmaid'], fishmonger: ['Fishmonger', 'fishmonger'], bigwave: ['Big Wave', 'bigwave'], smallwave: ['Little Wave', 'smallwave'], fishgran: ['Fisher Granny', 'fishgran'], gingerman: ['Ginger Farmer', 'gingerman'], herbboy: ['Apprentice', 'herbboy'], bigdrum: ['Dali', 'bigdrum'], loudboy: ['Loudmouth', 'loudboy'], thundersage: ['Thunder Counter', 'thundersage'], weavergran: ['Weaver Granny', 'weavergran'], footone: ['Soaking Gramps', 'footone'], foottwo: ['Soaking Uncle', 'foottwo'], shoveler: ['Snow Shoveler', 'shoveler'], snowball: ['Snowball', 'snowball'], yamman: ['Yam Roaster', 'yamman'], snowdad: ['Xueniu\'s Dad', 'snowdad'], fei: ['Fei', 'hero0'], girl: ['Yu', 'hero1'] };
  const NARR = ['（', '(', 'You got ', 'You got ', 'Received ', 'Received ', 'Bought ', 'Borrowed '], narr = s => NARR.some(k => s.startsWith(k));

  const byHero = (a, b) => st.p && st.p.hero === 1 ? b : a, me = () => byHero('fei', 'girl');

  const DZ = EN ? 7 : 8, DH = EN ? 12 : 13, dlgN = w => Math.floor((w ? 222 : 262) / DZ);

  function wrapDlg(s, n) {
    const cut = m => { const out = []; for (const part of s.split('\n')) { let q = part; while (q.length > m) { let j = m; while (j < q.length && '，。、！？）」』：；…”’'.includes(q[j])) j++; if (j > m + 2) j = m - 1; if (j < q.length && /[\w-]/.test(q[j]) && /[\w-]/.test(q[j - 1])) { let k = j; while (k > 1 && /[\w-]/.test(q[k - 1])) k--; if (k > m * 0.5) j = k; } out.push(q.slice(0, j).trimEnd()); q = q.slice(j).trimStart(); } if (q || !part) out.push(q); } return out; };
    const L = cut(n); for (let m = n - 1; L.length > 1 && L[L.length - 1].length < 4 && m > n * 0.7; m--) { const q = cut(m); if (q.length > L.length) break; if (q[q.length - 1].length >= 4) return q; }
    return L;
  }
  function say(pages, done, o) {
    o = o || {}; const who = o.who !== undefined ? o.who : st.talker || null, pg = [], pw = [];
    for (let s of pages) {
      s = keyfy(s); let w = who && SPEAKER[who] && !narr(s) ? who : null;
      if (s[0] === '＠') { s = s.slice(1); w = me(); }
      if (w && s.startsWith(SPEAKER[w][0]) && /^[：:]/.test(s.slice(SPEAKER[w][0].length))) s = s.slice(SPEAKER[w][0].length + 1).trimStart();
      if (EN) { for (const q of pagesEn(s, dlgN(w))) { pg.push(q); pw.push(w); } continue; }
      const ls = wrapDlg(s, dlgN(w)); for (let i = 0; i < ls.length; i += 3) { pg.push(ls.slice(i, i + 3)); pw.push(w); }
    }
    st.dialog = { pg, pw, i: 0, n: 0, done, who, choices: o.choices || null, yesNo: !!o.yesNo, sel: 0 }; if (st.p) stopCharge(st.p);
  }

  function ask(pages, cb, choices, o) { say(pages, cb, Object.assign({ choices: choices || ['Yes', 'No'], yesNo: !choices }, o)); }
  function talkTo(id) { st.talker = id; try { if (!G.quests.talk(id) && !G.folk.talk(id) && TALK[id]) TALK[id](); } finally { st.talker = null; } }
  G.dev = { cfg: CFG, damage, say, ask, talkTo, syncEnts, warpTo, canStand: (x, y) => canStand(st.p, x, y), tryInteract, attack, swingAt, hurt, startEnding, useItem, playerDown, pickFish, startFishing, loadMap, enterRoom, roomAt, loadSlot, spawn, lightBrazier };

  const RING = [0, 3, 1, 2];
  function faceNpcs(dt) {
    const p = st.p, d = st.dialog; if (!p) return;
    for (const e of st.ents) {
      if (e.type !== 'npc') continue;
      if (d && d.who === e.id) { const dx = p.x - e.x, dy = p.y - e.y; e.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy < 0 ? 1 : 0; e.back = 1.2; }
      else if (!d && !st.list && !st.hold && !e.mov && (e.want || 0) !== (e.home || 0) && (e.back -= dt) <= 0) e.want = e.home || 0;
      if (d || st.list) e.t += dt;
      if ((e.want || 0) === (e.face || 0)) { e.turn = 0; continue; }
      if ((e.turn = (e.turn || 0) - dt) > 0) continue; e.turn = 0.08;
      const a = RING.indexOf(e.face || 0), k = (RING.indexOf(e.want || 0) - a + 4) % 4; e.face = RING[(a + (k === 3 ? 3 : 1)) % 4];
    }
  }
  function updateDialog(dt) {
    const d = st.dialog, len = d.pg[d.i].join('').length, before = Math.floor(d.n);
    d.n = Math.min(len, d.n + dt * (EN ? 64 : 32));
    if (Math.floor(d.n / (EN ? 6 : 3)) > Math.floor(before / (EN ? 6 : 3))) snd('talk');
    const last = d.i === d.pg.length - 1, full = d.n >= len;
    if (d.choices && last && full && (pressed.up || pressed.down || pressed.left || pressed.right)) { const n = d.choices.length; d.sel = (d.sel + (pressed.up || pressed.left ? n - 1 : 1)) % n; snd('move'); }
    if (pressed.act) {
      if (!full) d.n = len;
      else if (!last) { d.i++; d.n = 0; }
      else {
        st.dialog = null; snd('back');
        st.talker = d.who;
        try { if (d.done) d.done(d.choices ? (d.yesNo ? d.sel === 0 : d.sel) : undefined); if (!st.dialog && st.talkThen) { const f = st.talkThen; st.talkThen = null; f(); } } finally { st.talker = null; }
      }
    }
  }

  function npcFace(w, x, y, d) {
    if (w === 'demon') { G.drawFaceArt(bx, G.beasts.pick({ type: 'boss', kind: 'demon', boss: true, enemy: true, state: 'idle', st: 0, t: st.t, x: 0, y: 0, hp: 9, max: 9, phase: 1, vis: 1, face: 1, dir: 0, cd: 1 }, 0), x, y); return; }
    const s = d.pg[d.i].join(''), n = Math.floor(d.n), going = n < s.length, talk = going && !/[，。、！？…（）「」“”.,!?\s]/.test(s[n] || '') && Math.floor(st.t * 8) % 2 === 0, b = st.t % 3.4;
    G.drawFace(bx, SPEAKER[w][1], x, y, { talk, blink: !talk && (b < 0.12 || (b > 0.26 && b < 0.34)) }, S);
  }
  function drawDialog() { popUI(since(st.dialog, 0.16), 160, 166, 8, drawDialog0); }
  function drawDialog0() {
    const d = st.dialog, w = d.pw[d.i], tx = w ? 70 : 22; box(12, 138, 296, 56);
    if (w) { const nm = SPEAKER[w][0]; const z = DZ - 0.4, h = z + 8; box(66, 139 - h, G.tw(nm) * z * (EN ? 1 : 1.1) + 18, h); text(nm, 75, 142 - h, { size: z, color: '#ffe8a0' }); npcFace(w, 18, 143, d); }
    let n = Math.floor(d.n);
    d.pg[d.i].forEach((ln, i) => { const s = ln.slice(0, n); n -= ln.length; if (n < 0) n = 0; text(s, tx, 166.5 - DH - DZ / 2 + i * DH, { size: DZ }); });
    const full = d.n >= d.pg[d.i].join('').length, last = d.i === d.pg.length - 1;
    if (d.choices && last && full) {
      const lh = DZ + 5, n = d.choices.length, cw = Math.max(...d.choices.map(c => G.tw(keyfy(c)))) * DZ * 1.05 + 28, h = n * lh + 8, x0 = 308 - cw, y0 = (w && x0 < 88 + G.tw(SPEAKER[w][0]) * DZ * 1.1 ? 121 : 136) - h;
      box(x0, y0, cw, h);
      d.choices.forEach((c, i) => { const on = d.sel === i; if (on) pickBar(x0 + 3, y0 + 3 + i * lh, cw - 6, lh); text((on ? '▶ ' : '　') + c, x0 + 8, y0 + 5 + i * lh, { size: DZ, color: on ? '#ffe066' : '#c9c9d8' }); });
    } else if (full) { const b = Math.abs(Math.sin(st.t * 4)) * 1.6; bx.fillStyle = '#ffd23a'; bx.fillRect(294, 183 + b, 5, 2); bx.fillRect(295, 185 + b, 3, 1); bx.fillRect(296, 186 + b, 1, 1); }
  }




  function updateList() {
    const L = st.list, rows = L.rows(); if (!rows.length) { st.list = null; return; }
    if (pressed.up) { L.sel = (L.sel + rows.length - 1) % rows.length; snd('move'); } if (pressed.down) { L.sel = (L.sel + 1) % rows.length; snd('move'); }
    if (pressed.esc) { st.list = null; snd('back'); if (L.back) L.back(); else if (L.bye) say([L.bye]); return; }
    if (pressed.act) L.pick(L.sel, rows[L.sel]);
  }
  function drawList() {
    const L = st.list, rows = L.rows(), n = Math.min(6, rows.length), top = Math.max(0, Math.min(L.sel - 2, rows.length - n)), h = 30 + n * 15 + 30;
    box(20, 18, 280, h); text(L.title, 160, 24, { size: 11, align: 'center', color: '#ffe066' }); text(`Silver: ${st.p.money}`, 292, 24, { size: 9, align: 'right', color: '#ffe8a0' });
    for (let i = 0; i < n; i++) { const r = rows[top + i], y = 42 + i * 15, on = top + i === L.sel; if (on) pickBar(26, y - 2, 268, 14); text((on ? '▶ ' : '　') + r.label, 30, y, { size: 9.5, color: r.dim ? '#8f8fa8' : on ? '#ffe066' : '#ffffff' }); text(r.right, 290, y, { size: 9.5, align: 'right', color: r.dim ? '#8f8fa8' : '#ffe8a0' }); }
    if (top > 0) text('▲', 296, 36, { size: 6, align: 'center', color: '#ffe8a0' }); if (top + n < rows.length) text('▼', 296, 36 + n * 15, { size: 6, align: 'center', color: '#ffe8a0' });
    const r = rows[L.sel]; if (r) text(r.desc || '', 30, 42 + n * 15 + 4, { size: 8.5, color: '#c9c9d8' });
    if (st.toast) text(st.toast.s, 160, 18 + h - 14, { size: 9.5, align: 'center', color: '#ffe066' });
    else text('↑↓ Select  {act} OK  {esc} ' + (L.back ? 'Back' : 'Leave'), 160, 18 + h - 13, { size: 8, align: 'center', color: '#a8a8c0' });
  }

  const SHOP = [
    { id: 'red', name: 'Red Spring Water', price: 80, desc: 'Fills a gourd bottle. Press {red} to refill all health.', ok: p => p.gourds.includes('e'), buy: p => { p.gourds[p.gourds.indexOf('e')] = 'r'; } },
    { id: 'green', name: 'Blue Spring Water', price: 50, desc: 'Fills a gourd bottle. Press {green} to refill all magic.', ok: p => p.gourds.includes('e'), buy: p => { p.gourds[p.gourds.indexOf('e')] = 'g'; } },
    { id: 'peach', name: 'Peach Shard (only one)', price: 200, desc: 'A piece of heavenly peach. Collect 4 for an extra heart.', ok: () => !st.flags.boughtPeach, buy: () => { st.flags.boughtPeach = true; st.list = null; getPeachBit(); } }
  ];

  const lateShop = () => bossesBeaten() >= 4;
  function openDye() {
    const ids = [null, ...Object.keys(G.DYE)], own = k => !k || st.flags['dye_' + k], now = k => (st.flags.dye || null) === k;
    st.list = { title: 'Swing Dyes', sel: 0, back: openShop,
      rows: () => ids.map(k => { const d = k && G.DYE[k]; return { label: k ? d.name : 'Original color', right: now(k) ? 'In use' : own(k) ? 'Use' : d.price + ' silver', desc: k === 'rainbow' ? 'Cycles through five colors, a new one every swing.' : 'Colors your weapon\'s trail. Buy it once, keep it forever.', dim: !own(k) && st.p.money < d.price }; }),
      pick: i => { const k = ids[i], p = st.p; if (now(k)) { snd('no'); return; }
        if (!own(k)) { if (p.money < G.DYE[k].price) { snd('no'); toast('Not enough silver...', 1.4); return; } p.money -= G.DYE[k].price; st.flags['dye_' + k] = true; snd('buy'); } else snd('ok');
        if (k) st.flags.dye = k; else delete st.flags.dye; toast(k ? `Your swings now glow ${G.DYE[k].name}!` : 'Your swings are back to their original color.', 1.4); } };
  }
  function openFix() {
    st.list = { title: 'Spruce Up Yunlai', sel: 0, back: openShop,
      rows: () => G.FIX.map(q => { const d = st.flags['fix_' + q.id]; return { label: q.name, right: d ? '✔ Done' : q.price + ' silver', desc: q.desc, dim: d || st.p.money < q.price }; }),
      pick: i => { const q = G.FIX[i], p = st.p; if (st.flags['fix_' + q.id]) { snd('no'); toast('This one\'s done. Step outside and see!', 1.4); return; } if (p.money < q.price) { snd('no'); toast('Not enough silver...', 1.4); return; }
        ask([`"${q.name}" costs ${q.price} silver. I'll arrange everything. Would you like to donate?`], y => { if (!y) return openFix(); p.money -= q.price; st.flags['fix_' + q.id] = true; snd('great'); st.list = null; const all = G.FIX.every(w => st.flags['fix_' + w.id]); say([q.thanks, ...(all ? ['That\'s everything! I tell you, friend, Yunlai gets livelier by the day.'] : [])], null, { who: 'merchant' }); }, null, { who: 'merchant' }); st.list = null; } };
  }
  function openShop() {
    const more = () => lateShop() ? [{ label: 'Swing Dyes...', right: 'Look', desc: 'Just in! Make your swings glow any color you like.', go: openDye }, { label: 'Spruce Up Yunlai...', right: 'Look', desc: 'Flowers, lanterns, an archway. Whoever pays, picks.', go: openFix }] : [];
    st.list = { title: 'Yunlai General Store', sel: 0, bye: 'Thank you, and safe travels!',
      rows: () => SHOP.map(s => ({ label: s.name + (s.id === 'red' ? ` (empty: ${st.p.gourds.filter(c => c === 'e').length}/${st.p.gourds.length})` : ''), right: s.id === 'peach' && st.flags.boughtPeach ? 'Sold out' : s.price + ' silver', desc: s.desc, dim: !s.ok(st.p) || st.p.money < s.price })).concat(more()),
      pick: i => { if (i >= SHOP.length) { snd('ok'); more()[i - SHOP.length].go(); return; } const s = SHOP[i], p = st.p;
        if (!s.ok(p)) { snd('no'); toast(s.id === 'peach' ? 'The Peach Shard is sold out.' : p.gourds.length ? 'You have no empty gourd bottles.' : 'You need a gourd bottle to carry that.', 1.4); return; }
        if (p.money < s.price) { snd('no'); toast('Not enough silver...', 1.4); return; }
        p.money -= s.price; snd('buy'); s.buy(p); if (s.id !== 'peach') toast(`Filled a gourd bottle with ${s.name}!`, 1.2);
      } };
  }

  function openHerb() {
    const cheap = st.flags.s_herbs === 2, L = [['red', cheap ? 60 : 80], ['green', cheap ? 35 : 50]].map(([id, price]) => Object.assign({}, SHOP.find(s => s.id === id), { price }));
    st.list = { title: 'Thunderstead Herb Shop', sel: 0, bye: 'Done? Then off you go. Don\'t block my door!',
      rows: () => L.map(s => ({ label: s.name + (s.id === 'red' ? ` (empty: ${st.p.gourds.filter(c => c === 'e').length}/${st.p.gourds.length})` : ''), right: s.price + ' silver', desc: s.desc, dim: !s.ok(st.p) || st.p.money < s.price })),
      pick: i => { const s = L[i], p = st.p; if (!s.ok(p)) { snd('no'); toast(p.gourds.length ? 'You have no empty gourd bottles.' : 'You need a gourd bottle to carry that.', 1.4); return; } if (p.money < s.price) { snd('no'); toast('Not enough silver...', 1.4); return; } p.money -= s.price; snd('buy'); s.buy(p); toast(`Filled a gourd bottle with ${s.name}!`, 1.2); } };
  }



  const QUESTS = [
    { id: 'q1', map: 'forest', type: 'mole', n: 5, n0: 5, name: 'Misty Forest Moles', reward: { money: 20 } },
    { id: 'q2', map: 'river', type: 'kappa', n: 8, n0: 5, name: 'Redsand River Kappa', reward: { money: 30 } },
    { id: 'q3', map: 'valley', type: 'popmouse', n: 6, n0: 4, was: ['salamander', 5], name: 'Blazing Valley Firecracker Rats', reward: { money: 40 } },
    { id: 'q4', map: 'frost', type: 'snowbadger', n: 5, n0: 3, was: ['snowwolf', 4], name: 'Frost Ridge Snow Badgers', reward: { gourd: 1 } },
    { id: 'q5', map: 'grave', type: 'paperdoll', n: 6, n0: 4, was: ['zombie', 5], name: 'Graveyard Hill Paper Dolls', reward: { money: 60 } },
    { id: 'q6', map: 'desert', type: 'sandfox', n: 5, n0: 3, was: ['scorpion', 4], name: 'Mirage Desert Fox Thieves', reward: { gourd: 1 } },
    { id: 'q7', map: 'mountain', type: 'boltkid', n: 6, n0: 3, was: ['guard', 3], name: 'Thunder Mountain Thunder Twins', reward: { money: 80 } },
    { id: 'q8', map: 'swamp', type: 'webspider', n: 6, n0: 4, was: ['mud', 6], name: 'Shadow Swamp Web Spiders', reward: { gourd: 1 } },
    { id: 'q9', map: 'gearcity', type: 'kitbot', n: 7, n0: 4, was: ['puppet', 5], name: 'Clockwork City Scrap Soldiers', reward: { money: 110 } },
    { id: 'q10', map: 'skyway', type: 'cloudram', n: 5, n0: 3, was: ['tsoldier', 4], name: 'Cloudsea Path Cloud Sheep', reward: { money: 150 } }
  ];
  const qShown = () => QUESTS.filter(q => st.flags['vis_' + q.map]);
  const qHave = q => st.flags[q.id + 'ok'] ? q.n : Math.min(q.n, (st.flags.kills || {})[q.type] || 0);
  const qReward = r => r.money ? r.money + ' silver' : 'Gourd Bottle';
  const questReady = () => qShown().some(q => !st.flags[q.id] && qHave(q) >= q.n); G.questReady = questReady;
  function openBoard() {
    if (!qShown().length) { say(['[Bounty Board]', 'No bounties yet. (They go up only for places you\'ve already visited.)']); return; }
    st.list = { title: '[Bounty Board]', sel: 0,
      rows: () => qShown().map(q => { const done = st.flags[q.id], have = qHave(q); return { label: `Beat ${q.name} ${have}/${q.n}`, right: done ? 'Claimed' : have >= q.n ? 'Claim it!' : qReward(q.reward), desc: done ? 'You\'ve already claimed this bounty.' : have >= q.n ? `Press {act} to claim your bounty: ${qReward(q.reward)}` : `Bounty: ${qReward(q.reward)} (past wins count too)`, dim: !!done }; }),
      pick: i => { const q = qShown()[i], p = st.p;
        if (st.flags[q.id] || qHave(q) < q.n) { snd('no'); return; }
        st.flags[q.id] = true; const r = q.reward; if (r.money) p.money += r.money;
        if (r.gourd) { st.list = null; getGourd('Your bounty is a Gourd Bottle!'); return; }
        snd('get'); toast(`Received your bounty: ${qReward(r)}!`, 2);
      } };
  }

  function drinkSpring(o) {
    const p = st.p;
    if (p.hp >= p.maxHp && p.mp >= 100) { say(['A clear Spirit Spring, glowing softly.', '(Your health and magic are full.)']); return; }
    healAll(); fx_(o.x, o.y - 10, 'spark');
    say(['You take a sip from the Spirit Spring...', 'Health and magic fully restored!']);
  }
  function healAll() { const p = st.p; p.hp = p.maxHp; p.mp = 100; snd('heal'); }

  function tudiGift(stage) {
    ask(['By the way, the pearl\'s light has revived the spring behind my temple. Let me fill an empty gourd for you. Which kind?'], c => {
      const p = st.p, i = p.gourds.indexOf('e'); if (i < 0) return;
      const g = c ? 'g' : 'r'; p.gourds[i] = g; st.flags.tudiGift = stage;
      snd('get');
      hold(c ? 'gourdG' : 'gourdR', [`You got a bottle of ${c ? 'Blue' : 'Red'} Spring Water!`, `Press {${c ? 'green' : 'red'}} to drink it and refill all your ${c ? 'magic' : 'health'}.`]);
    }, ['Red Spring Water (health)', 'Blue Spring Water (magic)'], { who: 'tudi' });
  }


  const GUIDE = [
    ['token', ['My token is deep in the cellar under Misty Forest, to the east.'], 'My token is in the cellar under Misty Forest.', ['The entrance is hidden under the forest\'s tall grass. Cut it down and look.', 'Most doors down there are locked. Check monsters and pots for the keys.'], ['They say a bamboo demon lives at the very bottom. It likely has my token.', 'The ground cracks before bamboo shoots up. Dodge, wait till it stops, then strike.']],
    ['gateOpen', ['You found it! Go show it to the stone lion down south.'], 'Show my token to the stone lion south of town.', ['It\'s at the south end of the main street, blocking the road to the river.'], null],
    ['boss_palace', ['Did the lion move? The Catfish King has seized the River God\'s palace under the river island.'], 'Next stop: the Sunken Palace in Redsand River.', ['From the south bank, wade the shoal to the island.', 'A big cracked rock blocks the island\'s stairs. Your Thunder Bomb should help.', 'But the river sweeps things away. Think about where to put it.'], ['That catfish swallows anything. Thick, slippery hide, too...', 'Maybe you could feed it something "hard to digest."']],
    ['boss_lavacave', ['You even beat the Catfish King! The river runs clear at last.', 'The next shard is in Blazing Valley, west of Redsand River. There\'s lava everywhere, so be careful.'], 'Next stop: the Lava Cavern in Blazing Valley.', ['There\'s a switch post across the valley\'s lava river.', 'Your Extending Staff should reach it.'], ['The Fire Crow King lives there, wrapped in flame. Weapons don\'t hurt it...', 'The Water Dragon Pearl might put it out.']],
    ['boss_icepalace', ['You even beat the Fire Crow King!', 'West of the valley is Frost Ridge. Evil stirs in its Crystal Palace.'], 'Next stop: the Crystal Palace on Frost Ridge.', ['The mountain path is past a lava gap in west Blazing Valley.', 'With the Cloud Boots, you can jump it.'], ['The Frost Wolf lives there, clad in armor of ice...', 'The Fire Gourd\'s flames might melt it.', 'It charges around blindly. The pillars may come in handy.']],
    ['boss_tomb', ['You even beat the Frost Wolf!', 'Next is Graveyard Hill, east of the river. It\'s pitch-dark at night, and there\'s an old tomb.'], 'Next stop: the Ancient Tomb on Graveyard Hill.', ['Rocks are blocking the way to Graveyard Hill. Since when do rocks grow leaves on their heads? Try the Demon Mirror on them.', 'A stone slab seals the tomb. Light the candles on both sides with your Fire Gourd.', 'If something snatches the flame away, don\'t panic. In a pitch-dark graveyard, a light is easy to spot.'], ['The Jiangshi General fears light and snuffs out every candle.', 'Fight it in the candlelight. If they go out, relight them with the Fire Gourd.']],
    ['boss_sandcity', ['You even beat the Jiangshi General!', 'West of town is the Mirage Desert. They say an old city lies under the sand.'], 'Next stop: the Sunken City under Mirage Desert.', ['Two stone guardians in the canyon blast back anyone they see. The Shadow Cloak will hide you from them.', 'The city is under the biggest quicksand whirlpool, in the northwest. Let yourself sink in.'], ['The Scorpion Queen is all hard shell except for her tail.', 'Her sting is fast and fierce, but if it misses, her tail gets stuck in the sand.']],
    ['boss_tower', ['You even beat the Scorpion Queen!', 'North of Misty Forest is Thunder Mountain. Thunder Tower booms all day up there. Something\'s off.'], 'Next stop: Thunder Tower on Thunder Mountain.', ['Gales blow at the pass, but the Wind Pearl will protect you.', 'A thunder gate locks the tower. Charge the lightning rods to open it... Stand by a rod and it\'ll draw the bolts.'], ['When the Thunder Drummer beats its drums, lightning strikes.', 'The rods up top glow blue when charged. And that beast never looks where it\'s going...']],
    ['boss_bogcave', ['You even beat the Thunder Drummer!', 'East of Misty Forest is Shadow Swamp, all fog and poison bogs.'], 'Next stop: the Miasma Cave in Shadow Swamp.', ['Two poison bogs at the entrance are too wide to walk. Dash over on the Wind-Fire Wheels.', 'Fog too thick? One wave of the Palm-Leaf Fan clears it.'], ['The Toad King soaks in poison. Its thick, slick hide shrugs off every hit.', 'First, wash that poison away with the Purity Vase.']],
    ['boss_gearworks', ['You even beat the Toad King!', 'West of the desert is Clockwork City. Its machines still run on their own to this day.'], 'Next stop: the Gearworks in Clockwork City.', ['There\'s a toxic ditch. With the Antidote Pearl, you can cross it.', 'The conveyor belts outrun you. Dash up them on the Wind-Fire Wheels.', 'Two switches open the Gearworks door: one at the end of the north passage, one on an islet in the south pool.'], ['Weapons bounce off the Wooden General\'s armor.', 'Its punches are heavy and long. If a fist gets stuck in a wall, though, it won\'t come out easily...']],
    ['boss_cloudpalace', ['You even beat the Wooden General!', 'This dark aura... I know it. It came once before, long ago. It\'s the demon Lord Mirage, of the Cloud Palace. He took the pearl.', 'The palace is up in the sky. Be ready before you go!'], 'Last stop: the Cloud Palace above.', ['At the north edge of town is the Cloud Platform. Step on with the Somersault Cloud to fly up.', 'The cloud sea is full of gaps. Don\'t step into one!', 'Light both sky lamps to open the gate. One\'s on the east isle, one on the west.'], ['He raises all kinds of wards, makes clones, and gathers a huge ball of darkness...', 'Every treasure you\'ve found will come in handy.']]
  ];

  const MISSED = [
    ['boss_cellar', 'c_heart', 'There\'s a ring of big rocks in southeast Redsand. One is cracked.'], ['boss_palace', 'c_river_gold', 'Redsand\'s west isle has a switch. Hit it from the north bank with the Extending Staff.'],
    ['boss_lavacave', 'c_valley_heart', 'There\'s an island in Blazing Valley\'s lava lake. Try the Cloud Boots.'], ['boss_icepalace', 'c_frost_heart', 'A ring of rocks in southeast Frost Ridge looks too neat.'], ['boss_icepalace', 'c_frost_gold', 'There\'s something on the pond island in southwest Frost Ridge.'], ['boss_icepalace', 'c_river_isle', 'There\'s a sandbar in the middle of Redsand River. If the water froze...'], ['boss_icepalace', 'c_grave_gold', 'A cracked rock blocks a stone hut in southwest Graveyard Hill.'],
    ['boss_tomb', 'c_grave_heart', 'There\'s dark mist in southeast Graveyard Hill. The Everlight Lamp can clear it.'], ['boss_tomb', 'c_forest_gold', 'There\'s dark mist in northeast Misty Forest too. Use the Everlight Lamp.'],
    ['boss_sandcity', 'c_desert_heart', 'A small shrine is half buried in the north desert. Blow the sand away with the Palm-Leaf Fan.'], ['boss_sandcity', 'c_desert_gold', 'There\'s a sandbar in the desert\'s southwest quicksand.'], ['boss_sandcity', 'c_mount_gold', 'A big cracked rock blocks a cave in northwest Thunder Mountain.'],
    ['boss_tower', 'c_mount_heart', 'At the Thunder God Shrine, northeast on Thunder Mountain, charge all three rods.'], ['boss_bogcave', 'c_swamp_heart', 'The Purity Vase can clear the miasma in southeast Shadow Swamp.'], ['boss_bogcave', 'c_grave_toxic', 'The Purity Vase can clear the miasma in south Graveyard Hill, too.'],
    ['boss_gearworks', 'c_gear_heart', 'Blade wheels block a yard in northeast Clockwork City. The Cosmic Ring can jam them.'], ['boss_gearworks', 'c_gear_gold', 'A ring of spikes surrounds a chest in southwest Clockwork City.'], ['boss_gearworks', 'c_sky_heart', 'There\'s a chest on a small isle in southwest Cloudsea Path.']
  ];
  function tudiMiss() {
    const f = st.flags, all = MISSED.filter(q => f[q[0]] && !f[q[1]]), k = all.length > 2 ? (st.missI || 0) % all.length : 0;
    return [all.concat(all).slice(k, k + Math.min(2, all.length)), k];
  }

  function tudiFresh() { const f = st.flags, n = BOSSES.filter(([b]) => f[b]).length, y = n > (f.tudiHeal || 0); if (y) f.tudiHeal = n; return y; }
  const TUDI_BYE = 'Take care out there! When you\'re worn out, rest at the inn.';
  function tudiAfter() {
    const [miss, k] = tudiMiss(); if (!miss.length) return say(['What a bright sky! I can\'t stop looking at it.', TUDI_BYE]);
    ask(['What a bright sky! I can\'t stop looking at it. Anything you\'d like to know?'], i => { if (i) { st.missI = k + 2; say(['Let me think...', ...miss.map(q => q[2])]); } else say([TUDI_BYE]); }, ['Just saying hello', 'What did I miss?']);
  }

  function praise(g) { const i = BOSSES.findIndex(q => q[0] === g[0]), last = BOSSES.find(q => q[0] === st.flags.lastBoss); return i < 1 || !last || last[0] === BOSSES[i - 1][0] || !g[1][0].includes(BOSSES[i - 1][1]) ? g[1] : [`You even beat the ${last[1]}!`, ...(g[1].length > 1 ? g[1].slice(1) : [])]; }
  function tudiGuide() {
    const f = st.flags, g = GUIDE.find(q => !f[q[0]]); if (!g) return; const fresh = tudiFresh();
    if (f.tudiSaid !== g[0]) { f.tudiSaid = g[0]; const pearl = g[0] === 'boss_cloudpalace' && shardCount() >= 9 ? ['All nine shards are back! Look, the Cloud Pearl is whole again.', 'Its light points straight up. That\'s where the black cloud comes from!'] : []; return say([...pearl, ...praise(g), fresh ? 'Well done out there. I\'ve healed you up. If you lose your way, come back and ask me.' : 'If you lose your way, come back and ask me.'], fresh ? healAll : null); }
    const [miss, k] = tudiMiss(), opt = [['Just saying hello', null], ['How do I get there?', g[3]]]; if (g[4]) opt.push(['What demon is there?', g[4]]); if (miss.length) opt.push(['What did I miss?', ['Let me think...', ...miss.map(q => q[2])]]);
    if (fresh) healAll();
    ask([...(fresh ? ['Well done out there. I\'ve healed you up.'] : []), g[2] + ' Anything you\'d like to know?'], i => { if (opt[i][0] === 'What did I miss?') st.missI = k + 2; if (opt[i][1]) say(opt[i][1]); else say([TUDI_BYE]); }, opt.map(q => q[0]));
  }
  const TALK = {
    tudi() {
      const f = st.flags, stage = BOSSES.filter(([b]) => f[b]).length;
      if (stage > (f.tudiGift || 0) && st.p.gourds.includes('e')) st.talkThen = () => tudiGift(stage);
      if (!f.met) { f.met = true; tudiFresh(); say([byHero('You came at just the right time! I\'m the Earth God. With that golden headband, you must be quite the fighter. You\'ve seen that black cloud, yes?', 'You came at just the right time! I\'m the Earth God. You have a dragon\'s air, miss. No ordinary girl, surely. You\'ve seen that black cloud, yes?'), 'Over half a year ago, a demon in that cloud stole the Cloud Pearl, the treasure in our square that protects Yunlai. It broke into nine shards.', 'The shards scattered far and wide, and the monsters that found them turned savage. Defeat them, and the shards will fly back to the pedestal in the square.', byHero('＠Ha! So they\'re just small fry showing off with their shards. Don\'t worry, Grandpa. I\'ll get all nine back!', '＠I understand, Earth God. I\'ll bring back all nine shards, one by one.'), 'Water monsters roam Redsand River to the south, so a stone lion has sealed the road there.', 'The lion moves only for my token. Sadly, a Wisp stole it and hid it deep in a cellar under the Misty Bamboo Forest, to the east.', 'They say thick grass hides the cellar\'s entrance. Here, let me heal you up first! If you lose your way, come back and ask me.'], healAll); f.tudiSaid = 'token'; }
      else if (f.boss_cloudpalace && f.tudiEnd) tudiAfter();
      else if (f.boss_cloudpalace) { f.tudiEnd = true; tudiFresh(); say(['You defeated Lord Mirage! The black cloud is gone, the Cloud Pearl shines in the square again, and Yunlai is at peace at last.', 'On behalf of everyone in Yunlai, thank you. Come back and visit us!', byHero('＠Heh heh, piece of cake! If any more monsters act up, just give me a shout!', '＠I\'m just glad I could help everyone. Please take care of yourself, Earth God.'), 'There, good as new.'], healAll); }
      else tudiGuide();
    },
    merchant() {
      const f = st.flags; if (!f.metShop) { f.metShop = true; say(['Welcome to the Yunlai General Store! We have everything you need for the road.', 'Take your pick. Short on silver? Try a few bounties from the board in town first.'], openShop); } else if (lateShop() && !f.shopNew) { f.shopNew = true; say(['Good timing, friend! We just got some swing dyes. Rub one on your weapon and your swings change color.', 'One more thing. Folks here want to plant flowers and hang lanterns, but we\'re short on silver. If you have some to spare, take a look.'], openShop); } else openShop();
    },
    innkeeper() {
      const p = st.p, free = st.flags.s_letter === 2, fee = free ? 0 : 10;
      ask([free ? 'You\'re back! I kept your room, and the quilt\'s fresh from the sun. I\'ll restore your health and magic, and you can save your progress too. Staying the night?' : 'You must be tired, friend! It\'s 10 silver a night. I\'ll restore your health and magic, and you can save your progress too. Staying?'], c => {
        if (c === 2) { say(['All right. Come back anytime!']); return; }
        if (c === 1) { say(['Sure, let me record your progress. Choose a save slot.'], () => { openSlots('save'); }); return; }
        if (p.money < fee) { say(['Oh dear, you seem to be short on silver...']); return; }
        p.money -= fee; startFade(() => { healAll(); say(['(You slept till morning and feel great!)', 'Save your progress? Choose a save slot.'], () => { openSlots('save'); }, { who: 'innkeeper' }); });
      }, [free ? 'Stay the night (free)' : 'Stay the night (10 silver)', 'Just save', 'No thanks']);
    },
    villager() {
      const n = shardCount(), f = st.flags;
      const talk = f.boss_cloudpalace ? 'The black cloud is gone! I haven\'t seen a sky this blue in ages. And the Cloud Pearl is shining again. We all want to thank you.' : n >= 9 ? 'The Cloud Pearl is whole! But that black cloud is still up there... I\'m worried.' : n >= 5 ? `The Cloud Pearl gets brighter every day (${n}/9). Everyone says it's all thanks to you!` : n >= 1 ? `I hear you brought back a Cloud Pearl shard? The pearl really is glowing again (${n}/9)!` : 'Ever since the Cloud Pearl was stolen, that black cloud won\'t leave, and the monsters get meaner...';
      say([talk, ...(n >= 1 && n < 9 ? [byHero('You look so cool twirling that staff! The kids in town have all been copying you with bamboo poles.', 'You\'re so good with that sword, miss! The girls in town all want to learn now.')] : []), ...(f.fix_arch ? ['You paid for that new archway to the south, right? I stop to admire it every time I go out.'] : f.fix_flower ? ['The flowers in the square look lovely! I water them every morning.'] : []), 'The sign in the square shows what\'s nearby. Check it if you get lost.', ...G.quests.news(), 'If you\'re itching for some fun, try the Archery Hall on the slope northwest of the square. And the Old Fisherman by the southeast pond loves to talk fishing.']);
    },
    fisher() {
      const f = st.flags, p = st.p, kinds = Object.keys(G.fish), n = Object.keys(f.book || {}).length;
      if (!f.rod) {
        f.rod = true; snd('get');
        say([`Old Fisherman: ${byHero('Young man', 'Young lady')}, you look like you have time to spare. Care to try fishing? Here, take this old bamboo rod.`, 'You got the Bamboo Rod!', 'Face the water and press {fish} to cast. When the float plunges and a "!" pops up over your head, press {act} right away.', 'Then hold {act} to reel in. A struggling fish pulls the line tight. If the tension gets too high, let go or the line will snap.', 'The pond and Redsand River to the south have different fish. I\'ll buy whatever you catch.']);
        return;
      }
      const after = () => {
        const all = kinds.every(k => (f.book || {})[k]);
        if (baseFish().every(k => (f.book || {})[k]) && !f.goldHook) {
          f.goldHook = true; snd('great');
          say(['You\'ve caught every kind of fish around here! I\'m impressed.', 'Take this Golden Hook. Fish bite more easily, rare ones show up more often, and your line won\'t snap so easily.', 'Oh, and I hear there are fish in Frost Ridge\'s cold pool and Clockwork City\'s canals. I\'ve never seen those myself.']);
        } else if (all && !f.fishMaster) {
          f.fishMaster = true; p.money += 200; snd('great');
          say([`You've caught all ${kinds.length} kinds of fish! I've fished all my life and never seen a basket so complete.`, 'From today on, you\'re Yunlai\'s "Master Angler"! Here\'s 200 silver, a little something from me.', 'Received 200 silver!']);
        } else {
          const tips = ['The Redscale Carp in Redsand River is mighty strong. Be patient, and let go when it struggles.', 'Koi are rare. You often have to wait a good while for a bite.', 'If the float just twitches, it\'s only nibbling. Don\'t pull yet.', 'Someone once fished a straw sandal out of that pond. Ha ha!', 'Fish love to bite in the rain, and rare ones show up more. They say one kind in the pond only comes out when it rains.',
            f.boss_palace ? 'With the Catfish King gone, the fish are back in Redsand River. I hear someone saw a catfish with golden whiskers...' : 'Redsand River\'s been uneasy lately. A big shadow down there keeps snatching people\'s catches.',
            'Frost Ridge\'s cold pool and Clockwork City\'s canals have fish too. I\'ve never seen those myself.', 'Someone from the caravan told me there\'s a desert lake with glowing fish. Fishing in a desert? I figured they\'d had too much sun.'];
          say([`Fish found: ${n}/${kinds.length}. Press {esc} to open the menu and see your Fish Log.`, tips[Math.floor(Math.random() * tips.length)]]);
        }
      };
      let cnt = 0, val = 0; for (const k in p.basket) { cnt += p.basket[k]; val += p.basket[k] * G.fish[k].val; }
      if (!cnt) return after();
      ask([`That's ${cnt} in your basket. I'll give you ${val} silver for the lot. Deal?`], c => {
        if (c) return after();
        p.money += val; p.basket = {}; snd('buy');
        say([`Deal! Here's ${val} silver.`], after);
      }, [`Sell (${val} silver)`, 'Not now']);
    },


    soupaunt() {
      const p = st.p, f = st.flags, first = !f.metSoup, free = f.s_ginger === 2; f.metSoup = true;
      const k = Object.keys(p.basket).filter(q => p.basket[q] > 0 && q !== 'sandal' && q !== 'camelbell').sort((a, b) => G.fish[a].val - G.fish[b].val)[0], pick = [free ? 'Have a bowl (free)' : 'Have a bowl (5 silver)'].concat(k && !free ? `Trade a ${G.fish[k].name}` : [], 'No thanks');
      const serve = s => { p.hp = p.maxHp; snd('heal'); fx_(p.x, p.y - 14, 'spark'); say(['(Gulp, gulp... The hot fish soup warms you all the way down to your belly.)', 'Your health is fully restored!', s]); };
      ask(free ? ['There you are! Today\'s soup has plenty of ginger.', 'Your money\'s no good here, remember? Have a bowl?'] : [first ? 'Oh my, a new face! Come a long way? This fish soup\'s been simmering since before dawn. One bowl and you\'ll forget you were ever tired.' : f.boss_palace ? 'With the Catfish King gone, the water\'s clear, the fish are fresh, and today\'s soup is so sweet!' : 'Back again? Sit, sit! The soup\'s nice and hot.', '5 silver a bowl, and it restores all your health. Got a fish on you? I\'ll take that instead!'], c => {
        if (c === pick.length - 1) return say(['Come back when you\'re hungry, then!']);
        if (p.hp >= p.maxHp) return say(['Look at those rosy cheeks! Save your appetite and come back when you\'re tired.']);
        if (c === 1 && !free) { p.basket[k]--; if (!p.basket[k]) delete p.basket[k]; snd('buy'); return serve(`What a fresh ${G.fish[k].name}! Straight into the pot!`); }
        if (!free && p.money < 5) { snd('no'); return say(['Short on silver? Don\'t worry. Catch me a fish at the dock and I\'ll still pour you a bowl.']); }
        if (!free) { p.money -= 5; snd('buy'); } serve('Take care on the road!');
      }, pick);
    },
    boatwright() {
      const f = st.flags;
      say(f.boss_palace ? ['The river\'s peaceful at last! Every boat in the village is out fishing, and I\'m booked solid with repairs.', byHero('So you\'re the one who walloped that big catfish? Nice work! If you ever want to build boats, come see me!', 'So you walloped that big catfish in the palace, miss? Well, looks can be deceiving!'), 'Once this new boat\'s done, I want to ride the river all the way down and see what\'s at the end.']
        : ['I\'ve only nailed half this boat\'s ribs. Sigh... I wouldn\'t dare launch it anyway.', 'The riverbed\'s restless lately. When that big catfish in the palace rolls over, the waves top the roofs. We\'ve lost three boats already.', 'See the big cracked rock on the river island? The stairs to the Sunken Palace are under it. If only something could blow it open...']);
    },

    fishkid() {
      const f = st.flags, p = st.p, has = p.basket.catfish > 0;
      if (f.kidFish) return say([f.boss_palace ? 'I keep the big catfish in my water jar. He\'s not mean anymore! He even blows bubbles for me!' : 'Hee hee, the big catfish lives in my water jar. I talk to him every day!', 'When I grow up, I\'m gonna catch a fish taller than me!']);
      if (!has) f.s_catfish = f.s_catfish || 1;
      if (!has) return say(['Look, look! I caught this one all by myself!', 'But I really wanna see a big catfish, with the long whiskers. Grandpa says they bite here at the dock. I\'ve waited days and days...', 'If you catch one, can you show me? I\'ve saved up lots of coppers!']);
      ask(['Whoa! In your basket... that\'s a Big Catfish! Its whiskers are so long!', 'Can I have it? I\'ll give you all the coppers I saved!'], y => {
        if (!y) return say(['Okay... But if you change your mind, come find me!']);
        f.kidFish = true; f.s_catfish = 2; if (!--p.basket.catfish) delete p.basket.catfish; p.money += 40; snd('get'); say(['Yay! I\'m gonna keep it in my water jar!', 'Received 40 silver!']);
      });
    },
    owner() {
      const best = st.flags.slingBest || {}, done = SLING.filter(L => best[L.key]).map(L => `「${L.name}」`);
      ask(['Welcome to the Archery Hall! Three ways to play: Novice has slow lanterns and four arrows. Veteran is the classic game. Sharpshooter is fast and tricky, but pays the most.', ...(st.flags.slingBit ? [] : ['Hit all three on Veteran or Sharpshooter for the first time, and you win a Peach Shard too!']),
        (done.length === 3 ? 'You\'ve aced all three levels. What an eye!' : done.length ? `You've already aced ${done.join('')}.` : '') + ' Which one will it be, friend?'], c => {
        if (c === 3) return say(['Come again soon.']);
        const L = SLING[c]; if (st.p.money < L.cost) return say(['You don\'t have enough silver, friend.']);
        st.p.money -= L.cost; startMini(c);
      }, SLING.map(L => `${L.name} (${L.cost} silver, ${L.pay} per lantern)`).concat('No thanks'));
    }
  };

  function hold(name, pages) { st.hold = name; say(pages, () => { st.hold = null; }); }
  function giveItem(id) { const p = st.p; if (!p.items.includes(id)) p.items.push(id); p.item = id; }



  const PEACH_CHESTS = ['c_heart', 'c_valley_heart', 'c_frost_heart', 'c_grave_heart', 'c_desert_heart', 'c_mount_heart', 'c_swamp_heart', 'c_gear_heart', 'c_sky_heart', 'c_cp_heart'];
  const heartMax = () => 8 + 2 * (BOSSES.filter(([b]) => b !== 'boss_cloudpalace' && st.flags['pk_peach_' + b.slice(5)]).length + Math.floor((st.flags.pbits || 0) / 4));
  function getPeachBit() {
    const f = st.flags; f.pbits = (f.pbits || 0) + 1; const n = f.pbits % 4;
    if (n === 0) return eatPeach('Four Peach Shards joined into an Immortal Peach!');
    snd('get');
    hold('peachBit', ['You got a Peach Shard!', `Find ${4 - n} more to make an Immortal Peach (one more max heart).`]);
  }


  function getGourd(first) {
    const p = st.p; p.gourds.push('r'); snd('get');

    hold('gourdR', p.gourds.length > 1 ? [first, `It's full of Red Spring Water. (Gourd bottles: ${p.gourds.length})`] : [first, 'It\'s full of Red Spring Water. Press {red} to drink it and refill all health. Press {green} to drink Blue Spring Water and refill all magic.', 'Once it\'s empty, buy more spring water at Yunlai\'s general store.']);
  }
  function drinkGourd(p, c) {
    const i = p.gourds.indexOf(c), full = c === 'r' ? p.hp >= p.maxHp : p.mp >= 100;
    if (i < 0 || full) { snd('no'); toast(i < 0 ? (c === 'r' ? 'You have no Red Spring Water.' : 'You have no Blue Spring Water.') : c === 'r' ? 'Your health is already full.' : 'Your magic is already full.', 1.2); return; }
    p.gourds[i] = 'e'; if (c === 'r') p.hp = p.maxHp; else p.mp = 100;
    snd('drink'); fx_(p.x, p.y - 12, 'spark'); st.quaff = { c, until: st.t + 0.9 };
  }
  function eatPeach(first) { const p = st.p; p.maxHp += 2; p.hp = p.maxHp; snd('great'); hold('peach', [first || 'You got an Immortal Peach!', 'Your max health went up by one heart, and you\'re fully healed.']); }
  const peachPick = (x, y) => ({ type: 'pick', kind: 'peach', x, y, life: 99999, t: 0, pid: 'pk_peach_' + st.map });
  function openChest(e) {
    const f = st.flags, kk = 'keys_' + st.map;
    e.open = true; f[e.id] = true; snd('chest');
    if (e.item === 'token') { f.token = true; hold('token', ['You got the Earth God\'s Token!', 'Show it to the stone lion south of Yunlai.']); }
    if (e.item === 'peachbit') getPeachBit();
    if (e.item === 'gourd') getGourd('You got a Gourd Bottle!');
    if (e.item === 'windpearl') { f.windpearl = true; hold('itemPearl', ['You got the Wind Pearl!', 'Carry it, and no gale can push you around.', '...Not even the stone guardians\' sandstorm.']); }
    if (e.item === 'poisonpearl') { f.poisonpearl = true; hold('itemPearlG', ['You got the Antidote Pearl!', 'Carry it, and poison can\'t hurt you. You can even walk right through poison bogs.']); }
    if (e.item === 'wheel') { f.wheel = true; hold('itemWheel', ['You got the Wind-Fire Wheels!', 'No need to equip this treasure. Press {dash} anytime to dash ahead on the Wind-Fire Wheels.', 'Monsters can\'t touch you as you dash, and you\'ll knock them aside. You can cross lava, quicksand, and bogs too.']); }
    if (e.item === 'jindou') { f.jindou = true; hold('itemJindou', ['You got the Somersault Cloud!', 'One flip, and you can ride it into the sky.', 'They say the Cloud Palace is right above Yunlai Town...'] ); }
    if (e.item === 'money') { st.p.money += e.amount; hold('coin', [`You got ${e.amount} silver!`]); }
    if (e.item === 'key') { const first = !Object.keys(f).some(k => k.startsWith('keys_')); f[kk] = (f[kk] || 0) + 1; hold('key', ['You got a small key!'].concat(first ? ['It opens one locked door in this dungeon.'] : [])); }

    if (e.item === 'dmap') { const first = !Object.keys(f).some(k => k.startsWith('dmap_')); f['dmap_' + st.map] = true; hold('dmap', ['You got this dungeon\'s Map!'].concat(first ? ['Press {esc} to open the menu. "Map" shows every room in the dungeon, even ones you haven\'t visited yet.'] : [])); }
    if (e.item === 'compass') { const first = !Object.keys(f).some(k => k.startsWith('cmp_')); f['cmp_' + st.map] = true; hold('compass', ['You got this dungeon\'s Compass!'].concat(first ? ['Your map now shows the boss room and any rooms with unopened chests (◆).'] : [])); }
    if (e.item === 'bigkey') { const first = !Object.keys(f).some(k => k.startsWith('bk_')); f['bk_' + st.map] = true; hold('bigkey', ['You got the Big Key!'].concat(first ? ['It opens the great door deep in this dungeon.'] : [])); }
    if (ITEMS[e.item]) { const it = ITEMS[e.item]; giveItem(e.item); hold(it.icon, [`You got the ${it.name}!`, it.desc, 'Press {esc} to open the menu. You can switch your equipped item under "Items".']); }
  }


  function tryDoor(quiet) {
    const p = st.p, D = DIRS[p.dir], tx = Math.floor((p.x + D[0] * 10) / T), ty = Math.floor((p.y - 4 + D[1] * 10) / T), c = tileAt(tx, ty), f = st.flags, kk = 'keys_' + st.map;
    if (c !== 'n' && c !== 'N') return false;
    if (c === 'n' && (f[kk] || 0) > 0) { f[kk]--; openDoor(tx, ty, c); }
    else if (c === 'N' && f['bk_' + st.map]) openDoor(tx, ty, c);
    else { const msg = c === 'n' ? 'It\'s locked. You need a small key.' : 'What a grand door... Only the Big Key will open it.'; if (!quiet || !st.toast || st.toast.s !== msg) toast(msg); if (!quiet) snd('locked'); }
    return true;
  }
  function openDoor(tx, ty, c) {
    const todo = [[tx, ty]];
    while (todo.length) {
      const [x, y] = todo.pop(); if (tileAt(x, y) !== c) continue;
      st.grid[y][x] = 'k'; st.flags['dr_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 10, 'puff');
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    snd('unlock');
    toast(c === 'N' ? 'The great door slowly opens...' : 'The door opened!');
  }

  function breakPot(o) {
    if (o.grey) { if (!o.tink || st.t - o.tink > 0.3) { o.tink = st.t; snd('clang', 1.2, 0.6); fx_(o.x, o.y - 8, 'spark'); } return; }
    o.dead = true; fx_(o.x, o.y - 6, 'shard'); snd('pot');
    if (o.key && !st.flags['pk_' + o.key]) st.ents.push({ type: 'pick', kind: 'key', x: o.x, y: o.y, life: 99999, t: 0, pid: 'pk_' + o.key });
    else if (o.give) st.ents.push({ type: 'pick', kind: o.give, x: o.x, y: o.y, life: 99999, t: 0 });
    else drop(o.x, o.y, false);
  }
  function hitPots(cx, cy, r, round) { for (const o of st.ents) if (o.pot && !o.dead && (round ? Math.hypot(o.x - cx, o.y - 7 - cy) < r : Math.abs(o.x - cx) < r && Math.abs(o.y - 7 - cy) < r)) breakPot(o); }
  function tryInteract() {
    const p = st.p, D = DIRS[p.dir], fx = p.x + D[0] * 14, fy = p.y - 4 + D[1] * 14;

    const ftx = Math.floor(fx / T), fty = Math.floor(fy / T), fT = tiles[tileAt(ftx, fty)], gap = fT && (fT.water || fT.lava || fT.deep || fT.fall);

    const blockedTo = o => {
      const ax = p.x, ay = p.y - 4, bx2 = o.x, by2 = o.y - 4, otx = Math.floor(bx2 / T), oty = Math.floor(by2 / T), ptx = Math.floor(ax / T), pty = Math.floor(ay / T);
      for (let i = 1; i < 8; i++) {
        const x = ax + (bx2 - ax) * i / 8, y = ay + (by2 - ay) * i / 8, tx = Math.floor(x / T), ty = Math.floor(y / T);
        if (!((tx === otx && ty === oty) || (tx === ptx && ty === pty))) { const c = tiles[tileAt(tx, ty)]; if (!c || c.solid || c.water || c.lava || c.deep || c.fall) return true; }
        if (st.ents.some(q => q !== o && q.solid && !q.hidden && !q.dead && !q.under && !q.enemy && Math.abs(q.x - x) < 6 && Math.abs(q.y - 4 - y) < 6)) return true;
      }
      return false;
    };
    for (const o of st.ents) {
      if (!o.solid || o.hidden || Math.abs(fx - o.x) > 11 || Math.abs(fy - (o.y - 4)) > 11) continue;
      if (gap && (Math.floor(o.x / T) !== ftx || Math.floor((o.y - 4) / T) !== fty)) continue;
      if (blockedTo(o)) continue;
      if ((QSOLID[o.type] || G.quests.GUEST[o.id]) && G.quests.use(o)) return true;
      if (o.type === 'npc') { talkTo(o.id); return true; }
      if (o.type === 'lamb') { G.games.lambTalk(); return true; }
      if (o.type === 'sign') { say([(typeof o.text === 'function' ? o.text(st.flags) : o.text).join('\n'), ...(o.more || [])]); return true; }
      if (o.type === 'chest') { if (o.open) return false; openChest(o); return true; }
      if (o.type === 'cloudpad') { cloudFly(o); return true; }
      if (o.type === 'board') { openBoard(); return true; }
      if (o.type === 'spring') { drinkSpring(o); return true; }
      if (o.type === 'altar') { const n = shardCount(); say(['The pedestal of Yunlai\'s treasure, the Cloud Pearl.', n >= 9 ? 'All nine shards are back. The Cloud Pearl is whole, glowing gold.' : `Shards glowing in the pearl: ${n}/9. Still missing: ${9 - n}...`]); return true; }
    }
    const fc = tileAt(Math.floor(fx / T), Math.floor(fy / T));
    if (fc === 'c' || (fc && tiles[fc].counter)) {
      const gx = p.x + D[0] * 30, gy = p.y - 4 + D[1] * 30;
      for (const o of st.ents) if (o.type === 'npc' && Math.abs(gx - o.x) <= 11 && Math.abs(gy - (o.y - 4)) <= 11) { talkTo(o.id); return true; }
    }
    if (tryDoor(false)) return true;
    if (fc === 'X') {
      if (st.flags.token) { say(['The token glows gold. The stone lion slowly moves aside!'], () => { st.flags.gateOpen = true; for (let y = 0; y < st.mh; y++) for (let x = 0; x < st.mw; x++) if (st.grid[y][x] === 'X') { st.grid[y][x] = '_'; fx_(x * T + 8, y * T + 10, 'puff'); } snd('crumble'); }); }
      else say(['The stone lion blocks the way, glaring at you without moving.', 'It seems you need the Earth God\'s Token to pass.']);
      return true;
    }
    return G.folk.pat(fx, fy);
  }


  function cloudFly(o) {
    if (o.warp) {
      snd('cloud'); fx_(st.p.x, st.p.y - 4, 'puff');
      startFade(() => { warpTo(o.warp[0], o.warp[1], o.warp[2]); if (o.msg) toast(o.msg, 2.4); }); return;
    }
    if (o.to === 'skyway' && !st.flags.jindou) { say(['A round stone platform carved with clouds: the Cloud Platform.', 'You look up and see only layer upon layer of clouds...', 'If only you had something that could fly you up there.']); return; }
    say([o.to === 'skyway' ? 'You step on and leap. The Somersault Cloud sweeps you into the sky!' : 'You ride the Somersault Cloud back to Yunlai Town.'], () => {
      snd('cloud'); fx_(st.p.x, st.p.y - 4, 'puff');
      startFade(() => { loadMap(o.to, o.tx, o.ty, o.dir); autoSave(); });
    });
  }


  function fx_(x, y, kind, life) { st.ents.push({ type: 'fx', kind, x, y, t: 0, life: life || 0.45 }); }

  function chips(e, n, sp, up) {
    let cols = e.cols; if (!cols) { const im = e.im0, d = im && im.getContext && im.width > 8 ? G.paintRaw(im).data : null; cols = []; for (let i = 0; d && i < 400 && cols.length < 8; i++) { const q = (Math.random() * d.length / 4 | 0) * 4, l = d[q] + d[q + 1] + d[q + 2]; if (d[q + 3] > 200 && l > 150) cols.push(`rgb(${d[q]},${d[q + 1]},${d[q + 2]})`); } if (!cols.length) cols = ['#d8d8e8', '#8a8aa8']; e.cols = cols; }
    const parts = Array.from({ length: n }, () => { const a = Math.random() * 6.283, v = (0.4 + Math.random() * 0.8) * sp; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, vz: 45 + Math.random() * up, r: 0.8 + Math.random() * 1.6, c: cols[Math.random() * cols.length | 0] }; });
    st.ents.push({ type: 'fx', kind: 'chips', x: e.x, y: e.y, t: 0, life: 0.75, parts });
  }

  function fall_(e) { if (!e.fake && !e.boss && G.beasts.hasE(e)) st.ents.push({ type: 'fx', kind: 'corpse', who: e.type === 'kitpart' ? 'kitpart' + e.part : e.type, dir: G.beasts.dirOf(e), x: e.x, y: e.y, t: 0, life: 1 }); }
  function hitFx(e, big) { st.ents.push({ type: 'fx', kind: 'hitspark', x: e.x, y: e.y - (e.boss ? 20 : 9), t: 0, life: 0.2, a: Math.random() }); chips(e, big ? 16 : 6, big ? 75 : 45, big ? 130 : 90); if (big) fx_(e.x, e.y - 9, 'hitring', 0.45); }
  function drop(x, y, rich) {
    const r = Math.random(); let kind = null;




    if (rich) kind = r < 0.05 ? 'coin' : r < 0.19 ? 'hsmall' : r < 0.27 ? 'hpick' : r < 0.37 ? 'orb' : null;
    else kind = r < 0.05 ? 'coin' : r < 0.15 ? 'hsmall' : r < 0.2 ? 'hpick' : r < 0.26 ? 'orb' : null;
    if (kind) st.ents.push({ type: 'pick', kind, x, y, life: 8, t: 0 });
  }


  function marDodge(e, fx, fy) {
    const a0 = Math.atan2(e.y - fy, e.x - fx), b = e.bounds, free = (x, y) => !(b && (x < b[0] || x > b[2] || y < b[1] || y > b[3])) && canStand(e, x, y);
    for (const da of [0, 0.7, -0.7]) {
      const c = Math.cos(a0 + da), s = Math.sin(a0 + da);
      if (![8, 15, 22].every(r => free(e.x + c * r, e.y + s * r))) continue;
      e.state = 'yank'; e.st = 0; e.x0 = e.x; e.y0 = e.y; e.tx = e.x + c * 22; e.ty = e.y + s * 22; snd('string');
      if (!st.flags.mrhint) { st.flags.mrhint = true; toast('Its strings yank it away! Corner it first!', 2.8); }
      else if (st.p.items.includes('ring') && !st.flags.mrhint2) { st.flags.mrhint2 = true; toast('Cut its strings with the Cosmic Ring!', 2.4); }
      return true;
    }
    return false;
  }


  function mbFront(e, x, y) { const D = DIRS[e.dir], vx = x - e.x, vy = y - e.y, d = Math.hypot(vx, vy); return d > 2 && (D[0] * vx + D[1] * vy) / d > 0.5; }
  function mbTink(e) { const D = DIRS[e.dir]; if (!e.tink || st.t - e.tink > 0.2) { e.tink = st.t; fx_(e.x + D[0] * 8, e.y - 10 + D[1] * 4, 'spark'); snd('clang', 1.35, 0.7); } e.rf = 0.25; }
  function mbReflect(e, s) {
    s.friendly = false; s.vx = -s.vx; s.vy = -s.vy; if (s.dir != null) s.dir ^= 1; s.life = Math.max(s.life, 1.5); s.x += s.vx * 0.05; s.y += s.vy * 0.05; mbTink(e);
    if (!st.flags.mbhint2) { st.flags.mbhint2 = true; toast('The mirror bounced your attack right back!', 2.4); }
  }
  function tgSpit(e) {
    e.shade = false; e.state = 'spit'; e.st = 0; e.dazed = true; e.orb = { x: e.x + e.face * 10, y: e.y + 2, t: 0 };
    fx_(e.orb.x, e.orb.y - 16, 'flare'); snd('magic', 0.85);
    if (!st.flags.tghint3) { st.flags.tghint3 = true; toast('The Tiangou spat out the light! Hit it now!', 2.6); }
  }
  function marSlump(e) {
    e.state = 'slump'; e.st = 0; e.dazed = true; fx_(e.x, e.y - 24, 'spark'); snd('clatter');
    if (!st.flags.mrhint3) { st.flags.mrhint3 = true; toast('Strings cut! The Marionette is down. Get it!', 2.4); }
  }
  function damage(e, n, fromX, fromY, src) {
    if (e.corpse) { if (src === 'flame' || src === 'bomb' || src === 'flare') zombieBurn(e); return; }
    if (e.type === 'turret' && !e.up) return;
    const KEY = e.boss && bossKey(e, src);
    if (e.type === 'mistghost' && e.mist && (src === 'mirror' || src === 'flare')) mistReveal(e);
    if (e.type === 'stormlet' && src === 'thunder') return;
    if (e.type === 'bpart') { if (!(e.flash > 0)) partHit(e, n); return; }
    if ((e.flash > 0 && !KEY) || e.under || e.dying || e.mist) return;
    if (e.fake) { if (e.type === 'dclone' && !e.dead) demonPop(e); mirageVanish(e); return; }
    if ((e.mech || e.trick) && !e.boss) { const r = G.foes.hit(e, n, fromX, fromY, src); if (r === true) return; if (r != null) n = r; }
    if (e.type === 'mirrorboy' && src !== 'bomb' && src !== 'thunder' && fromX != null && mbFront(e, fromX, fromY)) {
      mbTink(e); if (!st.flags.mbhint) { st.flags.mbhint = true; toast('The mirror blocked it! Hit its side or back!', 2.6); }
      return;
    }
    if (e.type === 'tiangou' && e.shade) {
      if (!e.tink || st.t - e.tink > 0.3) { e.tink = st.t; fx_(e.x, e.y - 10, 'smoke', 0.35); snd('puff', 0.8); }
      if (!st.flags.tghint2) { st.flags.tghint2 = true; toast(st.p.items.includes('lamp') ? 'The Tiangou hides in the dark... Use the Everlight Lamp!' : 'The Tiangou hides in the dark, out of reach...', 2.8); }
      return;
    }
    if (e.type === 'marionette' && e.state !== 'slump' && e.state !== 'rise') {
      if (src === 'ring') { marSlump(e); return; }
      if (e.state === 'yank' || (!(e.ice > 0) && marDodge(e, fromX == null ? st.p.x : fromX, fromY == null ? st.p.y : fromY))) return;
    }
    if (e.type === 'tsoldier' && src !== 'bomb' && src !== 'thunder' && (fromX - e.x) * e.face > 2 && Math.abs(fromY - e.y) < 16) {
      if (!e.tink || st.t - e.tink > 0.25) { e.tink = st.t; fx_(e.x + e.face * 8, e.y - 10, 'spark'); snd('clang'); }
      if (!st.flags.tshint) { st.flags.tshint = true; toast('The gold shield blocked it! Hit its side or back!', 2.6); }
      return;
    }
    if (e.boss && (n = bossDefend(e, n, src)) <= 0) return;
    if (e.type === 'scorpion' && e.state !== 'flip' && src !== 'bomb' && src !== 'flame' && (fromX - e.x) * e.face > 2 && Math.abs(fromY - e.y) < 14) {
      if (!e.tink || st.t - e.tink > 0.25) { e.tink = st.t; fx_(e.x + e.face * 10, e.y - 8, 'spark'); snd('clang'); }
      if (!st.flags.schint) { st.flags.schint = true; toast('Its claws blocked it! Hit its side or back!', 2.6); }
      return;
    }
    if (e.type === 'guard' && !e.cracked) { guardHit(e, src); return; }
    if (e.boss && e.kind === 'crow' && e.state !== 'stun') { if (src === 'bolt') { crowDouse(e); return; } if (crowLit(e)) { crowSinge(e, n); return; } }
    if (src === 'flame' && (e.cold || e.undead)) n *= 2; if (src === 'iceShot' && e.hot) n = 3;
    if (src === 'iceShot' && !e.boss) { e.ice = 2.5; e.kt = 0; }
    if (src === 'ring' && e.mech && !e.boss) { e.jam = 2.5; e.kt = 0; fx_(e.x, e.y - 10, 'spark'); }
    if (src === 'pureShot' && e.poison) n = 3;
    if (e.eater && !e.n) n = Math.min(n, e.hp - 1);
    e.hp -= n; e.flash = e.boss ? 0.35 : 0.2; if (e.boss) fx_(e.x, e.y - 22, 'spark'); hitFx(e, e.hp <= 0 && !e.boss); snd(st.p.hero ? 'hitSword' : 'hitStaff'); hitStop(e.boss ? 0.07 : 0.045);
    if (e.boss) { if (e.hp <= 0) bossDown(e); return; }
    if (e.type === 'mirage') mirageHurt(e);
    if (!e.fixed) { const a = Math.atan2(e.y - fromY, e.x - fromX), kb = n >= 2 && src !== 'swing' && src !== 'crescent' ? 190 : 130; e.kvx = Math.cos(a) * kb; e.kvy = Math.sin(a) * kb; e.kt = 0.12; }
    if (e.hp <= 0 && e.type === 'mud' && src !== 'pureShot') { drop(e.x, e.y, false); mudSplit(e); return; }
    if (e.hp <= 0 && e.type === 'zombie' && !e.revived && src !== 'flame') {
      e.hp = 0; e.corpse = true; e.state = 'down'; e.st = 0; e.downT = 3.5; e.dash = 0; e.wind = 0; fx_(e.x, e.y - 6, 'puff'); snd('thud', 0.85, 1.3);
      if (!st.flags.zhint) { st.flags.zhint = true; toast('The Jiangshi fell... but it may rise again! Burn it!', 2.8); }
      return;
    }
    if (e.hp <= 0 && src === 'flame' && e.type === 'zombie') { zombieBurn(e); return; }
    if (e.hp <= 0 && (e.mech || e.trick) && G.foes.down(e)) return;
    if (e.eater && e.hp > 0 && e.hp <= 2 && !e.n) { eaterFlee(e, 1); return; }
    if (e.hp <= 0) { e.dead = true; if (e.eater) eaterBack(e); countKill(e); fall_(e); fx_(e.x, e.y - 10, 'bloom', 0.7); drop(e.x, e.y, true); snd('defeat'); hitStop(0.08); st.quake = Math.max(st.quake || 0, 0.08); }
  }

  function tryGate(p, dx, dy) {
    const g = st.ents.find(o => o.type === 'bargate' && !o.dead && (dx ? Math.abs(o.y - p.y) < 9 && (o.x - p.x) * dx > 0 && (o.x - p.x) * dx < 16 : Math.abs(o.x - p.x) < 9 && (o.y - p.y) * dy > 0 && (o.y - p.y) * dy < 14));
    if (!g) return false;
    const ok = g.from === 'n' ? dy > 0 : g.from === 's' ? dy < 0 : g.from === 'w' ? dx > 0 : dx < 0;
    if (ok) {
      g.dead = true; st.flags[g.gid] = true; fx_(g.x, g.y - 10, 'puff'); fx_(g.x, g.y - 4, 'rubble');
      snd('unbolt');
      toast(g.msg || 'You slid the bolt and opened the door! A handy shortcut from now on.', 2.6);
    } else { const msg = 'It\'s bolted from the other side.'; if (!st.toast || st.toast.s !== msg) { toast(msg, 2); snd('locked', 0.85); } }
    return true;
  }

  function pushBlock(p, dx, dy, dt) {
    const far = tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === '7' ? 19 : 0;
    const b = st.ents.find(o => o.type === 'block' && (dx ? Math.abs(o.y - p.y) < 7 && (o.x - p.x) * dx > 0 && (o.x - p.x) * dx < (far || 15) : Math.abs(o.x - p.x) < 7 && (o.y - p.y) * dy > 0 && (o.y - p.y) * dy < (far || 12)));
    if (!b) { p.pushT = 0; return false; }
    p.pushAt = st.t;
    if (b.mv) return true;
    if (st.flags[b.bid]) { p.pushT = 0; return true; }
    p.pushT = (p.pushT || 0) + dt; if (p.pushT < 0.3) return true; p.pushT = 0;
    const tx = Math.floor(b.x / T) + dx, ty = Math.floor(b.y / T) + dy;
    if (!blockFree(b, tx, ty)) { if (!b.bump || st.t - b.bump > 0.6) { b.bump = st.t; snd('thud', 1.2, 0.6); } return true; }
    if (b.key && !b.keyOut && !st.flags['pk_' + b.key]) { b.keyOut = true; st.ents.push({ type: 'pick', kind: 'key', x: b.x, y: b.y - 4, life: 99999, t: 0, pid: 'pk_' + b.key }); fx_(b.x, b.y - 6, 'spark'); toast('A small key was under the coffin!', 2.2); }
    b.mv = { x0: b.x, y0: b.y, x1: tx * T + 8, y1: ty * T + 14, t: 0, dx, dy }; snd('drag'); fx_(b.x - dx * 8, b.y - 2, 'puff');
    if (!st.flags.blkhint) { st.flags.blkhint = true; toast('The blocks move! Get stuck? Leave and come back.', 3); }
    return true;
  }
  function blockFree(b, tx, ty) {
    const c = tileAt(tx, ty), X = tx * T + 8, Y = ty * T + 14;
    if (!c || tiles[c].solid || tiles[c].grass || tiles[c].lava || tiles[c].tide || tiles[c].cool || tiles[c].quick || tiles[c].poison || tiles[c].deep || tiles[c].fall || tiles[c].phase || tiles[c].flow || 'uS'.includes(c)) return false;
    if (dun()) { const r = roomAt(b.x, b.y), lx = tx - r.rx * RW, ly = ty - r.ry * RH; if (lx < 1 || lx > RW - 2 || ly < 2 || ly > RH - 2) return false; }
    for (const o of st.ents) if (o !== b && !o.dead && !o.hidden && (o.solid || o.enemy) && !o.under && !o.ghost && Math.abs(o.x - X) < 12 && Math.abs(o.y - Y) < 12) return false;
    if (st.p && Math.abs(st.p.x - X) < 12 && Math.abs(st.p.y - Y) < 12) return false;
    return true;
  }



  function plateLoad(pl) {
    for (const b of st.ents) if (b.type === 'block' && !b.mv && Math.abs(b.x - pl.x) < 6 && Math.abs(b.y - pl.y) < 6) return 'block';
    if (G.foes.weight(pl)) return 'block';
    const p = st.p; if (!p.air && !p.leap && Math.abs(p.x - pl.x) < 8 && Math.abs(p.y - pl.y) < 8) return 'p';
    return null;
  }
  function updatePlates() {
    const d = G.maps[st.map], p = st.p; st.plOpen = st.plOpen || {};
    for (const pl of st.ents) { if (pl.type !== 'plate' || pl.lock) continue; const w = plateLoad(pl), was = pl.down; pl.w = w; pl.down = pl.heavy ? !!w : (pl.down || !!w); if (pl.down && !was) snd('plate'); else if (!pl.down && was) snd('plate', 1.4, 0.7); }
    d.plates.forEach((g, i) => {
      const key = 'pl_' + st.map + i, ps = g.need.map(([x, y]) => st.ents.find(o => o.type === 'plate' && o.tx === x && o.ty === y));
      if (st.flags[key]) { for (const o of ps) if (o) { o.down = true; o.lock = true; } return; }
      const all = ps.every(o => o && o.down), set = g.set || [];
      if (all && ps.every(o => !o.heavy || o.w === 'block')) {
        st.flags[key] = true; st.plOpen[i] = false; for (const o of ps) { o.lock = true; o.down = true; }
        const rk = rkey(roomAt(ps[0].x, ps[0].y)); for (const b of st.ents) if (b.type === 'block' && rkey(roomAt(b.x, b.y)) === rk) st.flags[b.bid] = [Math.floor(b.x / T), Math.floor(b.y / T)];
        for (const [x, y, c] of set) { st.grid[y][x] = c; fx_(x * T + 8, y * T + 8, 'puff'); }
        let chest = false; for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.plates === i) { e.hidden = false; unstick(); chest = true; fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'spark'); }
        snd('solve', 1, 1, 0.15);
        toast(g.msg || (chest ? 'Clunk! A chest appeared!' : 'Clunk! The stone gate opened!'), 2.4); if (set.length) st.quake = Math.max(st.quake || 0, 0.12);
        return;
      }
      if (all && !st.plOpen[i] && set.length) {
        st.plOpen[i] = true; for (const [x, y, c] of set) st.grid[y][x] = c; snd('gateUp');
        if (!st.flags.plhint) { st.flags.plhint = true; toast(g.hint || 'The stone gate opened... but it\'ll shut if you step off the red plate. Weigh it down with something heavy!', 3.2); }
      } else if (!all && st.plOpen[i]) {
        if (set.some(([x, y]) => Math.abs(p.x - (x * T + 8)) < 14 && Math.abs(p.y - 4 - (y * T + 8)) < 14)) return;
        st.plOpen[i] = false; for (const [x, y] of set) st.grid[y][x] = d.base[y][x]; snd('gate'); st.quake = Math.max(st.quake || 0, 0.08);
      }
    });
  }

  function mistReveal(e) { e.state = 'tired'; e.st = -0.6; e.mist = false; e.vis = 1; fx_(e.x, e.y - 12, 'puff'); }
  function hitStop(t) { st.hitstop = Math.max(st.hitstop || 0, t); }


  function guardHit(e, src) {
    if (src === 'thunder' || src === 'bomb') {
      e.cracked = true; e.flash = 0.2; if (e.state === 'statue') { e.state = 'walk'; e.st = 0; } fx_(e.x, e.y - 14, 'rubble'); fx_(e.x, e.y - 8, 'puff'); snd('crumble', 1.1);
      if (!st.flags.gdhint2) { st.flags.gdhint2 = true; toast('The Stone Soldier\'s shell cracked! Now you can hurt it!', 2.4); }
      return;
    }
    if (!e.tink || st.t - e.tink > 0.25) { e.tink = st.t; fx_(e.x, e.y - 14, 'spark'); snd('clang'); }
    if (!st.flags.gdhint) { st.flags.gdhint = true; toast('The shell won\'t break... Would lightning work? Or a bomb?', 2.8); }
  }
  function countKill(e) { if (!e.enemy || e.boss || e.fake) return; const k = st.flags.kills || (st.flags.kills = {}); k[e.type] = (k[e.type] || 0) + 1; }
  function zombieBurn(e) { e.dead = true; countKill(e); fall_(e); fx_(e.x, e.y - 4, 'burn'); fx_(e.x, e.y - 8, 'puff'); drop(e.x, e.y, true); snd('burn'); }


  function mirageVanish(e) { e.dead = true; fx_(e.x, e.y - 10, 'shimmer'); snd('vanish'); }
  function mirageHurt(e) {
    const fakes = st.ents.filter(o => o.fake && o.owner === e && !o.dead);
    if (e.hp <= 0) { fakes.forEach(mirageVanish); e.split = false; return; }
    if (!fakes.length) return;
    const f = fakes[Math.floor(Math.random() * fakes.length)];
    [e.x, f.x] = [f.x, e.x]; [e.y, f.y] = [f.y, e.y]; [e.slot, f.slot] = [f.slot, e.slot]; e.kt = 0; fx_(e.x, e.y - 10, 'shimmer'); fx_(f.x, f.y - 10, 'shimmer');
  }
  function mirageSplit(e) {
    e.split = true; e.slot = 0; fx_(e.x, e.y - 10, 'shimmer'); snd('magic');
    for (const s of [1, 2]) st.ents.push({ type: 'mirage', fake: true, owner: e, slot: s, x: e.x, y: e.y, hp: 1, enemy: true, ghost: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: Math.random() * 3, cd: 1 + s * 0.5, room: e.room, bounds: e.bounds });
    if (!st.flags.mzhint) { st.flags.mzhint = true; toast('The Mirage split into copies! Only one is real...', 2.6); }
  }
  function updateMirage(e, dt, dist, dx, dy, add) {
    const p = st.p, own = e.fake ? e.owner : e;
    if (e.fake && (!own || own.dead || !own.split)) { mirageVanish(e); return; }
    if (!e.fake && e.split && (dist > 190 || p.cloak > 0)) { e.split = false; st.ents.forEach(o => { if (o.fake && o.owner === e && !o.dead) mirageVanish(o); }); }
    if (!e.split && !e.fake) {
      e.wt = (e.wt || 0) - dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 14; e.wy = Math.sin(a) * 14; e.wt = 1.5 + Math.random() * 2; } move(e, e.wx * dt, e.wy * dt);
      if (dist < 110) mirageSplit(e);
      return;
    }
    if (!e.fake) e.ang = (e.ang || 0) + 0.7 * dt;
    const a = own.ang + e.slot * 2.094, gx = p.x + Math.cos(a) * 58 - e.x, gy = p.y - 4 + Math.sin(a) * 40 - e.y, gd = Math.hypot(gx, gy);
    if (gd > 1) { const s = Math.min(gd, 70 * dt); move(e, gx / gd * s, gy / gd * s); }
    e.cd -= dt;
    if (e.cd <= 0 && dist < 200) { e.cd = 2.2 + Math.random() * 0.8; const d = Math.hypot(dx, dy) || 1, s = 80 / d; add.push({ type: 'shot', kind: 'sandbolt', fake: e.fake, x: e.x, y: e.y - 12, vx: dx * s, vy: (dy + 5) * s, life: 2.6, t: 0 }); snd('shotSand'); }
  }
  function cutAt(px, py) {
    const tx = Math.floor(px / T), ty = Math.floor(py / T), c = tileAt(tx, ty);
    if (isSw(tx, ty)) { hitSwitch(tx, ty); return; }
    if (c === '%') { if (!(st.bladeT > st.t)) { st.bladeT = st.t + 0.3; fx_(px, py, 'spark'); snd('clang'); if (!st.flags.bladehint) { st.flags.bladehint = true; toast('The spinning blade wheel knocks your weapon away!', 2.4); } } return; }
    if (!c || !tiles[c].cut) return;
    const hid = (G.maps[st.map].hidden || []), i = hid.findIndex(h => h.x === tx && h.y === ty);
    if (i >= 0) { st.grid[ty][tx] = hid[i].to; st.flags['hid_' + st.map + i] = true; snd('solve'); st.toast = { s: 'You found a hidden staircase!', t: 2.2 }; }
    else if (tiles[c].shoot) { st.grid[ty][tx] = '2'; (st.regrow = st.regrow || []).push({ x: tx, y: ty, t: st.t + 9 }); if (Math.random() < 0.5) drop(tx * T + 8, ty * T + 12, false); }
    else { st.grid[ty][tx] = 's'; drop(tx * T + 8, ty * T + 12, false); }
    fx_(tx * T + 8, ty * T + 8, 'leaf'); snd('grass');
  }

  function swingPick(cx, cy, r, round) {
    const p = st.p;
    for (const o of st.ents) if (o.type === 'pick' && !o.dead && (round ? Math.hypot(o.x - cx, o.y - 4 - cy) < r : Math.abs(o.x - cx) < r && Math.abs(o.y - 4 - cy) < r)) {
      if (Math.abs(o.x - p.x) < 10 && Math.abs(o.y - (p.y - 4)) < 12) continue;
      fx_(o.x, o.y - 4, 'shimmer', 0.3); o.x = p.x; o.y = p.y - 4;
    }
  }

  function guardPos() {
    const p = st.p, swing = p.atk > 0.14, hold = p.chg && p.atk <= 0 && p.charge > 0.12;
    if ((!swing && !hold) || p.whirl > 0 || p.pole || p.leap || p.dash || p.kt > 0) return null;
    const D = DIRS[p.dir], f = swing ? 13 : p.hero === 0 ? 17 : 11;
    return { x: p.x + D[0] * f, y: p.y - 7 + D[1] * f, r: swing ? 13 : 7, D, tip: swing ? 15 : f };
  }
  const inFront = (g, x, y) => { const u = x - st.p.x, v = y - (st.p.y - 7), f = u * g.D[0] + v * g.D[1]; return f > 2 && (g.r < 13 || Math.abs(u * g.D[1] + v * g.D[0]) < f * 1.74); };
  function clink(x, y) { fx_(x, y, 'clink', 0.25); hitStop(0.03); snd('clang'); }
  function guardShot(e) {
    const g = guardPos(); if (!g || e.fake || Math.hypot(e.x - g.x, e.y - g.y) > g.r + 2 || !inFront(g, e.x, e.y)) return false;
    const p = st.p, d = Math.min(g.tip, Math.abs(e.x - p.x) + Math.abs(e.y - (p.y - 7)));
    e.dead = true; fx_(e.x, e.y, 'puff'); clink(p.x + g.D[0] * d, p.y - 7 + g.D[1] * d); if (e.bub) toadPuddle(e.x - e.vx * 0.05, e.y - e.vy * 0.05 + 7);
    return true;
  }
  function guardBody(e) {
    const g = guardPos(); if (!g || e.boss || !inFront(g, e.x, e.y - 6) || !reach(e, g.x, g.y, g.r - 3)) return false;
    if (!(e.blockT > st.t) && !(e.flash > 0)) {
      e.blockT = st.t + 0.25; const mx = (g.x + e.x) / 2, my = (g.y + e.y - 6) / 2; clink(mx, my);
      if (!e.fixed) { e.kvx = g.D[0] * 160; e.kvy = g.D[1] * 160; e.kt = 0.14; }
    }
    return true;
  }

  function swingAt(p, e) { return reach(e, p.x + DIRS[p.dir][0] * 15, p.y - 7 + DIRS[p.dir][1] * 15, 8) || G.swingOver(p, e, st.t); }
  function swingHit(p) {
    if (!p.foes || p.atk <= 0.11) return;
    p.foes = p.foes.filter(e => {
      if (e.dead) return false; if (e.under || e.mist || e.dying || e.corpse || e.flash > 0 || (e.type === 'turret' && !e.up) || !swingAt(p, e)) return true;
      damage(e, lampOn(p, 0) ? 2 : 1, p.x, p.y, 'swing'); return false;
    });
  }
  function attack() {
    const p = st.p, D = DIRS[p.dir], cx = p.x + D[0] * 13, cy = p.y - 7 + D[1] * 13;
    p.atk = 0.3; snd(p.hero ? 'sword' : 'staff');
    p.foes = st.ents.filter(e => e.enemy); swingHit(p);
    for (const [ox, oy] of [[0, 0], [-7, -7], [7, -7], [-7, 7], [7, 7]]) cutAt(cx + ox, cy + oy);
    hitPots(cx, cy, 13); G.quests.hit(cx, cy, 13);
    swingPick(cx, cy, 13);
    p.chg = true; p.charge = 0; p.chargeK = 0;

    if (lampOn(p, 1) && st.ents.filter(e => e.kind === 'crescent' && e.friendly && !e.four && !e.dead).length < 2) {
      st.ents.push({ type: 'shot', kind: 'crescent', hero: p.hero, friendly: true, dmg: lampOn(p, 0) ? 2 : 1, dir: p.dir, x: p.x + D[0] * 10, y: p.y - 7 + D[1] * 10, vx: D[0] * 230, vy: D[1] * 230, life: 1.6, t: 0 });
      if (p.hero === 0) snd('moon'); else snd('spark');
    }
  }



  const LAMP_HP = G.lampHp = [[14, 18], [12, 16]];
  const lampStage = p => Math.max(0, Math.min(3, Math.floor((bossesBeaten() - (p.hero === 0 ? 1 : 0)) / 2)));
  const lampHas = (p, k) => lampStage(p) > k;
  const lampOn = (p, k) => lampHas(p, k) && p.hp >= LAMP_HP[p.hero][k];


  const CHARGE = [0.75, 0.62], WHIRL = [0.4, 0.24], WHIRL_R = [34, 30];
  const chargeNeed = p => CHARGE[p.hero] * (st.flags.tforge ? 0.85 : 1);
  function stopCharge(p) { p.chg = false; p.charge = 0; p.chargeK = 0; }
  function updateCharge(p, dt) {
    if (!p.chg) return;
    if (down.act) {
      const need = chargeNeed(p), was = p.charge; p.charge += dt; p.chargeK = Math.min(1, p.charge / need);
      if (was < need && p.charge >= need) snd('full');
    } else { if (p.charge >= chargeNeed(p)) whirl(p); stopCharge(p); }
  }
  function whirl(p) {
    const D = DIRS[p.dir], h = p.hero; p.whirl = p.whirlMax = WHIRL[h]; p.whirlA = Math.atan2(D[1], D[0]); p.atk = 0;
    if (h === 0) snd('whirlStaff');
    else snd('whirlSword');
    for (const e of st.ents) if (e.type === 'leech' && e.state === 'latched') { leechOff(e, p); if (!st.flags.lchint3) { st.flags.lchint3 = true; toast('Your Spin Slash flung the Leech off!', 2); } }
    for (const e of st.ents) if (e.enemy && reach(e, p.x, p.y - 7, WHIRL_R[h], true)) damage(e, lampOn(p, 0) ? 3 : 2, p.x, p.y);
    hitPots(p.x, p.y - 7, WHIRL_R[h], true); G.quests.hit(p.x, p.y - 7, WHIRL_R[h], true);
    swingPick(p.x, p.y - 7, WHIRL_R[h], true);
    for (let a = 0; a < 8; a++) cutAt(p.x + Math.cos(a * Math.PI / 4) * 16, p.y - 7 + Math.sin(a * Math.PI / 4) * 16);

    if (cres4(p)) {
      for (let d = 0; d < 4; d++) { const [dx, dy] = DIRS[d]; st.ents.push({ type: 'shot', kind: 'crescent', four: true, hero: p.hero, friendly: true, dmg: lampOn(p, 0) ? 2 : 1, dir: d, x: p.x + dx * 12, y: p.y - 7 + dy * 12, vx: dx * 230, vy: dy * 230, life: 1.6, t: 0 }); }
      fx_(p.x, p.y - 2, p.hero ? 'rainring' : 'cloudring', 0.5); setTimeout(() => p.hero === 0 ? snd('moon') : snd('spark'), 120);
    }
  }
  const bossesBeaten = () => BOSSES.filter(([f]) => st.flags[f]).length;

  const shardCount = () => BOSSES.slice(0, 9).filter(([f]) => st.flags[f]).length; G.shardCount = shardCount;

  const BOSS_LINE = {
    cellar: ['A bamboo stick thinks it can out-staff me? You\'re firewood now!', 'So it was the shard\'s power that made a bamboo plant this fierce.'],
    palace: ['That big mouth swallowed everything. Bet that last bite didn\'t sit well!', 'The river will slowly clear. The fish can rest easy now, too.'],
    lavacave: ['Whew, that burned! Hey, big crow, roast yourself somewhere else next time!', 'Water beats fire. Good thing I had that pearl.'],
    icepalace: ['Tough ice armor, but one good fire and it\'s mush. Heh heh... b-brrr!', 'Under all that ice, it was just a wolf that had lost its way.'],
    tomb: ['Sneaking around in the dark? Some general you are!', 'Maybe the general once protected people here, too... Rest in peace.'],
    sandcity: ['Ptooey! Sand in my mouth... Queen or not, down you go!', 'The city beneath the sand can finally be quiet.'],
    tower: ['Charging around without looking? You asked for it!', 'Beaten by your own thunder. Good fight, Thunder Drummer.'],
    bogcave: ['Pee-yew! After that one, I need a bath.', 'That poison... Any later and the whole swamp would\'ve been lost.'],
    gearworks: ['Still that mean with no hands? Turns out you\'re just walking lumber.', 'Such fine clockwork, used to hurt people. What a waste.']
  };

  const SHARD_LINE = {
    cellar: 'Bamboo leaves rustle down. Beneath them, a shard is glowing...', palace: 'The murky water clears, and a shard floats up from the riverbed...', lavacave: 'The fire dies. In the ashes, a shard still glows...', icepalace: 'The ice melts, bit by bit. Frozen inside is a glowing shard...', tomb: 'The candles flare back to life and light up a shard on the floor...',
    sandcity: 'The wind stops. The sand slides away from a glowing shard...', tower: 'The thunder fades away. A shard drifts gently to the ground...', bogcave: 'The poison fog lifts. A shard floats on the clean water...', gearworks: 'The gears grind to a halt. From a crack in its chest falls a glowing shard...'
  };
  function shardMsg() {
    const n = shardCount(), p = st.p; fx_(p.x, p.y - 20, 'spark'); fx_(p.x, p.y - 30, 'shimmer'); snd('great');
    const bl = BOSS_LINE[st.map] ? ['＠' + BOSS_LINE[st.map][p.hero]] : [];
    bl.push(SHARD_LINE[st.map] || 'Where the boss vanished, a glowing shard floats up...');
    say(bl.concat(n < 9 ? [`You recovered a Cloud Pearl shard (${n}/9). It turns into a streak of light and flies off toward Yunlai Town.`]
      : ['You found all nine shards! Hurry back to the Earth God in Yunlai\'s square.']));
  }

  function updateBack(dt) {
    const key = 'back_' + st.map, p = st.p; if (!st.flags[key] || !dun()) return; const bd = G.maps[st.map].ents.find(e => e.type === 'boss' && !e.guard), r = roomOfDef(bd), k = rkey(r);
    const left = !st.flags['pk_peach_' + st.map] || st.ents.some(e => e.type === 'chest' && !e.open && rkey(roomAt(e.x, e.y)) === k);
    if (!st.room || rkey(st.room) !== k) { if (!left) delete st.flags[key]; st.backT = 0; return; }
    if (left || st.shardT > 0 || st.dialog || st.hold || st.fade || p.hp <= 0) { st.backT = 0; return; }
    st.backT = (st.backT || 0) + dt; if (Math.random() < dt * 26) fx_(p.x - 12 + Math.random() * 24, p.y - Math.random() * 30, 'shimmer');
    if (st.backT < 1.4) return;
    const en = dunEntry(st.map), m = st.map; delete st.flags[key]; st.backT = 0; if (!en) return;
    st.flash = 0.25; snd('warp');
    startFade(() => { loadMap(m, en[0], en[1], en[2]); p.kt = 0; p.dash = p.leap = p.glide = null; fx_(p.x, p.y - 20, 'shimmer'); toast('The Cloud Pearl\'s light carried you to the entrance.', 2.6); });
  }
  const cres4 = p => lampStage(p) >= 3 && lampOn(p, 1);
  function lampNotice() {
    const p = st.p, n = lampStage(p), was = st.flags.lampN || 0; if (n <= was || st.shardT > 0 || st.endT > 0 || st.ents.some(e => e.boss && !e.dead)) return;
    st.flags.lampN = n; snd('great'); const w = p.hero === 0, [hA, hB] = LAMP_HP[p.hero].map(v => v / 2), who = HERO[p.hero].name, sw = w ? 'your staff swings' : 'your sword swings', cr = w ? 'a flying cloud' : 'a water dragon';
    const S1 = `While the Fire Crest glows, ${sw} deal double damage, and Spin Slash hits harder too!`, S2 = `While the Cloud Crest glows, ${sw} send ${cr} forward!`, S3 = `While the Cloud Crest glows, releasing a charge also sends ${cr} up, down, left, and right!`;
    if (n - was > 1) return say([`${who} feels full of power! Crests light up under your portrait!`].concat([S1, S2, S3].slice(was, n), n > 1 ? `The Fire Crest needs at least ${hA} hearts to glow, and the Cloud Crest needs ${hB}. If one goes dark, heal up and it'll glow again.` : []));
    say(n === 1 ? [`${who} feels power surging through the ${w ? 'staff' : 'sword'}... A Fire Crest appears under your portrait!`, S1, `It glows while you have at least ${hA} hearts. If you get hurt and it goes dark, heal up and it'll glow again.`] : n === 2 ? ['A Cloud Crest appears beside the Fire Crest!', S2, `It goes dark more easily than the Fire Crest: you need at least ${hB} hearts to keep it glowing.`] : ['Both crests are now ringed with light!', S3]);
  }


  const GLIDE = 150, DIRI = (dx, dy) => dx ? (dx < 0 ? 2 : 3) : (dy > 0 ? 0 : 1);
  function glideStart(p, dx, dy) {
    const tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);
    if (!canStand(p, (tx + dx) * T + 8, (ty + dy) * T + 12) || !canStand(p, tx * T + 8, ty * T + 12)) return false;
    p.x = tx * T + 8; p.y = ty * T + 12; p.glide = { dx, dy, tx: tx + dx, ty: ty + dy }; p.dir = DIRI(dx, dy); p.ivx = 0; p.ivy = 0;
    snd('slide'); return true;
  }
  function updateGlide(p, dt) {
    let s = GLIDE * dt; p.walk = 0;
    while (s > 0 && p.glide) {
      const g = p.glide, X = g.tx * T + 8, Y = g.ty * T + 12, ex = X - p.x, ey = Y - p.y, d = Math.abs(ex) + Math.abs(ey);
      if (d > s) { p.x += Math.sign(ex) * s; p.y += Math.sign(ey) * s; break; }
      p.x = X; p.y = Y; s -= d;
      if (tileAt(g.tx, g.ty) !== '7') { p.glide = null; break; }
      if (!canStand(p, (g.tx + g.dx) * T + 8, (g.ty + g.dy) * T + 12)) { p.glide = null; snd('thud', 1.2, 0.5); fx_(p.x + g.dx * 7, p.y - 4 + g.dy * 5, 'frost'); break; }
      g.tx += g.dx; g.ty += g.dy;
    }
    if (Math.random() < dt * 14) fx_(p.x + (Math.random() - 0.5) * 8, p.y - 1, 'frost');
  }
  function slide(p, wx, wy, dt, input) {
    const a = Math.min(1, dt * (input ? 3 : 1)); p.ivx = (p.ivx || 0) + (wx - (p.ivx || 0)) * a; p.ivy = (p.ivy || 0) + (wy - (p.ivy || 0)) * a;
    if (!input && Math.hypot(p.ivx, p.ivy) < 4) { p.ivx = 0; p.ivy = 0; }
    if (p.ivx && !move(p, p.ivx * dt, 0)) p.ivx = 0; if (p.ivy && !move(p, 0, p.ivy * dt)) p.ivy = 0;
  }

  function nudge(p, dx, dy) {
    const step = Math.abs(dx || dy);
    for (let o = 1; o <= 7; o++) for (const s of [1, -1]) {
      const ox = dx ? 0 : s * o, oy = dx ? s * o : 0;
      if (canStand(p, p.x + ox, p.y + oy) && canStand(p, p.x + ox + dx, p.y + oy + dy)) { move(p, dx ? 0 : s * step, dx ? s * step : 0); return; }
    }
  }



  const ITEMS = {
    bomb: { name: 'Thunder Bomb', icon: 'itemBomb', mp: 0, desc: 'Press {magic} to set it down. Blows up in about 3 seconds, breaking cracked rocks and pots. One at a time, and keep clear!', use(p) {
      if (st.ents.some(e => e.type === 'bomb' && !e.dead)) { snd('no'); return; }
      const D = DIRS[p.dir]; st.ents.push({ type: 'bomb', x: p.x + D[0] * 7, y: p.y + D[1] * 5 + 1, t: 0, fuse: 2.8, flash: 0 }); snd('put');
    } },
    pole: { name: 'Extending Staff', icon: 'itemPole', mp: 0, desc: 'Press {magic} to extend it. Hits distant monsters and switches across water, and pulls items to you.', use(p) { if (p.pole) return; p.pole = { dir: p.dir, len: 0, out: true, grab: null }; stopCharge(p); snd('pole'); } },
    water: { name: 'Water Dragon Pearl', icon: 'itemWater', mp: 20, desc: 'Press {magic} to fire a water shot. Puts out fires, turns waterwheels, and turns lava to stone for a while.', use(p) { const D = DIRS[p.dir]; st.ents.push({ type: 'shot', kind: 'bolt', friendly: true, x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 170, vy: D[1] * 170, life: 1.2 }); snd('shotWater'); } },
    fire: { name: 'Fire Gourd', icon: 'itemFire', mp: 20, desc: 'Press {magic} to shoot a fireball. Burns fences, tall grass, giant toxic mushrooms, and monsters.', use(p) { const D = DIRS[p.dir]; st.ents.push({ type: 'shot', kind: 'flame', friendly: true, burn: true, dmg: 2, x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 150, vy: D[1] * 150, life: 0.9, t: 0 }); snd('shotFire'); } },
    cloud: { name: 'Cloud Boots', icon: 'itemCloud', mp: 0, desc: 'Press {magic} to leap about 3 tiles forward. Clears lava and water, but not walls.', use(p) { leap(p); } },
    ice: { name: 'Frost Pearl', icon: 'itemIce', mp: 15, desc: 'Press {magic} to fire a cold blast. Water turns to slippery ice, and monsters freeze. Fire monsters hate it.', use(p) { const D = DIRS[p.dir]; st.ents.push({ type: 'shot', kind: 'iceShot', friendly: true, freeze: true, dmg: 1, x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 160, vy: D[1] * 160, life: 0.85, t: 0 }); snd('shotIce'); } },
    mirror: { name: 'Demon Mirror', icon: 'itemMirror', mp: 10, desc: 'Press {magic} to show true forms. Tanuki imps posing as rocks will run away. Wisps, Flame Spirits and Lantern Ghosts are revealed and badly hurt.', use(p) { mirror(p); } },
    lamp: { name: 'Everlight Lamp', icon: 'itemLamp', mp: 15, desc: 'Lets you see farther. Press {magic} for a flash that clears dark mist, lights candles, and hurts ghosts.', use(p) { flare(p); } },
    cloak: { name: 'Shadow Cloak', icon: 'itemCloak', mp: 30, desc: 'Press {magic} to hide from monsters for a while and walk right through them. Bosses aren\'t fooled, and shots still hit you.', use(p) {
      if (p.cloak > 0) { p.mp += 30; snd('no'); return; }
      p.cloak = 6; stopCharge(p); fx_(p.x, p.y - 8, 'puff'); snd('cloak'); toast('You\'re hidden! Monsters can\'t see you!', 1.6);
    } },
    fan: { name: 'Palm-Leaf Fan', icon: 'itemFan', mp: 10, desc: 'Press {magic} to whip up a gust. Clears sand piles, spins windmills, and blows back monsters, even ones hiding in the sand.', use(p) {
      const D = DIRS[p.dir]; stopCharge(p);
      st.ents.push({ type: 'shot', kind: 'gust', friendly: true, gust: true, x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 150, vy: D[1] * 150, life: 0.65, t: 0, hit: [] });
      snd('gust');
      if (G.maps[st.map].fog) { if (!(st.fogClear > 0)) toast('A great gust blew the fog away!', 1.8); st.fogClear = 12; }
    } },
    flag: { name: 'Thunder Banner', icon: 'itemFlag', mp: 15, desc: 'Press {magic} to plant it, and lightning soon strikes it. Zaps monsters and charges lightning rods and lifts.', use(p) {
      if (st.ents.some(e => e.type === 'flag' && !e.dead)) { p.mp += 15; snd('no'); return; }
      plantFlag(p);
    } },
    vase: { name: 'Purity Vase', icon: 'itemVase', mp: 10, desc: 'Press {magic} to splash pure water. Purifies poison bogs, springs, and miasma. Poison foes hate it.', use(p) {
      const D = DIRS[p.dir]; stopCharge(p);
      st.ents.push({ type: 'shot', kind: 'pureShot', friendly: true, pure: true, dmg: 1, x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 150, vy: D[1] * 150, life: 0.75, t: 0 });
      snd('pure');
      for (const e of st.ents) if (e.type === 'leech' && e.state === 'latched') { leechOff(e, p); fx_(e.x, e.y - 8, 'purify'); damage(e, 3, p.x, p.y, 'pureShot'); }
    } },
    ring: { name: 'Cosmic Ring', icon: 'itemRing', mp: 0, desc: 'Press {magic} to throw it. It flies right back, hitting far switches, jamming blade wheels, and bringing back items.', use(p) {
      if (st.ents.some(o => o.type === 'ring' && !o.dead)) return; const D = DIRS[p.dir]; stopCharge(p);
      st.ents.push({ type: 'ring', x: p.x + D[0] * 8, y: p.y - 7 + D[1] * 8, vx: D[0] * 230, vy: D[1] * 230, out: 0.42, t: 0, hits: [], grab: null });
      snd('ring');
    } }
  };

  function updateGust(g) {
    const q = aimTile(g.x, g.y, g.vx, c => c === 'A' || tiles[c].mill);
    if (q) { if (q[2] === 'A') blowSand(q[0], q[1]); else hitMill(q[0], q[1]); g.dead = true; return; }
    if (g.life <= 0 || flyBlocked(g.x, g.y, g.vx)) { g.dead = true; fx_(g.x, g.y, 'puff'); return; }
    for (const o of st.ents) if (o.type === 'shot' && !o.friendly && !o.dead && Math.hypot(o.x - g.x, o.y - g.y) < 14) { o.dead = true; fx_(o.x, o.y, 'puff'); }
    for (const o of st.ents) {
      if (!o.enemy || o.dead || o.dying || g.hit.includes(o)) continue;
      if (o.boss ? Math.hypot(o.x - g.x, o.y - 10 - g.y) > 28 : Math.hypot(o.x - g.x, o.y - 6 - g.y) > 15) continue;
      g.hit.push(o); gustHit(o, g);
    }
  }
  function gustHit(o, g) {
    const v = Math.hypot(g.vx, g.vy) || 1, ux = g.vx / v, uy = g.vy / v;
    if (o.boss) { if (o.kind === 'queen' && (o.state === 'under' || o.state === 'burrow' || (o.state === 'erupt' && o.st < 0.5))) queenBlown(o); else fx_(o.x, o.y - 16, 'puff'); return; }
    if (o.type === 'qfake') { o.dead = true; fx_(o.x, o.y - 4, 'sand'); snd('sand', 1.2, 0.6); return; }
    if (o.type === 'mistghost' && o.mist) { mistReveal(o); if (!st.flags.mghint2) { st.flags.mghint2 = true; toast('The Mist Ghost is exposed! Get it!', 2); } return; }
    if (o.type === 'cloudbeast' && o.mist) {
      o.dead = true; fx_(o.x, o.y - 10, 'puff'); fx_(o.x + 6, o.y - 6, 'puff'); drop(o.x, o.y, true); snd('puff');
      if (!st.flags.cbhint2) { st.flags.cbhint2 = true; toast('The Palm-Leaf Fan scattered the Cloud Beast!', 2.2); }
      return;
    }
    if (o.type === 'stormlet') { fx_(o.x, o.y - 22, 'puff'); fx_(o.x + 8, o.y - 18, 'puff'); fx_(o.x - 8, o.y - 18, 'puff'); damage(o, 99, g.x, g.y, 'gust'); if (!st.flags.slhint2) { st.flags.slhint2 = true; toast('The fan blew the Stormlet away!', 2.2); } return; }
    if (o.type === 'sandworm' && o.state !== 'stun') {
      o.state = 'stun'; o.st = 0; o.under = false; o.dazed = true; fx_(o.x, o.y - 4, 'sand'); snd('bonk');
      if (!st.flags.wmhint) { st.flags.wmhint = true; toast('The Sandworm is out! Get it!', 2); }
      return;
    }
    if (o.type === 'scorpion') { o.state = 'flip'; o.st = 0; o.dazed = true; o.kt = 0; fx_(o.x, o.y - 6, 'sand'); snd('bonk'); return; }
    if (o.under || o.fixed || o.corpse) return;
    o.kvx = ux * 170; o.kvy = uy * 170; o.kt = 0.25; fx_(o.x, o.y - 6, 'puff');
  }

  function blowSand(tx, ty) {
    const todo = [[tx, ty]], floor = G.maps[st.map].indoor ? 'd' : '_';
    while (todo.length) {
      const [x, y] = todo.pop(); if (tileAt(x, y) !== 'A') continue;
      st.grid[y][x] = floor; st.flags['sd_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 8, 'sand'); fx_(x * T + 8, y * T + 4, 'puff');
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    snd('sand'); snd('get', 1, 1, 0.3); toast('The sand pile blew away!');
  }


  function underQ(d, x, y) { return d.indoor ? 'k' : [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([i, j]) => (d.base[y + j] || '')[x + i] === '_') ? '_' : '.'; }
  function mirror(p) {
    const cx = Math.floor(p.x / T), cy = Math.floor((p.y - 6) / T); let n = 0;
    fx_(p.x, p.y - 8, 'mirror'); snd('mirror'); stopCharge(p);
    for (let ty = cy - 5; ty <= cy + 5; ty++) for (let tx = cx - 6; tx <= cx + 6; tx++) {
      if (tileAt(tx, ty) !== 'Q' || Math.hypot((tx - cx) * T, (ty - cy) * T * 1.3) > 96) continue;
      st.grid[ty][tx] = underQ(G.maps[st.map], tx, ty); st.flags['qz_' + st.map + '_' + tx + '_' + ty] = true; st.ents.push({ type: 'tanuki', x: tx * T + 8, y: ty * T + 14, tx, ty, st: 0, t: 0, dir: 1 }); n++;
    }

    let oasis = 0;
    for (let ty = cy - 5; ty <= cy + 5; ty++) for (let tx = cx - 6; tx <= cx + 6; tx++) {
      if (tileAt(tx, ty) !== 'O' || Math.hypot((tx - cx) * T, (ty - cy) * T * 1.3) > 96) continue;
      const todo = [[tx, ty]];
      while (todo.length) { const [x, y] = todo.pop(); if (tileAt(x, y) !== 'O') continue; st.grid[y][x] = 'y'; st.flags['oz_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 8, 'shimmer'); oasis++; todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    }
    for (const e of st.ents) if (e.enemy && !e.dead && SPIRIT[e.type] && Math.hypot(e.x - p.x, e.y - p.y) < 90) damage(e, 2, p.x, p.y, 'mirror');
    for (const e of st.ents) if (e.type === 'qfake' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 140) { e.dead = true; fx_(e.x, e.y - 4, 'shimmer'); }
    for (const e of st.ents) if (e.boss && e.kind === 'demon' && !e.dead && !e.dying && e.state === 'circle') { if (!bossGuarded(e)) demonExpose(e, true); break; }
    if (n) { snd('solve', 1, 1, 0.25); toast(n > 1 ? 'The mirror shows the truth! Tanuki imps!' : 'The mirror shows the truth! A tanuki imp!', 2.6); }
    else if (oasis) { snd('solve', 1, 1, 0.25); toast('The Demon Mirror shows the truth: the oasis is all quicksand!', 2.8); }
  }

  function tanukiStep(e, dt) {
    const a = e.st; e.st += dt; const at = v => a < v && e.st >= v;
    if (at(0.55)) { fx_(e.x, e.y - 8, 'puff'); snd('puff'); snd('yip', 1.35, 1, 0.08); }
    if (at(1.45)) {
      const ok = (x, y) => { const c = tiles[tileAt(x, y)]; return !!c && !c.solid && !c.water && !c.lava && !c.fall; }, p = st.p; let best = -1; e.n = 0; e.vy = 0;
      for (const v of [0, 1, -1]) { if (v && !ok(e.tx, e.ty + v)) continue; for (const h of [1, -1]) { let n = 0; while (n < 7 && ok(e.tx + h * (n + 1), e.ty + v)) n++; const s = n + ((e.tx * T + 8 - p.x) * h > 0 ? 0.6 : 0) - (v ? 0.5 : 0); if (n && s > best) { best = s; e.n = n; e.vy = v; e.dir = h; } } }
      e.gx = e.x + e.dir * Math.max(0, e.n * T - 4); e.gy = e.y + e.vy * T;
    }
    if (e.st > 1.45) { const v = 120 * dt; e.y += Math.max(-v, Math.min(v, e.gy - e.y)); if (Math.abs(e.gy - e.y) < 7) e.x += Math.max(-v, Math.min(v, e.gx - e.x)); if (Math.abs(e.gx - e.x) < 1) { e.dead = true; fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 14, 'leaf'); snd('puff', 1.1, 0.7); } }
  }

  function flare(p) {
    const cx = p.x, cy = p.y - 8, floor = G.maps[st.map].indoor ? 'k' : '_'; let n = 0;
    st.flare = 3.5; fx_(cx, cy, 'flare'); stopCharge(p); snd('lamp');
    for (let ty = Math.floor(cy / T) - 6; ty <= Math.floor(cy / T) + 6; ty++) for (let tx = Math.floor(cx / T) - 7; tx <= Math.floor(cx / T) + 7; tx++) {
      const c = tileAt(tx, ty), d = Math.hypot(tx * T + 8 - cx, (ty * T + 8 - cy) * 1.2);
      if (c === 'M' && d < 84) { st.grid[ty][tx] = floor; st.flags['mz_' + st.map + '_' + tx + '_' + ty] = true; fx_(tx * T + 8, ty * T + 6, 'puff'); n++; }
      if (c === 'U' && d < 60) lightBrazier(tx, ty);
    }
    for (const e of st.ents) if (e.enemy && !e.dead && SPIRIT[e.type] && Math.hypot(e.x - p.x, e.y - p.y) < 100) damage(e, 2, p.x, p.y, 'flare');
    for (const e of st.ents) if (e.boss && e.kind === 'demon' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 140) demonGuard(e, 'flare');
    for (const e of st.ents) if (e.type === 'tiangou' && !e.dead && e.shade && Math.hypot(e.x - p.x, e.y - p.y) < 140) tgSpit(e);
    if (n) { snd('solve', 1, 1, 0.25); toast('The bright light drove away the dark mist!', 2.2); }
  }



  const eatOf = (tx, ty) => (G.maps[st.map].lamps || []).flatMap(g => g.eat || []).find(q => q.lamp[0] === tx && q.lamp[1] === ty), eaterOf = (tx, ty) => st.ents.find(e => e.eater && !e.dead && e.eater.lamp[0] === tx && e.eater.lamp[1] === ty);
  function eaterRise(tx, ty, q) {
    const e = spawn({ type: 'mistghost', x: tx, y: ty }); st.grid[ty][tx] = 'V'; fx_(tx * T + 8, ty * T - 6, 'spark'); snd('zap');
    Object.assign(e, { eater: q, hp: 4, state: 'rise', st: 0, vis: 0, y: ty * T + 15, n: 0 }); st.ents.push(e);
  }
  function eaterFlee(e, n) { e.n = n; e.state = 'flee'; e.st = 0; e.mist = true; fx_(e.x, e.y - 10, 'puff'); snd('ghost', 1.15); }
  function eaterStep(e, dt, dist) {
    if (e.state === 'rise') { e.vis = Math.min(0.9, e.st); if (e.st < 0.9) return true; const [x, y] = e.eater.lamp; st.grid[y][x] = 'U'; e.flame = true; eaterFlee(e, 0); toast(st.flags.eathint ? 'Another Mist Ghost snatched the flame!' : 'A Mist Ghost swallowed the flame and fled!', 2.8); st.flags.eathint = true; return true; }
    const [hx, hy] = e.eater.at[e.n], gx = hx * T + 8 - e.x, gy = hy * T + 14 - e.y, g = Math.hypot(gx, gy);
    if (e.state === 'flee') { e.vis = Math.max(0.1, e.vis - dt); if (g < 4) { e.state = 'hide'; e.st = 0; } else { const v = Math.min(g, 100 * dt); e.x += gx / g * v; e.y += gy / g * v + Math.sin(e.t * 5) * 0.2; } return true; }
    if (e.state !== 'hide') return false;
    e.vis = Math.max(0.1, e.vis - dt * 1.5); if (g > 3) { e.x += gx / g * 26 * dt; e.y += gy / g * 26 * dt; }
    return !(e.st >= 0.7 && dist < 52);
  }
  function eaterBack(e) { const [x, y] = e.eater.lamp; if (!e.flame) st.grid[y][x] = 'U'; toast('The flame floated back to its brazier!', 2.2); lightBrazier(x, y, true); }
  function lightBrazier(tx, ty, back) {
    if (tileAt(tx, ty) !== 'U') return;
    const eq = !back && eatOf(tx, ty); if (eq) { if (eaterOf(tx, ty)) { snd('no'); fx_(tx * T + 8, ty * T - 6, 'puff'); toast('A Mist Ghost has the flame. Follow its glow!', 2.4); } else eaterRise(tx, ty, eq); return; }
    const d = G.maps[st.map], r = roomAt(tx * T + 8, ty * T + 8); st.grid[ty][tx] = 'V'; fx_(tx * T + 8, ty * T - 6, 'spark'); snd('zap');
    if (!(d.dungeon && d.ents.some(o => o.type === 'boss' && rkey(roomOfDef(o)) === rkey(r)))) st.flags['lt_' + st.map + '_' + tx + '_' + ty] = true;
    const jingle = () => snd('solve', 1, 1, 0.2);
    (d.lamps || []).forEach((g, i) => {
      if (st.flags['lg_' + st.map + i] || !g.need.every(([x, y]) => tileAt(x, y) === 'V' && !eaterOf(x, y))) return;
      st.flags['lg_' + st.map + i] = true; for (const [x, y, c] of g.set) { st.grid[y][x] = c; fx_(x * T + 8, y * T + 8, 'puff'); fx_(x * T + 8, y * T + 4, 'rubble'); }
      jingle(); toast(g.msg, 2.4);
    });
    if (d.dungeon && !roomHasUnlit(r)) for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.lamp && rkey(roomAt(e.x, e.y)) === rkey(r)) { e.hidden = false; unstick(); fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'spark'); jingle(); toast('All candles lit! A chest appeared!'); }
  }

  function leap(p) {
    if (p.leap) return;
    const D = DIRS[p.dir]; let best = 0, any = 0;
    const foot = tiles[tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T))] || {}, no = foot.poison && !st.flags.poisonpearl ? 'You\'re stuck in toxic mud. You can\'t jump!' : foot.belt && foot.belt[0] * D[0] + foot.belt[1] * D[1] < 0 ? st.flags.wheel ? 'The belt is too fast to jump up. Press {dash} and dash up on the Wind-Fire Wheels!' : 'The belt is too fast to jump up... If only you could dash straight through.' : '';
    if (no) { snd('no'); toast(no, 2); return; }
    for (let d = 4; d <= 56; d += 4) {
      const x = p.x + D[0] * d, y = p.y + D[1] * d, c = tileAt(Math.floor(x / T), Math.floor((y - 4) / T));
      if (!c || (tiles[c].solid && !tiles[c].water)) break;
      if (!canStand(p, x, y)) continue;
      const land = tileAt(Math.floor(x / T), Math.floor((y - 3) / T)); any = d; if (land && !tiles[land].lava && !tiles[land].quick && !tiles[land].poison && !tiles[land].fall && !tiles[land].phase) best = d;
    }
    const d = best || any; stopCharge(p);
    p.leap = { t: 0, dur: 0.45, x0: p.x, y0: p.y, x1: p.x + D[0] * d, y1: p.y + D[1] * d };
    snd('jump'); fx_(p.x, p.y - 2, 'puff');
  }

  function burnWood(tx, ty) {
    const c = tileAt(tx, ty), todo = [[tx, ty]], floor = G.maps[st.map].indoor ? 'k' : '_', ice = c === 'I';
    while (todo.length) {
      const [x, y] = todo.pop(); if (tileAt(x, y) !== c) continue;
      st.grid[y][x] = floor; st.flags['bz_' + st.map + '_' + x + '_' + y] = true;
      if (ice) { fx_(x * T + 8, y * T + 6, 'steam'); fx_(x * T + 8, y * T + 8, 'icebreak'); } else fx_(x * T + 8, y * T + 8, 'boom');
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (ice) snd('steam'); else snd('burn');
    snd('get', 1, 1, 0.3); toast(ice ? 'The ice melted!' : c === '(' ? 'The giant toxic mushroom burned away!' : 'The wooden fence burned down!');
  }

  function toSafe(p) { p.x = p.safe[0]; p.y = p.safe[1]; p.kt = 0.35; p.kvx = 0; p.kvy = 0; p.ivx = 0; p.ivy = 0; }

  function firm(tx, ty) {
    const c = tileAt(tx, ty); if (':56'.includes(c)) return false; if (c !== 'i') return true;
    return !DIRS.some(([a, b]) => { const n = tileAt(tx + a, ty + b), q = n && tiles[n]; return q && (n === '5' || n === '6' || q.lava || q.quick || q.poison || q.fall || q.phase); });
  }


  function burn(p) {
    fx_(p.x, p.y - 4, 'steam'); snd('burn', 1.1);
    if (p.inv <= 0) { hurt(2, p.x, p.y); if (p.hp > 0) toast('Hot, hot, hot! The lava burned you!'); }
    toSafe(p);
  }


  function fallSky(p, hole) {
    const tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);
    p.hole = { t: 0, sky: true, hole, free: G.games.fell() || p.inv > 0, cx: tx * T + 8, cy: ty * T + 11 }; p.walk = 0; p.whirl = 0; stopCharge(p); p.atk = 0; p.pole = null; p.kt = 0; snd('fallDown');
  }
  function fallEnd(p) {
    const h = p.hole; p.hole = null; p.inv = h.free ? 0.6 : 0; toSafe(p); G.foes.refill(p);
    if (!h.free) { hurt(2, p.x, p.y); if (p.hp > 0) toast(h.hole ? 'You missed your step and fell down a hole!' : 'You missed your step and fell into the sea of clouds!', 1.8); }
    fx_(p.x, p.y - 2, 'puff');
  }
  function useItem() {
    const p = st.p, it = ITEMS[p.item]; if (!it || !p.items.includes(p.item)) return;
    if (it.mp) { if (p.mp < it.mp) { snd('no'); return; } p.mp -= it.mp; }
    it.use(p);
  }


  const POLE_LEN = 80;
  function updatePole(p, dt) {
    const q = p.pole, D = DIRS[q.dir];
    if (q.out) { q.len = Math.min(POLE_LEN, q.len + 360 * dt); if (q.len >= POLE_LEN) q.out = false; }
    else { q.len -= 320 * dt; if (q.len <= 0) { if (q.grab) { q.grab.x = p.x; q.grab.y = p.y - 2; } p.pole = null; return; } }
    const tx = p.x + D[0] * (8 + q.len), ty = p.y - 7 + D[1] * (8 + q.len);
    if (q.grab) { q.grab.x = tx; q.grab.y = ty + 5; }
    if (!q.out) return;
    const stop = () => { q.out = false; };
    const sw = aimTile(tx, ty, D[0], (c, x, y) => isSw(x, y)); if (sw) { hitSwitch(sw[0], sw[1]); return stop(); }
    if (flyBlocked(tx, ty, D[0])) { fx_(tx, ty, 'spark'); snd('tap'); return stop(); }
    for (const e of st.ents) if (e.enemy && !e.dead && !e.under && reach(e, tx, ty, 7) && !(e.type === 'turret' && !e.up)) { damage(e, 1, p.x, p.y); return stop(); }
    for (const o of st.ents) if (o.pot && !o.dead && Math.abs(o.x - tx) < 8 && Math.abs(o.y - 7 - ty) < 9) { breakPot(o); return stop(); }
    for (const o of st.ents) if ((o.type === 'pick' || o.type === 'plank' || o.type === 'qpick') && !o.dead && Math.abs(o.x - tx) < (o.type === 'plank' ? 14 : 9) && Math.abs(o.y - 4 - ty) < 10) { q.grab = o; snd('tap', 1.5, 0.6); return stop(); }
    cutAt(tx, ty); G.quests.hit(tx, ty, 6);
  }

  function carpLand(e, c) {
    const p = st.p; e.air = 0;
    if (!e.back && !p.leap && Math.abs(p.x - e.x) < 12 && Math.abs(p.y - e.y) < 9) hurt(mobHurt(1), e.x, e.y);
    if (c === '~') { e.state = 'swim'; e.st = 0; e.under = true; e.cd = 1.6 + Math.random(); fx_(e.x, e.y - 4, 'splash'); snd('splash', 1.1, 0.6); return; }
    if (c === 'i') { carpStuck(e); return; }
    if (!canStand(e, e.x, e.y)) { e.x = e.hx; e.y = e.hy; e.state = 'swim'; e.st = 0; e.under = true; e.cd = 1.6; fx_(e.x, e.y - 4, 'splash'); return; }
    e.state = 'flop'; e.st = 0; e.under = false; fx_(e.x, e.y - 4, 'puff'); snd('squish', 1.1);
    if (!st.flags.carphint2) { st.flags.carphint2 = true; toast('The Carp Sprite is stranded! Get it!', 2.4); }
  }

  function hopTo(e, tx, ty, wet) {
    let to = [e.x, e.y]; const n = Math.ceil(Math.hypot(tx - e.x, ty - e.y) / 2), b = e.bounds;
    for (let i = 1; i <= n; i++) {
      const x = e.x + (tx - e.x) * i / n, y = e.y + (ty - e.y) * i / n, c = tileAt(Math.floor(x / T), Math.floor((y - 3) / T));
      if (!c || (tiles[c].solid && !tiles[c].water) || (b && (x < b[0] || x > b[2] || y < b[1] || y > b[3]))) break;
      if (wet(x, y) || canStand(e, x, y)) to = [x, y];
    }
    return to;
  }

  function crawlPath(e, goal) {
    const sx = Math.floor(e.x / T), sy = Math.floor((e.y - 3) / T), from = { [sx + ',' + sy]: null }, q = [[sx, sy]], b = e.bounds; let end = null;
    for (let i = 0; i < q.length && i < 400 && !end; i++) {
      const [x, y] = q[i];
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + u, ny = y + v, k = nx + ',' + ny, X = nx * T + 8, Y = ny * T + 12; if (k in from || (b && (X < b[0] || X > b[2] || Y < b[1] || Y > b[3]))) continue;
        const g = goal(X, Y); if (!g && !canStand(e, X, Y)) continue;
        from[k] = [x, y]; q.push([nx, ny]); if (g) { end = [nx, ny]; break; }
      }
    }
    if (!end) end = q[Math.floor(Math.random() * Math.min(q.length, 25))];
    const out = []; for (let c = end; c && from[c[0] + ',' + c[1]]; c = from[c[0] + ',' + c[1]]) out.unshift([c[0] * T + 8, c[1] * T + 12]);
    return out;
  }

  function leechOff(e, p) {
    if (p) { const D = DIRS[p.dir]; for (const k of [14, 8, 0]) { const x = p.x - D[0] * k, y = p.y - D[1] * k; if (canStand(e, x, y)) { e.x = x; e.y = y; break; } } }
    e.state = 'curl'; e.st = 0; e.under = false; e.dazed = true; e.air = 0; fx_(e.x, e.y - 6, 'mudsplat'); snd('squish');
  }
  function carpStuck(e) { e.state = 'stuck'; e.st = 0; e.under = false; e.air = 0; fx_(e.x, e.y - 6, 'frost'); snd('freeze'); if (!st.flags.carphint3) { st.flags.carphint3 = true; toast('The Carp Sprite is frozen in place!', 2.4); } }
  function swReady(map, s) { return (s.need || []).every(([x, y]) => st.flags['sw_' + map + '_' + x + '_' + y]); }

  const swAt = (x, y) => (G.maps[st.map].switches || []).find(w => w.x === x && w.y === y);
  const isStand = (x, y) => (G.maps[st.map].stands || []).some(s => s[0] === x && s[1] === y);
  function isSw(x, y) { const c = tileAt(x, y); return c === 'j' || c === '`' || (c === 'J' && !!(swAt(x, y) || {}).toggle) || (c === '8' && !isStand(x, y)); }

  function hitSwitch(x, y) {
    if (tileAt(x, y) === '`') { pullLever(x, y); return; }
    if (tileAt(x, y) === '8') {
      st.grid[y][x] = '9'; st.flags['sw_' + st.map + '_' + x + '_' + y] = true; st.flash = 0.25;
      for (let i = 0; i < 3; i++) fx_(x * T + 8 + (i - 1) * 6, y * T - 4 - i * 4, 'spark');
      snd('crystal'); toast('The crystal lit up!', 2); return;
    }
    const s = swAt(x, y);
    if (s && s.toggle) {
      if (st.t - (st.swT || -9) < 0.5) return; st.swT = st.t;
      const on = !revOn(); setRev(on); st.grid[y][x] = on ? 'J' : 'j'; fx_(x * T + 8, y * T + 2, 'spark'); st.quake = 0.25;
      snd('lever', on ? 1 : 1.12);
      toast((on ? s.msgOn : s.msgOff) || s.msg || 'Clunk, clunk... The whole dungeon shifted!', 2.4); return;
    }
    st.grid[y][x] = 'J'; st.flags['sw_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 2, 'spark');
    const ready = s && swReady(st.map, s);
    if (ready) for (const [cx, cy, c] of s.set) { st.grid[cy][cx] = c; fx_(cx * T + 8, cy * T + 8, 'puff'); }
    snd('lever'); snd('get', 1, 0.8, 0.15);
    toast(s && !ready ? s.wait : s && s.msg ? s.msg : 'The mechanism started up!', 2.4);
  }

  const revOn = () => !!st.flags['rev_' + st.map];
  const flowVec = () => { const fl = G.maps[st.map].flow; return fl && (revOn() ? [-fl[0], -fl[1]] : fl); };
  G.flowVec = flowVec;


  function flowAt(tx, ty) {
    const d = G.maps[st.map], rv = revOn() ? -1 : 1;
    for (const c of d.currents || []) if (tx >= c[0] && ty >= c[1] && tx < c[0] + c[2] && ty < c[1] + c[3]) return [c[4] * rv, c[5] * rv, c[6] || 32];
    const fl = d.flow || [1, 0]; return [fl[0] * rv, fl[1] * rv, 32];
  }
  G.flowAt = flowAt;

  function hitWheel(tx, ty) {
    fx_(tx * T + 8, ty * T + 6, 'splash'); if (st.t - (st.swT || -9) < 0.6) return; st.swT = st.t;
    const on = !revOn(); setRev(on); st.quake = 0.35; snd('gears', on ? 1 : 1.12);
    const d = G.maps[st.map]; toast((on ? d.wheelOn : d.wheelOff) || 'The waterwheel reversed, and so did all the currents!', 2.8);
  }

  function hitMill(tx, ty) {
    fx_(tx * T + 8, ty * T - 10, 'puff'); if (st.t - (st.swT || -9) < 0.6) return; st.swT = st.t;
    const on = !revOn(); setRev(on); st.quake = 0.35; snd('gears', on ? 1 : 1.12);
    const d = G.maps[st.map]; toast((on ? d.millOn : d.millOff) || 'The windmill reversed! So did the sandstorm!', 2.8);
  }

  const windList = d => !d.wind ? [] : Array.isArray(d.wind) ? d.wind : [d.wind];
  function windLive(s, t) {
    const rv = revOn(); if (s.revOff && rv) return { on: false, warn: false, v: s.v };
    const v = rv && !s.revOff ? [-s.v[0], -s.v[1]] : s.v;
    if (!s.beat) return { on: true, warn: false, v };
    const [P, W, o] = s.beat, ph = (((t + (o || 0)) % P) + P) % P;
    return { on: ph < W, warn: ph >= P - 0.8, v };
  }
  const inWind = (s, r, tx, ty) => s.rooms.includes(rkey(r)) && (!s.rect || (tx >= s.rect[0] && ty >= s.rect[1] && tx < s.rect[0] + s.rect[2] && ty < s.rect[1] + s.rect[3]));
  G.windList = windList; G.windLive = windLive;
  const BELT_REV = { '<': '>', '>': '<', '{': '}', '}': '{' };
  function swapBelts() { for (const row of st.grid) for (let x = 0; x < row.length; x++) if (BELT_REV[row[x]]) row[x] = BELT_REV[row[x]]; }
  function setRev(on) { if (revOn() === !!on) return; st.flags['rev_' + st.map] = !!on; swapBelts(); }
  G.setRev = setRev;


  const gearOn = (i, map) => !!st.flags['gr_' + (map || st.map) + i];
  function setGear(g, on) {
    for (const [x, y] of g.on || []) st.grid[y][x] = on ? '/' : '?';
    for (const [x, y] of g.off || []) st.grid[y][x] = on ? '?' : '/';
    for (const k of g.rooms || []) { const [rx, ry] = k.split(',').map(Number); for (let y = ry * RH; y < (ry + 1) * RH; y++) for (let x = rx * RW; x < (rx + 1) * RW; x++) if (BELT_REV[st.grid[y][x]]) st.grid[y][x] = BELT_REV[st.grid[y][x]]; }
  }
  function pullLever(x, y) {
    const d = G.maps[st.map], i = (d.gears || []).findIndex(g => g.lever[0] === x && g.lever[1] === y); if (i < 0) return;
    if (st.t - (st.swT || -9) < 0.5) return; st.swT = st.t;
    const g = d.gears[i], on = !gearOn(i); st.flags['gr_' + st.map + i] = on; setGear(g, on);
    fx_(x * T + 8, y * T - 6, 'spark'); st.quake = 0.4; snd('gears', on ? 1 : 1.12);

    toast((on ? g.msgOn : g.msgOff) || 'Clunk, clunk... The gear turned!', 2.8);
  }
  G.gearOn = gearOn;




  function needFlag(n) { const m = st.map, [k, a, b] = n; return k === 'f' ? a : k === 'clr' ? 'clr_' + m + '_' + a + ',' + b : 'pl lg pg'.includes(k) ? k + '_' + m + a : k + '_' + m + '_' + a + '_' + b; }
  function updateMechs(load) {
    const d = G.maps[st.map]; if (!d.mechs) return; if (load) st.mechN = {};
    d.mechs.forEach((mc, i) => {
      const id = 'mk_' + st.map + i, got = mc.need.filter(n => st.flags[needFlag(n)]).length, was = !!st.flags[id], done = was || got >= mc.need.length;
      if (done && (load || !was)) for (const [x, y, c] of mc.set) st.grid[y][x] = c;
      if (done && !was) {
        st.flags[id] = true;
        if (!load) {
          const r = st.room; for (const [x, y] of mc.set) if (r && Math.floor(x / RW) === r.rx && Math.floor(y / RH) === r.ry) { if (d.base[y][x] !== '&') fx_(x * T + 8, y * T + 8, 'puff'); else if (Math.random() < 0.3) fx_(x * T + 4 + Math.random() * 8, y * T + 4 + Math.random() * 8, 'bubble'); }
          for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.mech === i) { e.hidden = false; unstick(); fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'spark'); }
          st.quake = 0.3; snd('gears'); snd('solve', 1, 1, 0.3);
          toast(mc.msg || 'You hear distant machinery turning...', 2.8); if (mc.set.some(s => 'yO'.includes(s[2]))) buildQuick();
        }
      }
      if (!done && !load && mc.wait && got > (st.mechN[i] || 0)) toast(mc.wait.replace('{n}', got).replace('{N}', mc.need.length), 2.6);
      st.mechN[i] = got;
    });
  }



  function holeTarget(tx, ty) {
    const d = G.maps[st.map], r = { rx: Math.floor(tx / RW), ry: Math.floor(ty / RH) }, hr = (d.holes || []).find(h => tx >= h[0] && ty >= h[1] && tx < h[0] + h[2] && ty < h[1] + h[3]);
    let to = hr ? hr[4] : d.drop && d.drop[rkey(r)];
    if (to) { const [a, b] = to.split(',').map(Number); to = { rx: a, ry: b }; }
    else { const f = floorOf(r), F = f >= 0 && d.floors[f], F2 = F && d.floors[f + 1]; if (!F2) return null; to = { rx: r.rx - F.x + F2.x, ry: r.ry - F.y + F2.y }; if (floorOf(to) !== f + 1) return null; }
    const lx = tx - r.rx * RW, ly = ty - r.ry * RH; let best = null, bd = 1e9;
    for (let y = 2; y <= RH - 2; y++) for (let x = 1; x <= RW - 2; x++) {
      const X = to.rx * RW + x, Y = to.ry * RH + y, c = tileAt(X, Y), q = (x - lx) ** 2 + (y - ly) ** 2;
      if (q >= bd || !c || tiles[c].solid || tiles[c].water || tiles[c].lava || tiles[c].tide || tiles[c].cool || tiles[c].fall || tiles[c].phase || tiles[c].quick || tiles[c].poison || tiles[c].deep || 'uS'.includes(c)) continue;
      if (st.ents.some(o => o.solid && !o.dead && Math.abs(o.x - (X * T + 8)) < 14 && Math.abs(o.y - (Y * T + 14)) < 14)) continue;
      bd = q; best = [X, Y];
    }
    return best;
  }
  function fallHole(p, tx, ty) {
    const to = holeTarget(tx, ty); if (!to) return fallSky(p, true);
    p.hole = { t: 0, to, cx: tx * T + 8, cy: ty * T + 11 }; p.walk = 0; p.whirl = 0; stopCharge(p); p.atk = 0; p.pole = null;
    snd('fallDown');
  }

  function regrowShoots(dt, now) {
    if (!st.regrow || !st.regrow.length) return;
    st.regrow = st.regrow.filter(g => {
      if (!now && st.t < g.t) return true;
      const X = g.x * T + 8, Y = g.y * T + 14;
      if (!now && st.ents.concat([st.p]).some(o => o && !o.dead && (o === st.p || o.enemy || o.solid) && Math.abs(o.x - X) < 14 && Math.abs(o.y - Y) < 14)) { g.t = st.t + 1; return true; }
      if (st.grid[g.y][g.x] === '2') { st.grid[g.y][g.x] = '1'; if (!now) { fx_(X, Y - 6, 'leaf'); snd('grass', 0.8, 0.7); } }
      return false;
    });
  }

  const DUN_FLAGS = ['rm', 'clr', 'dr', 'cr', 'bz', 'qz', 'mz', 'lt', 'lg', 'sw', 'gb', 'sd', 'oz', 'ch', 'pg', 'pz', 'pl', 'az', 'bp', 'og', 'mk', 'rev', 'hid', 'lf', 'gr', 'sl', 'keys'];

  function dunEntry(name) {
    if (!G.maps[name] || !G.maps[name].dungeon) return null;
    for (const k in G.maps) for (const e of G.maps[k].exits || []) if (e.to === name && e.tx != null) return [e.tx, e.ty, e.dir != null ? e.dir : 1];
    for (const k in G.maps) { const v = G.maps[k].vortex; if (v && v.to === name) return [v.tx, v.ty, 0]; }
    return null;
  }
  function migrateDun(name, d) {
    const f = st.flags; for (const k of Object.keys(f)) if (DUN_FLAGS.some(p => k.startsWith(p + '_' + name))) delete f[k];
    for (const e of d.ents) { if (e.type === 'chest' && e.item === 'key') delete f[e.id]; if ((e.type === 'pot' || e.type === 'block') && e.key) delete f['pk_' + e.key]; }
    f['ver_' + name] = d.ver;
  }

  function warpTo(tx, ty, dir) {
    const p = st.p, f0 = floorOf(st.room);
    p.x = tx * T + 8; p.y = ty * T + 14; if (dir != null) p.dir = dir; p.safe = [p.x, p.y];
    p.atk = 0; p.kt = 0; p.whirl = 0; p.spin = 0; p.pole = null; p.leap = null; p.dash = null; p.air = 0; p.ivx = 0; p.ivy = 0; p.sinkT = 0; stopCharge(p);
    st.ents = st.ents.filter(e => e.type !== 'shot' && e.type !== 'fx' && e.type !== 'thunder' && e.type !== 'flag' && e.type !== 'puddle' && e.type !== 'wave');
    st.room = roomAt(p.x, p.y); enterRoom(); camTarget(true);
    const fl = G.maps[st.map].floors, f1 = floorOf(st.room); if (fl && f1 >= 0 && f1 !== f0) toast(`${G.maps[st.map].name}　${fl[f1].name}`, 2);
  }

  function reach(e, cx, cy, r, round) {
    if (e.type === 'bpart') return Math.abs(e.x - cx) < r + e.r && Math.abs(e.y - 7 - cy) < r + e.r;
    if (e.type === 'web') return cx > e.x0 - r && cx < e.x1 + r && cy > e.y - 18 - r && cy < e.y + 2 + r;
    if (e.type === 'snowroll') return Math.hypot(e.x - cx, e.y - e.r * 0.7 - cy) < r + e.r * 0.8;
    if ((e.boss && e.kind === 'demon') || e.type === 'dclone') { const a = e.type === 'dclone' ? (e.owner ? e.owner.air : 12) : e.air || 0, h = e.state === 'stun' || e.dying ? 50 : 62; return Math.abs(e.x - cx) < r + 15 && cy > e.y - a - h - r && cy < e.y - a + 4 + r; }
    if (e.boss && e.kind === 'catfish') { const w = e.state === 'stun' || e.state === 'fly' || e.state === 'hop' ? 22 : 18, h = e.state === 'stun' ? 18 : 24; return Math.abs(e.x - cx) < r + w && cy > e.y - h - r && cy < e.y + r; }
    if (e.boss && e.kind === 'mecha') return e.state === 'prone' ? Math.abs(e.x - cx) < r + 26 && cy > e.y - 34 - r && cy < e.y + 8 + r : Math.abs(e.x - cx) < r + 20 && cy > e.y - 58 - r && cy < e.y + r;
    if (e.boss && e.kind === 'toad') { const a = e.air || 0; return Math.abs(e.x - cx) < r + 26 && cy > e.y - a - 34 - r && cy < e.y - a + r; }
    if (e.boss && e.kind === 'drum') return Math.abs(e.x - cx) < r + 24 && cy > e.y - 44 - r && cy < e.y + r;
    if (e.boss && e.kind === 'queen') return Math.abs(e.x - cx) < r + 24 && cy > e.y - 34 - r && cy < e.y + r;
    if (e.boss && e.kind === 'wolf') return Math.abs(e.x - cx) < r + 20 && cy > e.y - (e.air || 0) - 28 - r && cy < e.y - (e.air || 0) + r;
    if (e.boss && e.kind === 'crow') { const a = e.air || 0, yy = Math.max(e.y - a - 28, Math.min(e.y - a - 4, cy)); return Math.hypot(e.x - cx, yy - cy) < r + 14; }
    if (e.boss) { const yy = Math.max(e.y - 38, Math.min(e.y - 6, cy)); return Math.hypot(e.x - cx, yy - cy) < r + 10; }
    return round ? Math.hypot(e.x - cx, e.y - 7 - cy) < r : Math.abs(e.x - cx) < r && Math.abs(e.y - 7 - cy) < r;
  }


  function bombDrift(e, dt) {
    const tx = Math.floor(e.x / T), ty = Math.floor((e.y - 2) / T), c = tileAt(tx, ty), d = G.maps[st.map]; e.afloat = c === 'r' || c === '~'; if (c !== 'r' && !(c === '~' && !d.indoor && d.flow)) return;
    const f = flowAt(tx, ty), k = f[2] * 0.5 * dt, nx = e.x + f[0] * k, ny = e.y + f[1] * k, ok = (x, y) => { const q = tiles[tileAt(Math.floor((x + f[0] * 5) / T), Math.floor((y - 2 + f[1] * 4) / T))]; return q && (!q.solid || q.water); };
    if (ok(nx, ny)) { e.x = nx; e.y = ny; }
  }
  function explode(x, y) {
    const p = st.p; fx_(x, y, 'boom'); st.quake = 0.3;
    snd('boom');
    for (const o of st.ents) if (o.enemy && !o.dead && reach(o, x, y, 26, true)) damage(o, 4, x, y, 'bomb');
    for (const o of st.ents) if (o.pot && !o.dead && Math.hypot(o.x - x, o.y - 7 - y) < 26) { o.grey = false; breakPot(o); }
    if (Math.hypot(p.x - x, p.y - 7 - y) < 22) hurt(2, x, y);
    let found = false; const todo = [], floor = G.maps[st.map].indoor ? 'k' : '_';
    for (let ty = Math.floor(y / T) - 2; ty <= Math.floor(y / T) + 2; ty++) for (let tx = Math.floor(x / T) - 2; tx <= Math.floor(x / T) + 2; tx++) if (tileAt(tx, ty) === 'v' && Math.hypot(tx * T + 8 - x, ty * T + 8 - y) <= 28) todo.push([tx, ty]);
    while (todo.length) {
      const [tx, ty] = todo.pop(); if (tileAt(tx, ty) !== 'v') continue;
      st.grid[ty][tx] = floor; st.flags['cr_' + st.map + '_' + tx + '_' + ty] = true; fx_(tx * T + 8, ty * T + 8, 'puff'); fx_(tx * T + 8, ty * T + 4, 'rubble'); found = true;
      todo.push([tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]);
    }
    if (found) snd('solve', 1, 1, 0.25);
    for (let a = 0; a < 8; a++) cutAt(x + Math.cos(a * Math.PI / 4) * 16, y + Math.sin(a * Math.PI / 4) * 16);
  }





  function addThunder(x, y, delay, warn) { st.ents.push({ type: 'thunder', x, y, t: -(delay || 0), warn: warn == null ? 0.9 : warn, hit: false, seed: Math.floor(Math.random() * 97) }); }
  function strike(e) {
    const p = st.p; let post = false;
    const fl = st.ents.find(o => o.type === 'flag' && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 40);
    if (fl) { e.x = fl.x; e.y = fl.y; fl.dead = true; }
    let best = null, bd = 30;
    for (let ty = Math.floor(e.y / T) - 3; ty <= Math.floor(e.y / T) + 3; ty++) for (let tx = Math.floor(e.x / T) - 3; tx <= Math.floor(e.x / T) + 3; tx++) {
      const c = tileAt(tx, ty); if (c !== 'e' && c !== 'g' && c !== '[') continue;
      const d = Math.hypot(tx * T + 8 - e.x, ty * T + 15 - e.y); if (d < bd) { bd = d; best = [tx, ty]; }
    }
    if (best) { e.x = best[0] * T + 8; e.y = best[1] * T + 15; post = true; }
    e.hit = true; st.flash = 0.3; st.quake = Math.max(st.quake || 0, 0.2); fx_(e.x, e.y - 4, 'zap');
    snd('thunder');
    if (post) { if (tileAt(best[0], best[1]) === '[') chargeLift(best[0], best[1]); else chargePost(best[0], best[1]); return; }
    if (Math.hypot(p.x - e.x, p.y - e.y) < 12 && !p.dash) hurt(bossHurt(2), e.x, e.y + 6);
    for (const o of st.ents) if (o.enemy && !o.dead && !o.boss && !o.under && Math.hypot(o.x - e.x, o.y - e.y) < 26) damage(o, 3, e.x, e.y, 'thunder');
    hitPots(e.x, e.y - 7, 16, true);
    for (let ty = Math.floor(e.y / T) - 1; ty <= Math.floor(e.y / T) + 1; ty++) for (let tx = Math.floor(e.x / T) - 1; tx <= Math.floor(e.x / T) + 1; tx++) if (tileAt(tx, ty) === 'U') lightBrazier(tx, ty);
  }

  function chargeLift(tx, ty) {
    const d = G.maps[st.map], i = (d.lifts || []).findIndex(l => (l[0] === tx && l[1] === ty) || (l[2] === tx && l[3] === ty)); if (i < 0) return;
    const l = d.lifts[i]; st.grid[l[1]][l[0]] = ']'; st.grid[l[3]][l[2]] = ']'; st.flags['lf_' + st.map + i] = true;
    fx_(tx * T + 8, ty * T + 4, 'zap'); fx_(tx * T + 8, ty * T - 4, 'spark'); snd('zap');
    snd('solve', 1, 1, 0.25);
    toast(d.liftMsg || 'The lift is charged and humming. Step on to ride it!', 2.6);
  }

  const roomHasUncharged = r => { for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === 'e') return true; return false; };
  function chargePost(tx, ty) {
    if (tileAt(tx, ty) !== 'e') return;
    { const b = st.ents.find(o => o.boss && o.kind === 'drum' && !o.dead && !o.dying); if (b) return drumCharge(b, tx, ty); }
    const d = G.maps[st.map], jingle = () => snd('solve', 1, 1, 0.25);
    st.grid[ty][tx] = 'g'; st.flags['ch_' + st.map + '_' + tx + '_' + ty] = true; fx_(tx * T + 8, ty * T - 10, 'spark'); snd('zap');
    let msg = null;
    (d.posts || []).forEach((g, i) => {
      if (st.flags['pg_' + st.map + i] || !g.need.every(([x, y]) => tileAt(x, y) === 'g')) return;
      st.flags['pg_' + st.map + i] = true; for (const [x, y, c] of g.set) { st.grid[y][x] = c; fx_(x * T + 8, y * T + 8, 'zap'); fx_(x * T + 8, y * T + 6, 'puff'); }
      msg = g.msg;
    });
    if (msg) { jingle(); toast(msg, 2.6); return; }
    const r = roomAt(tx * T + 8, ty * T + 8);
    if (d.dungeon && !roomHasUncharged(r)) for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.charge && rkey(roomAt(e.x, e.y)) === rkey(r)) { e.hidden = false; unstick(); fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'zap'); jingle(); toast('All rods charged! A chest appeared!', 2.4); return; }
    if (!st.flags.chhint) { st.flags.chhint = true; toast('The lightning rod is charged and glowing blue!', 2); }
  }

  function plantFlag(p) {
    const D = DIRS[p.dir]; let at = [p.x, p.y + 1];
    for (const d of [14, 9]) { const x = p.x + D[0] * d, y = p.y + D[1] * d + (D[1] < 0 ? 0 : 1); if (canStand({}, x, y)) { at = [x, y]; break; } }
    st.ents.push({ type: 'flag', x: at[0], y: at[1], t: 0 }); stopCharge(p); fx_(at[0], at[1] - 2, 'puff');
    snd('put', 1.1, 0.7); snd('cloak', 1.2, 0.6, 0.12);
  }

  function dashGo(p) {
    if (!st.flags.wheel) return;
    if (p.dash || (p.dashCd || 0) > 0) return; const D = DIRS[p.dir]; stopCharge(p);
    p.dash = { t: 0, dur: 0.32, dx: D[0], dy: D[1], hit: [] }; snd('dash'); fx_(p.x, p.y - 2, 'puff');
  }

  function updateDash(p, dt) {
    const q = p.dash; q.t += dt;
    if (!move(p, q.dx * 260 * dt, q.dy * 260 * dt)) q.t = q.dur;
    q.fx = (q.fx || 0) - dt; if (q.fx <= 0) { q.fx = 0.04; fx_(p.x - q.dx * 6, p.y - 2, 'burn'); }
    for (const e of st.ents) if (e.enemy && !e.dead && !e.under && !q.hit.includes(e) && reach(e, p.x + q.dx * 6, p.y - 7 + q.dy * 6, 11, true)) { q.hit.push(e); damage(e, 2, p.x - q.dx * 12, p.y - q.dy * 12, 'dash'); }
    hitPots(p.x + q.dx * 6, p.y - 7 + q.dy * 6, 10);
    if (q.t >= q.dur) { p.dash = null; p.dashCd = 0.2; }
  }




  function soakPoison(p, dt) {
    p.psnT = (p.psnT || 0) + dt; p.psnTick = (p.psnTick || 0) + dt;
    if (Math.random() < dt * 10) fx_(p.x + (Math.random() - 0.5) * 14, p.y - 1, 'bubble');
    if (!st.flags.psnhint) { st.flags.psnhint = true; toast('A poison bog! It drains your health!', 2.2); }
    if (p.psnTick >= 0.5) { p.psnTick = 0; poisonHit(p); if (p.hp <= 0) return; }
    if (p.psnT >= 1.2) {
      p.psnT = 0; p.psnTick = 0; toSafe(p); fx_(p.x, p.y - 8, 'puff'); snd('puff', 0.8);
      st.flags.psnN = (st.flags.psnN || 0) + 1;
      toast(st.flags.psnN < 2 ? 'You choked on the fumes and backed out!' : st.flags.wheel ? 'Too wide to wade... Press {dash} to dash across on the Wind-Fire Wheels!' : 'The bog is too wide to wade... If only you could dash across.', 2.6);
    }
  }

  function poisonHit(p) {
    if (p.inv > 0) return;
    if (!warded()) p.hp -= 1; p.inv = 0.4; stopCharge(p); st.hurtFx = Math.max(st.hurtFx || 0, 0.2); snd('poison');
    if (p.hp <= 0) playerDown();
  }

  const roomHasPoison = r => { for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === 'p') return true; return false; };
  function purifyAround(tx, ty) {
    let n = 0;
    for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
      if (tileAt(x, y) !== 'p') continue;
      st.grid[y][x] = 't'; st.flags['pz_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 10, 'purify'); n++;
    }
    if (!n) return;
    snd('drip');
    const r = roomAt(tx * T + 8, ty * T + 8);
    if (dun() && !roomHasPoison(r)) for (const e of st.ents) if (e.type === 'chest' && e.hidden && e.pure && rkey(roomAt(e.x, e.y)) === rkey(r)) { e.hidden = false; unstick(); fx_(e.x, e.y - 8, 'puff'); fx_(e.x, e.y - 8, 'spark'); snd('solve', 1, 1, 0.2); toast('All the poison is gone! A chest appeared!', 2.4); return; }
    if (!st.flags.pzhint) { st.flags.pzhint = true; toast('The poison bog is clear water now!', 2); }
  }

  function purifySource(tx, ty) {
    st.grid[ty][tx] = '-'; st.flags['sw_' + st.map + '_' + tx + '_' + ty] = true;
    for (let k = 0; k < 6; k++) fx_(tx * T + 8 + (Math.random() - 0.5) * 20, ty * T + 6 + (Math.random() - 0.5) * 12, 'purify'); fx_(tx * T + 8, ty * T + 4, 'splash');
    snd('pure'); st.quake = 0.3;
  }

  function dissolveToxic(tx, ty) {
    const todo = [[tx, ty]], floor = G.maps[st.map].indoor ? 'k' : '_';
    while (todo.length) {
      const [x, y] = todo.pop(); if (tileAt(x, y) !== 'a') continue;
      st.grid[y][x] = floor; st.flags['az_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 8, 'purify'); fx_(x * T + 8, y * T + 4, 'puff');
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    snd('pure'); snd('get', 1, 1, 0.3); toast('The pure water washed the miasma away!');
  }


  function jamBlades(tx, ty) {
    const floor = G.maps[st.map].indoor ? 'k' : '_', q = [[tx, ty]];
    while (q.length) { const [x, y] = q.pop(); if (tileAt(x, y) !== '%') continue; st.grid[y][x] = floor; st.flags['gb_' + st.map + '_' + x + '_' + y] = true; fx_(x * T + 8, y * T + 2, 'spark'); fx_(x * T + 8, y * T + 8, 'puff'); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    st.quake = 0.2; snd('clang', 0.9); snd('gears', 0.9, 0.8, 0.06);
    toast('The blade wheels jammed! The gate fell apart!', 2.2);
  }
  function mudSplit(e) {
    countKill(e);
    e.dead = true; fx_(e.x, e.y - 6, 'mudsplat'); snd('squish', 0.8);
    for (const s of [-1, 1]) { const x = canStand({}, e.x + s * 10, e.y) ? e.x + s * 10 : e.x; st.ents.push({ type: 'mudlet', x, y: e.y, hp: 1, enemy: true, poison: true, flash: 0.2, kt: 0.2, kvx: s * 90, kvy: 0, t: Math.random(), room: e.room, bounds: e.bounds }); }
    if (!st.flags.mdhint) { st.flags.mdhint = true; toast('The Mud Blob split into two small ones!', 2.2); }
  }

  function sporeBurst(e) {
    const p = st.p; fx_(e.x, e.y - 8, 'spore'); snd('spore');
    if (Math.hypot(p.x - e.x, (p.y - e.y) * 1.3) < 30) hurt(bossHurt(2), e.x, e.y);
  }



  const BOSS = {
    bamboo: { hp: 20, init: () => ({ solid: true }) },
    catfish: { hp: 20, init: d => {
      const r = roomOfDef(d), [px, py, pw, ph] = d.pool, x0 = (r.rx * RW + px) * T, y0 = (r.ry * RH + py) * T;
      return { pool: { x0, y0, x1: x0 + pw * T, y1: y0 + ph * T }, riseT: 2, cnt: 0, mouth: 0 };
    } },
    crow: { hp: 20, init: () => ({ air: 120, vis: 1, riseT: 2.4, tinks: 0 }) },
    wolf: { hp: 20, init: () => ({ air: 90, vis: 1, riseT: 1.6, tinks: 0, armor: 2, melt: 0, face: -1 }) },
    general: { hp: 20, init: () => ({ riseT: 2.2, tinks: 0, shade: false, face: -1, dT: 0, wind: 0.65 }) },
    queen: { hp: 20, init: () => ({ riseT: 2.2, tinks: 0, n: 0, face: -1 }) },
    drum: { hp: 20, init: () => ({ riseT: 1.6, tinks: 0, face: -1, drums: 5 }) },
    toad: { hp: 20, init: () => ({ air: 140, vis: 1, riseT: 1.4, tinks: 0, face: -1, noGape: 0 }) },
    mecha: { hp: 20, init: () => ({ vis: 1, riseT: 1.6, tinks: 0, face: -1, acts: 0, arm: 1, arms: 2 }) },
    demon: { hp: 30, init: () => ({ vis: 0, riseT: 2.2, tinks: 0, face: -1, acts: 0, air: 14, elem: null, barrier: false, layers: 2, barHp: 0, wins: 0 }) }
  };
  const BOSS_SPOTS = [[0.5, 0.45], [0.25, 0.5], [0.75, 0.5], [0.35, 0.8], [0.65, 0.8], [0.5, 0.68]];
  function bossIntro(e) {
    st.banner = { s: e.name, t: 2.6 }; e.shake = 2.2; e.hinted = false;
    snd('bossIn');
    if (e.kind === 'catfish') { fx_(e.x, e.y - 4, 'splash'); snd('splash', 0.8); snd('roar', 0.8, 1, 0.3); }
    if (e.kind === 'crow') snd('caw', 1, 1, 0.25);
    if (e.kind === 'wolf') { snd('howl', 0.9, 1, 0.3); }
    if (e.kind === 'general') { snd('roar', 0.7, 1, 0.4); }
    if (e.kind === 'queen') { snd('hiss'); fx_(e.x, e.y - 4, 'sand'); st.quake = 0.4; }
    if (e.kind === 'mecha') { [0, 1, 2].forEach(i => snd('clack', 0.8 - i * 0.1, 1.6, i * 0.22)); snd('spin', 0.8, 1, 0.7); }
    if (e.kind === 'toad') { snd('croak', 0.7, 1.2); snd('croak', 0.65, 1.2, 0.42); }
    if (e.kind === 'demon') { snd('rumble', 0.8); snd('omen', 1, 1, 1.1); }
    if (e.kind === 'drum') { addThunder(e.x, e.y, 0.1, 0.3); snd('drum3', 1, 1, 0.7); }
  }

  function updateBoss(e, dt) {
    if (e.dying) {
      e.dying -= dt; e.boomT = (e.boomT || 0) - dt;
      if (e.boomT <= 0 && e.dying > 0.4) { e.boomT = 0.24; fx_(e.x + (Math.random() - 0.5) * 30, e.y - 6 - Math.random() * (e.kind === 'catfish' ? 16 : e.kind === 'crow' || e.kind === 'wolf' || e.kind === 'queen' ? 22 : 36), 'boom'); snd('boom', 0.85 + Math.random() * 0.4, 0.6); }
      e.vis = Math.max(0, Math.min(1, e.dying / 1.2));
      if (e.dying <= 0) bossDead(e);
      return;
    }
    e.shake = Math.max(0, e.shake - dt); e.wake = 0; if (e.tough > 0) e.tough -= dt;
    e.st += dt;
    if (e.kind === 'demon') updateDemon(e, dt); else if (e.kind === 'mecha') updateMecha(e, dt); else if (e.kind === 'toad') updateToad(e, dt); else if (e.kind === 'drum') updateDrum(e, dt); else if (e.kind === 'queen') updateQueen(e, dt); else if (e.kind === 'catfish') updateCatfish(e, dt); else if (e.kind === 'general') updateGeneral(e, dt); else if (e.kind === 'wolf') updateWolf(e, dt); else if (e.kind === 'crow') updateCrow(e, dt); else updateBamboo(e, dt);
  }

  function bossTink(e) {
    if (!e.tink || st.t - e.tink > 0.25) { e.tink = st.t; fx_(e.x, e.y - 12, 'spark'); snd('clang', 1.1, 0.8); }
    if (!e.hinted && e.kind === 'catfish') { e.hinted = true; toast('Its slippery hide blunts your blows!', 2.4); }
    if (e.kind === 'queen') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('Her hard shell blunts your blows!', 2.4); }
      else if (e.tinks === 6) toast(e.cut ? 'Wait till she bursts out and gets dizzy, then hit!' : 'Dodge her stinger! Hit her tail while it\'s stuck!', 3);
    }
    if (e.kind === 'general') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('His armor blunts your blows!', 2.4); }
      else if (e.tinks === 6) toast(genLamps(e).length ? 'Lure him into the candlelight, then strike!' : 'Light the candles with the Fire Gourd, then lure him in!', 3);
    }
    if (e.kind === 'wolf') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('Its ice armor blunts your blows!', 2.4); }
      else if (e.tinks === 8) toast(e.armor === 1 ? 'Cracked! Use the Fire Gourd again!' : 'Stand by a pillar and lure it in!', 3);
    }
    if (e.kind === 'demon') {
      e.tinks++;
      if (!e.hinted || e.tinks % 6 === 0) { e.hinted = true; toast(demonHint(e, e.tinks >= 6), 3); }
    }
    if (e.kind === 'mecha') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('His wooden armor blunts your blows!', 2.4); }
      else if (e.tinks === 6) toast('Make him punch a wall, then hit the fist!', 3);
    }
    if (e.kind === 'toad') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('His thick, sticky skin blunts your blows!', 2.4); }
      else if (e.tinks === 6) toast('Clear his poison with the Purity Vase!', 3);
    }
    if (e.kind === 'drum') {
      e.tinks++;
      if (!e.hinted) { e.hinted = true; toast('It tenses up and blunts your blows!', 2.4); }
      else if (e.tinks === 6) toast('Stand by a glowing lightning rod and make it crash!', 3);
    }
  }





  const BOSS_FAST = [1, 0.85, 0.7], winT = e => 2 - e.phase * 0.1, BREAK = { crow: 'bolt', wolf: 'flame', toad: 'pureShot', mecha: 'ring' };
  function bossKey(e, src) { return !!src && (e.kind === 'demon' ? !!(e.barrier && e.elem && DEMON_EL[e.elem].src === src) : BREAK[e.kind] === src); }
  function bossPhase(e) { if (e.phase < 3 && e.hp <= e.max * (3 - e.phase) / 3) { e.phase++; toast(e.phase === 2 ? `${e.name} is angry!` : `${e.name} is in a wild rage!`); snd('rage'); } }
  function bossChip(e, n) {
    if (n > 0) { e.hp -= n * (1 / 3 + (e.soft || 0)); e.flash = 0.35; chips(e, 4, 40, 80); snd(st.p.hero ? 'hitSword' : 'hitStaff', 0.75, 0.6); hitStop(0.03); if (e.hp <= 0) { bossDown(e); return 0; } }
    bossTink(e); return 0;
  }
  function bossDefend(e, n, src) {
    const K = e.kind, S = e.state;
    if (K === 'demon') { if (!demonGuard(e, src, n)) return 0; return Math.min(n, e.hp - e.max * (3 - e.phase) / 3 + 0.01); }
    if (K === 'wolf') { if (!e.armor) return n; if (src === 'flame') { wolfMelt(e); return 0; } return bossChip(e, n); }
    if (K === 'mecha') { if (src === 'ring') { mechaJam(e); return 0; } return S === 'jam' || !e.arms ? n : bossChip(e, n); }
    if (K === 'toad') { if (src === 'pureShot' && S !== 'stun' && S !== 'choke') { toadDouse(e); return 0; } if (S === 'stun' || S === 'choke') return n; if (e.bog) return bossChip(e, n); if (S !== 'recover' && bossSore(e, n, 8)) toadGo(e, 'recover'); return n; }
    if (K === 'general') { if (!e.lit) return bossChip(e, n); if (S !== 'stagger' && bossSore(e, n, 10)) genGo(e, 'stagger'); return n; }
    if (K === 'queen') return S === 'stun' || S === 'daze' ? n : bossChip(e, n);
    if (K === 'drum' || K === 'catfish') return S === 'stun' ? n : bossChip(e, n);
    return n;
  }

  function bossPart(e, x, y, r) {
    if (!e.part || e.part.dead) { e.part = { type: 'bpart', own: e, hp: 1, enemy: true, ghost: true, fixed: true, minion: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, room: e.room, bounds: e.bounds }; st.ents.push(e.part); }
    Object.assign(e.part, { x, y: y + 7, r });
  }
  function partOff(e) { if (e.part) { e.part.dead = true; e.part = null; } }
  function partHit(q, n) {
    const e = q.own; if (e.dying || e.dead || !(n > 0)) return;
    e.hp -= n; q.flash = 0.3; st.ents.push({ type: 'fx', kind: 'hitspark', x: q.x, y: q.y - 7, t: 0, life: 0.2, a: Math.random() }); chips(q, 5, 60, 90); snd(st.p.hero ? 'hitSword' : 'hitStaff'); hitStop(0.07);
    if (e.hp <= 0) { partOff(e); bossDown(e); }
  }
  function bossRay(e, ox, oy, max) { const b = e.bounds; let l = 0; while (l < max) { const x = ox + e.ax * (l + 4), y = oy + e.ay * (l + 4); if (shotBlocked(x, y) || x < b[0] || x > b[2] || y > b[3] + 2) break; l += 4; } return l; }

  function bossSees(e) {
    const p = st.p, ox = e.x, oy = e.y - 8, dx = p.x - ox, dy = p.y - 6 - oy, n = Math.ceil(Math.hypot(dx, dy) / 4); for (let i = 1; i < n; i++) if (shotBlocked(ox + dx * i / n, oy + dy * i / n)) return false; return true;
  }
  function bossCamp(e, dt) { const p = st.p; if (e.cx == null || Math.hypot(p.x - e.cx, p.y - e.cy) > 28) { e.cx = p.x; e.cy = p.y; e.camp = 0; } else e.camp += dt; return e.camp; }

  function bossRoute(e, free, ok) {
    const p = st.p, b = e.bounds, S = 8, w = Math.floor((b[2] - b[0]) / S) + 1, h = Math.floor((b[3] - b[1]) / S) + 1, F = new Int8Array(w * h), px = i => b[0] + (i % w) * S, py = i => b[1] + Math.floor(i / w) * S;
    const can = i => F[i] || (F[i] = free(e, px(i), py(i)) ? 1 : -1), from = new Int16Array(w * h).fill(-2), D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]; let s = -1, sd = 400;
    for (let i = 0; i < w * h; i++) { const d = (px(i) - e.x) ** 2 + (py(i) - e.y) ** 2; if (d < sd && can(i) > 0) { sd = d; s = i; } } if (s < 0) return null;
    const Q = [s]; from[s] = -1; let end = -1, near = s, nd = 1e9;
    for (let q = 0; q < Q.length; q++) {
      const i = Q[q], X = px(i), Y = py(i); if (ok(X, Y)) { end = i; break; } const d = Math.hypot(X - p.x, Y - p.y); if (d < nd) { nd = d; near = i; }
      const cx = i % w, cy = Math.floor(i / w); for (const [a, c] of D8) { const x = cx + a, y = cy + c, j = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || from[j] !== -2 || can(j) < 0 || (a && c && (can(cy * w + x) < 0 || can(y * w + cx) < 0))) continue; from[j] = i; Q.push(j); }
    }
    const L = []; for (let i = end < 0 ? near : end; i >= 0; i = from[i]) L.push([px(i), py(i)]); return L.reverse();
  }
  function bossStep(e, free, ok, s) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, go = (ux, uy, m) => { const nx = e.x + ux * m, ny = e.y + uy * m; if (free(e, nx, e.y)) e.x = nx; if (free(e, e.x, ny)) e.y = ny; };
    if (ok(e.x, e.y)) { e.path = null; go(dx / d, dy / d, s); return false; }
    let clear = true; for (let k = 6; k < d; k += 6) { const x = e.x + dx / d * k, y = e.y + dy / d * k; if (ok(x, y)) break; if (!free(e, x, y)) { clear = false; break; } }
    if (clear) { e.path = null; go(dx / d, dy / d, s); return false; }
    if (!e.path || !e.path.length || st.t - e.pathT > 0.25) { e.path = bossRoute(e, free, ok); e.pathT = st.t; if (e.path && e.path.length > 1 && Math.hypot(e.path[1][0] - e.x, e.path[1][1] - e.y) < 12) e.path.shift(); }
    if (!e.path) { go(dx / d, dy / d, s); return true; }
    while (s > 0 && e.path.length) { const [x, y] = e.path[0], gx = x - e.x, gy = y - e.y, q = Math.hypot(gx, gy); if (q <= s) { e.x = x; e.y = y; s -= q; e.path.shift(); } else { go(gx / q, gy / q, s); s = 0; } }
    return true;
  }
  function nearFree(e, free, x, y) { for (let r = 0; r <= 64; r += 4) for (let i = 0; i < (r ? 16 : 1); i++) { const a = i * 0.3927, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (free(e, X, Y)) return [X, Y]; } return null; }

  function bossSore(e, n, lim) { e.sore = (e.sore || 0) + n; if (e.sore < lim) return false; e.sore = 0; return true; }
  function bossOrb(e) { const ox = st.p.x < e.x ? -26 : 26; st.ents.push({ type: 'pick', kind: 'orb', x: canStand({}, e.x + ox, e.y + 4) ? e.x + ox : e.x, y: e.y + 4, life: 8, t: 0 }); }
  function bossGuarded(e) {
    if (!(e.tough > 0)) return false;
    fx_(e.x, e.y - (e.air || 0) - 20, 'shimmer'); snd('clang', 1.3, 0.6);
    if (!e.tghHint) { e.tghHint = true; toast(`${e.name} is on guard! Use items once the gold glow fades!`, 2.6); }
    return true;
  }
  function bossWake(e, kind, tough) {
    const p = st.p, oy = e.kind === 'demon' ? 24 : 12, n = 4 + e.phase * 2, a0 = Math.atan2(p.y - 7 - (e.y - oy), p.x - e.x);
    e.tough = tough || 0; fx_(e.x, e.y - 12, 'boom'); st.quake = Math.max(st.quake || 0, 0.25); snd('stomp', 0.9);
    if (Math.hypot(p.x - e.x, p.y - e.y) < 33) hurt(bossHurt(2), e.x, e.y);
    for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * 6.283; st.ents.push({ type: 'shot', kind, x: e.x + Math.cos(a) * 12, y: e.y - oy + Math.sin(a) * 8, vx: Math.cos(a) * 92, vy: Math.sin(a) * 92, life: 3, t: 0 }); }
  }








  const CROW_FAST = [1, 0.85, 0.7], crowLit = e => !(e.state === 'stun' || e.state === 'fall' || (e.state === 'reignite' && !e.fired));
  function crowGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { fan: 0.5, rain: 0.6, reignite: 0.6 }[s] || 0; if (e.shake) snd('caw', 1.25, 0.5); }
  function crowSinge(e, n) {
    e.hp -= n / 3; e.flash = 0.35; e.tinks++; fx_(e.x, e.y - e.air - 16, 'spark'); chips(e, 4, 40, 80); snd(st.p.hero ? 'hitSword' : 'hitStaff', 0.75, 0.6); hitStop(0.03);
    if (e.hp <= 0) return bossDown(e);
    if (e.tinks === 2) toast('His flames blunt your blows!', 2.4);
    else if (e.tinks === 12 && !e.wet) toast(st.p.items.includes('water') ? 'Douse him with the Water Dragon Pearl!' : 'You need the Water Dragon Pearl from the Sunken Palace...', 3);
  }
  function crowSpot(e) { const b = e.bounds; return [b[0] + 24 + Math.random() * (b[2] - b[0] - 48), b[1] + 40 + Math.random() * (b[3] - b[1] - 90)]; }
  function crowGround(e) {
    const b = e.bounds, ok = (x, y) => canStand({}, x - 8, y) && canStand({}, x + 8, y); let best = [e.x, e.y], bd = 1e9;
    for (let y = b[1] + 8; y < b[3]; y += 8) for (let x = b[0] + 10; x < b[2] - 8; x += 8) { const d = Math.hypot(x - e.x, y - e.y); if (d < bd && ok(x, y)) { bd = d; best = [x, y]; } }
    return best;
  }
  function crowDouse(e) {
    if (!['hover', 'fan', 'swoop', 'climb', 'rain'].includes(e.state)) return bossTink(e);
    if (e.blaze > 0) {
      fx_(e.x, e.y - e.air - 14, 'steam'); snd('steam', 1.2, 0.7);
      if (!e.blzHint) { e.blzHint = true; toast('He\'s so hot the water steams off! Wait till the fire weakens!', 2.8); }
      return;
    }
    e.hp -= 1; e.flash = 0.3; if (e.hp <= 0) return bossDown(e);
    e.wet = (e.wet || 0) + 1; e.combo = 0; const g = crowGround(e); e.fx0 = e.x; e.fy0 = e.y; e.a0 = e.air; e.gx = g[0]; e.gy = g[1]; crowGo(e, 'fall');
    fx_(e.x, e.y - e.air - 14, 'steam'); fx_(e.x, e.y - e.air - 8, 'splash'); snd('steam'); snd('splash');
    if (e.wet < 3) toast(e.wet === 1 ? 'The flames are out! Attack!' : 'Fire\'s out! It\'ll flare when he wakes!', 2);
  }
  function updateCrow(e, dt) {
    const p = st.p, ph = e.phase, fast = CROW_FAST[ph - 1], b = e.bounds;
    if (e.blaze > 0) e.blaze -= dt;
    if (ph < 3 && e.hp <= e.max * (3 - ph) / 3) { e.phase++; toast(ph === 1 ? `${e.name} is angry!` : `${e.name} is in a wild rage!`); snd('rage'); }
    const toward = (tx, ty, sp) => { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d > 1) { const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; } };
    const fly = rest => { crowGo(e, 'hover'); e.goal = crowSpot(e); e.rest = rest == null ? [0.9, 0.7, 0.45][e.phase - 1] : rest; e.dives = 0; };
    const pick = () => { const c = ['fan', 'swoop'].concat(e.phase >= 2 ? ['rain'] : []).filter(s => s !== e.last); e.last = c[Math.floor(Math.random() * c.length)]; crowGo(e, e.last); };

    const next = () => { e.dives = 0; if (e.phase >= 2 && (e.combo || 0) < e.phase - 1 && Math.random() < 0.6) { e.combo = (e.combo || 0) + 1; pick(); } else { e.combo = 0; fly(); } };
    const fireball = (a, v) => { const sy = e.y - e.air - 12; st.ents.push({ type: 'shot', kind: 'fire', x: e.x + Math.cos(a) * 10, y: sy + Math.sin(a) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 3, t: 0 }); };
    switch (e.state) {
      case 'rise':
        e.air = 30 + 90 * Math.max(0, 1 - e.st / e.riseT); e.under = e.st < e.riseT;
        if (e.st >= e.riseT) { e.under = false; fly(); }
        break;
      case 'hover':
        toward(e.goal[0], e.goal[1], 60 / fast); e.air += (30 - e.air) * Math.min(1, dt * 4);
        if (e.st >= e.rest) pick();
        break;
      case 'fan': {
        const volleys = ph >= 2 ? 2 : 1, w = 0.5 * fast, gap = 0.5 * fast;
        e.air += (30 - e.air) * Math.min(1, dt * 4);
        if (e.fired < volleys && e.st >= w + e.fired * gap) {
          e.fired++; const n = ph >= 2 ? 7 : 5, sy = e.y - e.air - 12, a0 = Math.atan2(p.y - 7 - sy, p.x - e.x) + (e.fired === 2 ? 0.13 : 0);
          for (let i = 0; i < n; i++) fireball(a0 + (i - (n - 1) / 2) * 0.26, 95 + ph * 5);
          snd('shotFire');
        }
        if (e.st >= w + volleys * gap) next();
        break;
      }
      case 'swoop': {
        const wind = 0.75 * fast;
        if (e.st < wind) { e.air += (42 - e.air) * Math.min(1, dt * 5); if (e.st < wind - 0.2) { e.tx = p.x; e.ty = p.y; } break; }
        if (!e.fired) {
          e.fired = 1; e.fx0 = e.x; e.fy0 = e.y; e.a0 = e.air;
          const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy) || 1;
          e.ex = Math.max(b[0] + 12, Math.min(b[2] - 12, e.tx + dx / d * 30)); e.ey = Math.max(b[1] + 12, Math.min(b[3] - 4, e.ty + dy / d * 30));
          e.dur = Math.max(0.35, Math.hypot(e.ex - e.x, e.ey - e.y) / (240 + ph * 20)); snd('swoop');
        }
        const k = Math.min(1, (e.st - wind) / e.dur); e.x = e.fx0 + (e.ex - e.fx0) * k; e.y = e.fy0 + (e.ey - e.fy0) * k; e.air = e.a0 + (6 - e.a0) * Math.min(1, k * 1.3);
        if (e.air < 20 && Math.abs(e.x - p.x) < 16 && Math.abs(e.y - p.y) < 12) hurt(bossHurt(2), e.x, e.y);
        if (k >= 1) crowGo(e, 'climb');
        break;
      }
      case 'climb':
        e.air += (30 - e.air) * Math.min(1, dt * 3);
        if (e.st >= 0.6 * fast) { e.dives = (e.dives || 0) + 1; if (e.dives < ph) crowGo(e, 'swoop'); else next(); }
        break;
      case 'rain':
        e.air += (30 - e.air) * Math.min(1, dt * 4);
        if (!e.fired && e.st >= 0.6 * fast) {
          e.fired = 1; snd('burn', 1.1); addSpike(p.x, p.y, 0, 0.8, 'fire');
          for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, r = 24 + Math.random() * 40; addSpike(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7, 0.15 + i * 0.1, 0.8, 'fire'); }
        }
        if (e.st >= 1.4 * fast) next();
        break;
      case 'fall': {
        const k = Math.min(1, e.st / 0.45); e.air = e.a0 * (1 - k); e.x = e.fx0 + (e.gx - e.fx0) * k; e.y = e.fy0 + (e.gy - e.fy0) * k;
        if (k >= 1) {
          e.air = 0; crowGo(e, 'stun'); fx_(e.x, e.y - 4, 'puff'); snd('bossFall', 1.25, 0.8); st.quake = 0.15;
          const ox = p.x < e.x ? -24 : 24; st.ents.push({ type: 'pick', kind: 'orb', x: canStand({}, e.x + ox, e.y + 4) ? e.x + ox : e.x, y: e.y + 4, life: 8, t: 0 });
        }
        break;
      }
      case 'stun': if (e.st >= 1.7 - ph * 0.1) crowGo(e, 'reignite'); break;
      case 'reignite':
        if (!e.fired && e.st >= 0.6) {
          e.fired = 1; e.blaze = 4 + ph * 0.5; fx_(e.x, e.y - 12, 'boom'); snd('burn', 0.8, 1.2); if (Math.hypot(p.x - e.x, p.y - e.y) < 34) hurt(bossHurt(2), e.x, e.y);
          const n = 4 + ph * 2, a0 = Math.atan2(p.y - 7 - (e.y - 12), p.x - e.x); for (let i = 0; i < n; i++) fireball(a0 + (i + 0.5) / n * 6.283, 90);
        }
        if (e.st >= 0.6) e.air += (30 - e.air) * Math.min(1, dt * 4);
        if (e.st >= 1.1) { e.combo = 0; fly(0.3 * fast); }
        break;
    }
  }








  function toadGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = s === 'tongue' ? 0.45 : 0; if (s === 'gape') snd('inhale'); }
  function toadFree(e, x, y) { const b = e.bounds; return x > b[0] + 18 && x < b[2] - 18 && y > b[1] + 6 && y < b[3] + 2 && canStand({}, x - 18, y) && canStand({}, x + 18, y) && canStand({}, x, y); }
  function toadDouse(e) {
    if (e.state !== 'gape' || e.st < 0.15) { fx_(e.x, e.y - 14, 'splash'); return; }
    if (bossGuarded(e)) return;
    e.hp -= 1; e.flash = 0.3; if (e.hp <= 0) return bossDown(e);
    toadGo(e, 'choke'); fx_(e.x, e.y - 18, 'splash'); fx_(e.x, e.y - 14, 'purify');
    snd('pure'); [0, 1, 2].forEach(i => snd('croak', 1.4, 0.7, 0.15 + i * 0.16));
    toast('He choked on the pure water and toppled over!', 2.2);
  }

  function toadPuddle(x, y) {
    const L = st.ents.filter(o => o.type === 'puddle' && !o.dead); if (L.length >= 10 || L.some(o => Math.abs(o.x - x) < 17 && Math.abs(o.y - y) < 10)) return;
    if (canStand({}, x, y)) st.ents.push({ type: 'puddle', big: true, x, y, t: 0, life: 9999 });
  }
  const toadBog = e => st.ents.some(o => o.type === 'puddle' && !o.dead && Math.abs(o.x - e.x) < 24 && Math.abs(o.y - e.y) < 13);
  function toadLand(e, big) {
    st.quake = Math.max(st.quake || 0, big ? 0.4 : 0.15); fx_(e.x - 22, e.y - 2, 'puff'); fx_(e.x + 22, e.y - 2, 'puff'); snd('stomp', big ? 0.85 : 1.2, big ? 1 : 0.6);
    st.ents.push({ type: 'wave', x: e.x, y: e.y, t: 0, r0: 22, v: big ? 130 : 100, max: big ? 130 : 42, hit: false });
    const p = st.p; if (big && !p.leap && Math.abs(p.x - e.x) < 26 && Math.abs(p.y - e.y) < 14) hurt(bossHurt(3), e.x, e.y);
  }
  function updateToad(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, b = e.bounds; bossPhase(e); const fast = BOSS_FAST[e.phase - 1];
    { const was = e.bog; e.bog = toadBog(e); if (was && !e.bog && (e.air || 0) < 5 && ['idle', 'tongue', 'rest'].includes(e.state)) { e.tx = null; e.tlen = 0; toadGo(e, 'rest'); e.restT = 1.2; e.shake = 0.3; snd('croak', 1.4, 0.8); }  if (e.bog === false && was && !e.dryHint && (e.air || 0) < 5) { e.dryHint = true; toast('His skin dried out on the clean ground! Get him!', 2.4); } if (!e.bog && !e.under && (e.air || 0) < 5 && Math.random() < dt * 7) fx_(e.x + (Math.random() - 0.5) * 36, e.y - 18, 'steam'); }
    switch (e.state) {
      case 'rise':
        e.air = 140 * Math.max(0, 1 - e.st / e.riseT) ** 2; e.under = e.air > 30;
        if (e.st >= e.riseT) { e.air = 0; e.under = false; toadLand(e, false); st.quake = 0.4; toadPuddle(e.x, e.y); toadPuddle(e.x + 40, e.y + 14); toadGo(e, 'idle'); }
        break;
      case 'idle':
        if (e.st >= 0.8 * fast) {
          const opt = ['hop', 'gape', 'tongue']; if (e.phase >= 2) opt.push('leap');
          let c = opt.filter(s => s !== e.last && !(s === 'gape' && e.tough > 0)); if (dist > 120) c = c.filter(s => s !== 'tongue');
          e.last = e.noGape >= 2 && !(e.tough > 0) ? 'gape' : c[Math.floor(Math.random() * c.length)]; e.noGape = e.last === 'gape' ? 0 : e.noGape + 1; e.hops = 0; e.leaps = 0; toadGo(e, e.last);
        }
        break;
      case 'hop': {
        if (!e.fired) { e.fired = 1;
          const w = !e.bog && Math.random() < 0.5 && st.ents.filter(o => o.type === 'puddle' && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 110).sort((m, n) => Math.hypot(m.x - e.x, m.y - e.y) - Math.hypot(n.x - e.x, n.y - e.y))[0], hx = w ? w.x - e.x : dx, hy = w ? w.y - e.y : dy, hd = Math.hypot(hx, hy);
          const a = Math.atan2(hy, hx), d = Math.min(56, w ? hd : Math.max(0, hd - 20)); e.hx0 = e.x; e.hy0 = e.y; e.hx1 = e.x + Math.cos(a) * d; e.hy1 = e.y + Math.sin(a) * d * (w ? 1 : 0.8); if (!toadFree(e, e.hx1, e.hy1)) { let q = null, bd = 1e9; const X = e.x + hx, Y = e.y + hy; for (const m of [1, 0.75, 0.5]) for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) { const x = e.x + Math.cos(a + o) * 56 * m, y = e.y + Math.sin(a + o) * 45 * m, z = Math.hypot(x - X, y - Y); if (z < bd && toadFree(e, x, y)) { bd = z; q = [x, y]; } } [e.hx1, e.hy1] = q || [e.x, e.y]; }  snd('croak', 1.2, 0.5); }
        const k = Math.min(1, e.st / (0.5 * fast)), nx = e.hx0 + (e.hx1 - e.hx0) * k, ny = e.hy0 + (e.hy1 - e.hy0) * k;
        if (toadFree(e, nx, ny)) { e.x = nx; e.y = ny; } e.air = Math.sin(k * Math.PI) * 22;
        if (k >= 1) { e.air = 0; toadLand(e, false); e.hops++; if (e.hops < e.phase + 1) { e.st = 0; e.fired = 0; } else { if (e.phase >= 2 && !e.bog && Math.random() < 0.5) toadPuddle(e.x, e.y); toadGo(e, 'idle'); } }
        break;
      }
      case 'tongue': {
        const wind = 0.65 * fast, ox = e.x, oy = e.y - 12;
        if (e.st < wind - 0.3 || e.tx == null) { const a = Math.atan2(p.y - 7 - oy, p.x - ox); e.tx = Math.cos(a); e.ty = Math.sin(a); }
        if (e.st < wind) break;
        if (!e.fired) { e.fired = 1; snd('lash'); }
        const s = e.st - wind; e.tlen = s < 0.16 ? s / 0.16 * 110 : Math.max(0, 110 * (1 - (s - 0.16) / 0.3));
        const qx = p.x - ox, qy = p.y - 7 - oy, along = qx * e.tx + qy * e.ty, perp = Math.abs(-qx * e.ty + qy * e.tx);
        if (along > 0 && along < e.tlen && perp < 8) hurt(bossHurt(2), ox, oy);
        if (s >= 0.46) { e.tx = null; e.tlen = 0; toadGo(e, 'idle'); }
        break;
      }
      case 'gape': {
        const open = 1.6 * (e.phase >= 2 ? 0.85 : 1);
        if (Math.random() < dt * 8) fx_(e.x + (Math.random() - 0.5) * 16, e.y - 14, 'bubble');
        if (e.st >= open && !e.fired) {
          e.fired = 1; const n = e.phase >= 2 ? 7 : 5, a0 = Math.atan2(p.y - 7 - (e.y - 12), p.x - e.x);
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; st.ents.push({ type: 'shot', kind: 'bubble', bub: true, x: e.x + Math.cos(a) * 14, y: e.y - 12 + Math.sin(a) * 8, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, life: 1.2 + Math.random() * 0.8, t: 0 }); }
          snd('bubble', 0.8);
        }
        if (e.st >= open + 0.6) toadGo(e, 'idle');
        break;
      }
      case 'leap': {
        const up = 0.35, hang = 1.3 * fast;
        if (e.st < up) { e.air = e.st / up * 160; e.under = e.air > 60; break; }
        if (!e.fired) { e.fired = 1; snd('swoop', 1.2, 0.7); }
        if (e.st < up + hang) {
          e.air = 160;
          if (e.st < up + hang - 0.4) { const gx = Math.max(b[0] + 22, Math.min(b[2] - 22, p.x)), gy = Math.max(b[1] + 8, Math.min(b[3], p.y)), ex = gx - e.x, ey = gy - e.y, d = Math.hypot(ex, ey); if (d > 1) { const s = Math.min(d, 150 * dt); e.x += ex / d * s; e.y += ey / d * s; } }
          break;
        }
        const k = Math.min(1, (e.st - up - hang) / 0.22); e.air = 160 * (1 - k); e.under = e.air > 60;
        if (k >= 1) { e.air = 0; e.under = false; toadLand(e, true); toadPuddle(e.x, e.y);
          e.leaps = (e.leaps || 0) + 1; toadGo(e, e.phase >= 3 && e.leaps < 2 ? 'leap' : 'rest'); }
        break;
      }
      case 'rest': if (e.st >= (e.restT || 0.7)) { e.restT = 0; toadGo(e, 'idle'); } break;
      case 'choke': if (e.st >= 0.5) { toadGo(e, 'stun'); st.quake = 0.25; fx_(e.x, e.y - 8, 'puff'); snd('bossFall'); } break;
      case 'stun': if (e.st >= 1.5) { toadGo(e, 'recover'); e.tough = 6; e.shake = 0.6; snd('wake'); } break;
      case 'recover': e.wake = Math.min(1, e.st / 0.6); if (e.st >= 0.6) { bossOrb(e); bossWake(e, 'poisonShot', e.tough); toadPuddle(e.x, e.y); e.hops = 0; toadGo(e, 'hop'); } break;
    }

    if (!e.under && (e.air || 0) < 10 && !['stun', 'choke'].includes(e.state) && Math.abs(dx) < 24 && dy > -12 && dy < 8) hurt(bossHurt(2), e.x, e.y);
  }







  function mechaGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { punch: 0.5, spin: 0.5, traps: 0.35 }[s] || 0; }
  const mechaIn = (e, x, y) => { const b = e.bounds; return x > b[0] + 22 && x < b[2] - 22 && y > b[1] + 34 && y < b[3]; };
  function mechaMove(e, mx, my) { if (mechaIn(e, e.x + mx, e.y)) e.x += mx; if (mechaIn(e, e.x, e.y + my)) e.y += my; }
  function mechaPlate(e) {
    if (st.ents.some(o => o.temp && !o.dead)) return; const p = st.p, b = e.bounds, s = p.x < (b[0] + b[2]) / 2 ? 1 : -1, v = p.y < (b[1] + b[3]) / 2 ? 1 : -1; e.camp = 0;
    for (const [a, q] of [[0, 0], [s * 17, 0], [0, v * 16]]) { const x = p.x + a, y = p.y + 2 + q; if (!canStand({}, x, y - 2)) continue; st.ents.push({ type: 'trap', trap: true, man: true, temp: true, x, y, per: 1, off: 0, fire: 1.55, t: 0, flash: 0 }); fx_(x, y - 2, 'puff'); }
    snd('gears', 1.4, 0.7);
  }
  function mechaJam(e) {
    if (e.under || ['rise', 'jam', 'up'].includes(e.state)) return bossTink(e);
    if (!['spin', 'rush'].includes(e.state)) { bossTink(e); if (!e.ringHint) { e.ringHint = true; toast('The gear is too slow to jam... Throw it when he spins!', 2.4); } return; }
    if (bossGuarded(e)) return;
    mechaGo(e, 'jam'); e.jamT = 1.5; e.tough = 6; e.flash = 0.3; fx_(e.x, e.y - 32, 'spark'); fx_(e.x - 6, e.y - 26, 'spark'); st.quake = 0.15; snd('clang'); snd('gears', 0.85, 1, 0.06);
    toast('The ring jammed his chest gear! Get him!', 2.2);
  }
  function mechaBreak(e) {
    const F = e.fist, x = F ? e.x + e.arm * 20 + e.ax * F.len : e.x + e.arm * 26, y = F ? e.y - 22 + e.ay * F.len : e.y - 30;
    e.phase++; e.arms--; e.arm = -e.arm; e.fist = null; e.ax = null; partOff(e); mechaGo(e, 'jam'); e.jamT = 1; e.tough = 0;
    fx_(x, y, 'boom'); fx_(e.x - e.arm * 24, e.y - 34, 'boom'); fx_(e.x - e.arm * 24, e.y - 30, 'rubble'); st.quake = 0.4; st.flash = 0.15; snd('boom'); snd('gears', 0.7, 1, 0.1); snd('rage', 1, 1, 0.3);
    toast(e.arms ? 'One arm down! One to go!' : 'Both arms are off! The gear is exposed, but he\'ll run wild!', 2.8);
  }
  function updateMecha(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1;
    if (e.phase < 3 && e.hp <= e.max * (3 - e.phase) / 3) mechaBreak(e); const fast = BOSS_FAST[e.phase - 1], camp = bossCamp(e, dt);
    const fist = () => { e.punches = e.phase; if (e.arms > 1) e.arm = dx < 0 ? -1 : 1; mechaGo(e, 'punch'); };
    const rush = () => { e.runs = 0; e.dx = null; mechaGo(e, 'rush'); };
    switch (e.state) {
      case 'rise':
        e.under = e.st < e.riseT; if (!e.under) { fx_(e.x - 10, e.y - 62, 'puff'); fx_(e.x + 10, e.y - 62, 'puff'); mechaGo(e, 'walk'); }
        break;
      case 'walk': {
        const step = 0.5 * fast;
        if (Math.floor(e.st / step) !== Math.floor((e.st - dt) / step)) { st.quake = Math.max(st.quake || 0, 0.08); snd('stomp', 1.2, 0.5); }
        if (dist > 30) mechaMove(e, dx / dist * 38 / fast * dt, dy / dist * 38 / fast * dt);
        if (e.st >= 1.2 * fast) {
          e.acts++; const minions = st.ents.filter(o => o.type === 'puppet' && o.minion && !o.dead).length;
          const nxt = dist < 60 && e.last !== 'spin' ? 'spin' : e.acts % 4 === 0 || camp > 3.5 ? 'traps' : (e.phase >= 2 && e.acts % 5 === 1 && minions < 1) ? 'puppets' : 'punch';
          e.last = nxt; if (nxt === 'punch') fist(); else mechaGo(e, nxt);
        }
        break;
      }
      case 'punch': {
        const wind = 0.7 * fast, ox = e.x + e.arm * 20, oy = e.y - 22;
        if (!e.fist) {
          if (e.st < wind - 0.2 || e.ax == null) { const a = Math.atan2(p.y - 8 - oy, p.x - ox); e.ax = Math.cos(a); e.ay = Math.sin(a); e.reach = bossRay(e, ox, oy, 330); }
          if (e.st >= wind) { e.fist = { len: 0, out: true }; e.shake = 0; snd('launch'); }
          break;
        }
        const F = e.fist;
        if (F.out) {
          F.len = Math.min(e.reach, F.len + (310 + e.phase * 30) * dt);
          if (F.len >= e.reach) {
            const x = ox + e.ax * F.len, y = oy + e.ay * F.len; F.out = false; st.quake = 0.2; fx_(x, y, 'spark'); fx_(x, y, 'rubble'); snd('clang', 0.7);
            if (e.punches <= 1 && !F.hit) { mechaGo(e, 'stuck'); bossPart(e, x, y, 13); snd('bossFall', 1.3, 0.7); if (!st.flags.mfhint) { st.flags.mfhint = true; toast('His fist is stuck in the wall! Quick, hit it!', 2.6); } break; }
          }
        } else { F.len -= (240 + e.phase * 40) * dt; if (F.len <= 0) { e.fist = null; e.ax = null; if (e.arms > 1) e.arm = -e.arm; if (--e.punches > 0) { e.st = 0.25; e.shake = 0.3; } else mechaGo(e, 'walk'); break; } }
        const fx = ox + e.ax * F.len, fy = oy + e.ay * F.len;
        if (Math.abs(p.x - fx) < 11 && Math.abs(p.y - 8 - fy) < 11) { F.hit = true; hurt(bossHurt(2), fx, fy); }
        break;
      }
      case 'stuck': {
        const T0 = 2.5 - e.phase * 0.2; if (e.st > T0 - 0.5) e.shake = 0.1; if (Math.random() < dt * 6) fx_(e.part.x + (Math.random() - 0.5) * 10, e.part.y - 9, 'spark');
        if (e.st >= T0) { partOff(e); e.punches = 1; mechaGo(e, 'punch'); e.shake = 0; e.fist.out = false; e.fist.hit = true; snd('launch', 0.8); fx_(e.x + e.arm * 20 + e.ax * e.fist.len, e.y - 22 + e.ay * e.fist.len, 'rubble'); }
        break;
      }
      case 'spin': {
        const wind = 0.6 * fast, len = 1 + e.phase * 0.2;
        if (e.st < wind) break;
        if (e.st < wind + len) {
          if (!e.fired) { e.fired = 1; e.shake = 0; snd('spin'); }
          { const sp = (30 + e.phase * 9) * dt; mechaMove(e, dx / dist * sp, dy / dist * sp); }
          if ((dx / 38) ** 2 + ((dy + 4) / 22) ** 2 < 1) hurt(bossHurt(2), e.x, e.y - 10);
          break;
        }
        if (e.st >= wind + len + 0.7) mechaGo(e, 'walk');
        break;
      }
      case 'traps':
        if (!e.fired && e.st >= 0.4) {
          e.fired = 1; e.shake = 0; st.quake = 0.3; snd('stomp'); fx_(e.x - 14, e.y, 'puff'); fx_(e.x + 14, e.y, 'puff');
          for (const o of st.ents) if (o.type === 'trap' && o.man && !o.temp) o.fire = 1.3 + Math.hypot(o.x - e.x, o.y - e.y) / 160;
          if (camp > 2) mechaPlate(e);
          if (!st.flags.mtraphint) { st.flags.mtraphint = true; toast('He set off the floor spikes! Dodge when you see red light!', 2.2); }
        }
        if (e.st >= 0.8) { if (e.arms) fist(); else rush(); }
        break;
      case 'puppets':
        if (!e.fired && e.st >= 0.5) {
          e.fired = 1; snd('clatter');
          for (const s of [-1, 1]) { const x = e.x + s * 28, y = e.y + 10; if (!canStand({}, x, y)) continue; const m = spawn({ type: 'puppet', x: 0, y: 0 }); Object.assign(m, { x, y, minion: true, room: e.room, bounds: e.bounds, face: s > 0 ? 3 : 2, flash: 0.3 }); st.ents.push(m); fx_(x, y - 8, 'puff'); }
        }
        if (e.st >= 1) mechaGo(e, 'walk');
        break;
      case 'rush': {
        const wind = e.runs ? 0.42 : 0.65;
        if (e.st < wind) { if (e.st < wind - 0.22 || e.dx == null) { e.dx = dx / dist; e.dy = dy / dist; } e.shake = 0.05; break; }
        if (!e.fired) { e.fired = 1; e.shake = 0; snd('gears', 1.3); }
        const nx = e.x + e.dx * 215 * dt, ny = e.y + e.dy * 215 * dt;
        if (mechaIn(e, nx, ny) && e.st < wind + 1.4) { e.x = nx; e.y = ny; if (Math.random() < dt * 20) fx_(e.x - e.dx * 18, e.y - 2, 'puff'); break; }
        st.quake = 0.3; snd('bossFall', 1.1); fx_(e.x + e.dx * 22, e.y - 20, 'rubble'); fx_(e.x + e.dx * 22, e.y - 8, 'puff'); e.dx = null; mechaGo(e, 'bump');
        break;
      }
      case 'bump': if (!e.fired) { e.fired = 1; if (camp > 1.5) mechaPlate(e); } if (e.st >= 0.3) {
        if (++e.runs < 3) mechaGo(e, 'rush'); else { mechaGo(e, 'pant'); snd('steam'); } } break;
      case 'pant': if (Math.random() < dt * 9) fx_(e.x + (Math.random() - 0.5) * 34, e.y - 30, 'steam'); if (e.st >= 1.5) { if (++e.acts % 2) mechaGo(e, 'traps'); else rush(); } break;
      case 'jam': if (Math.random() < dt * 8) fx_(e.x + (Math.random() - 0.5) * 30, e.y - 34, 'spark'); if (e.st >= e.jamT) { mechaGo(e, 'up'); e.shake = 0.6; snd('gears'); } break;
      case 'up': e.wake = Math.min(1, e.st / 0.6); if (e.st >= 0.6) { bossWake(e, 'gbolt', e.tough); if (e.arms) mechaGo(e, 'walk'); else rush(); } break;
    }

    if (!e.under && !['jam', 'up', 'pant'].includes(e.state) && Math.abs(dx) < 22 && dy > -12 && dy < 8) hurt(bossHurt(2), e.x, e.y);
  }









  const DEMON_EL = {
    fire: { item: 'water', src: 'bolt', shot: 'fire', name: 'Fire', tip: ' Douse it with the Water Dragon Pearl!' },
    ice: { item: 'fire', src: 'flame', shot: 'iceShard', name: 'Ice', tip: ' Melt it with the Fire Gourd!' },
    poison: { item: 'vase', src: 'pureShot', shot: 'poisonShot', name: 'Poison', tip: ' Cleanse it with the Purity Vase!' },
    dark: { item: 'lamp', src: 'flare', shot: 'ghostfire', name: 'Dark', tip: ' Banish it with the Everlight Lamp!' }
  };
  function demonHint(e, strong) {
    if (e.phase === 1 && e.barrier && e.elem) { const E = DEMON_EL[e.elem]; return `The ${E.name} Ward blunts your blows!` + (strong ? E.tip : ''); }
    if (e.phase === 2) return 'Only one of the three is real... Look down: he alone has a shadow!';
    return strong ? 'Swing at the dark orb to knock it back at him!' : 'He floats up there on guard, blunting your blows!';
  }
  function demonElem(e) {
    const all = Object.keys(DEMON_EL), ok = all.filter(k => st.p.items.includes(DEMON_EL[k].item)), pool = (ok.length ? ok : all).filter(k => k !== e.elem);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : e.elem || 'fire';
  }
  function demonGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { volley: 0.6, split: 0.6, storm: 0.5, shift: 1.4 }[s] || 0; }
  function demonSpot(e) {
    const b = e.bounds, p = st.p, c = BOSS_SPOTS.map(([fx, fy]) => [b[0] + 20 + (b[2] - b[0] - 40) * fx, b[1] + 40 + (b[3] - b[1] - 50) * fy]).filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 70 && Math.hypot(x - e.x, y - e.y) > 30);
    const s = c.length ? c[Math.floor(Math.random() * c.length)] : [(b[0] + b[2]) / 2, b[1] + 50]; e.gx = s[0]; e.gy = s[1];
  }
  function demonBarrier(e, tough) {
    e.tough = tough || 0; e.elem = demonElem(e); e.barrier = true; e.barHp = 9; e.hinted = false; e.tinks = 0; fx_(e.x, e.y - e.air - 30, 'shimmer'); snd('magic', 0.8);
    toast(e.layers > 1 ? `Lord Mirage raised the ${DEMON_EL[e.elem].name} Ward!` : `Last layer: the ${DEMON_EL[e.elem].name} Ward!`, 2.2);
  }
  function demonStun(e, t, msg) {
    demonGo(e, 'stun'); bossOrb(e); e.tough = 0; e.stunT = t; e.barrier = false; e.orb = null; e.flash = 0; e.under = false; e.vis = 1; st.quake = 0.25; fx_(e.x, e.y - 20, 'puff'); snd('bossFall', 1.1, 0.8);
    snd('get', 1, 1, 0.15); if (msg) toast(msg, 2.6);
  }

  function demonGuard(e, src, n) {
    if (e.dying) return false;
    if (e.state === 'stun') return src !== 'flare';
    if (['rise', 'shift'].includes(e.state)) return false;
    if (src === 'flare' && !(e.barrier && e.elem === 'dark')) return false;
    const crack = msg => { e.layers--; demonStun(e, winT(e), msg); return false; };
    if (e.barrier && e.elem && src === DEMON_EL[e.elem].src && e.state !== 'warp') return bossGuarded(e) ? false : crack(`The ${DEMON_EL[e.elem].name} Ward broke! Lord Mirage is down! Get him!`);
    if (e.barrier && n > 0 && e.state !== 'warp' && (e.barHp -= n) <= 0) return crack('You smashed the ward! Get him!');
    if (e.phase === 1 && !e.barrier && e.layers <= 0) { if (bossSore(e, n, 9)) demonGo(e, 'recover'); return true; }
    if (e.state === 'circle') { demonExpose(e, false); return false; }
    bossChip(e, n || 0); return false;
  }
  function demonShot(o, fake, kind, a, sp) { st.ents.push({ type: 'shot', kind, fake, x: o.x, y: o.y - (o.owner ? o.owner.air : o.air || 0) - 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 3.2, t: 0 }); }
  const demonAim = o => Math.atan2(st.p.y - 8 - (o.y - (o.owner ? o.owner.air : o.air || 0) - 30), st.p.x - o.x);

  function demonSplit(e) {
    e.ang = Math.atan2(e.y - st.p.y, e.x - st.p.x); e.slot = 0; e.cd = 1.2;
    for (const s of [1, 2]) st.ents.push({ type: 'dclone', fake: true, minion: true, owner: e, slot: s, x: e.x, y: e.y, hp: 1, enemy: true, ghost: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: Math.random() * 3, cd: 1.9 + s * 0.7, room: e.room, bounds: e.bounds });
    fx_(e.x, e.y - 30, 'shimmer'); snd('magic', 1.1); st.flash = 0.15;
  }
  function demonOrbit(o, own, dt) {
    const p = st.p, a = own.ang + o.slot * 2.094, gx = p.x + Math.cos(a) * 74, gy = p.y + Math.sin(a) * 44 + 6, dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy), b = own.bounds;
    if (d > 1) { const s = Math.min(d, 110 * dt); o.x += dx / d * s; o.y += dy / d * s; }
    o.x = Math.max(b[0] + 14, Math.min(b[2] - 14, o.x)); o.y = Math.max(b[1] + 30, Math.min(b[3], o.y));
  }
  function demonPop(c) {
    const p = st.p, o = { x: c.x, y: c.y, air: c.owner ? c.owner.air : 12 }, a0 = Math.atan2(p.y - 8 - (c.y - o.air - 30), p.x - c.x); for (let i = 0; i < 6; i++) demonShot(o, false, 'ghostfire', a0 + (i + 0.5) / 6 * 6.283, 80); snd('ghostShot');
  }
  function demonExpose(e, byMirror) {
    st.ents.forEach(o => { if (o.type === 'dclone' && !o.dead) mirageVanish(o); });
    demonStun(e, winT(e) + (byMirror ? 0 : 0.4), byMirror ? 'The mirror exposed him! Copies gone! Get him!' : 'You hit him! The copies are gone! Go!');
  }

  function demonBlast(e) {
    const p = st.p, x = e.tx, y = e.ty; e.orb = null; st.quake = 0.45; fx_(x, y - 6, 'boom'); fx_(x - 14, y - 2, 'boom'); fx_(x + 14, y - 2, 'boom'); snd('boom', 0.75, 1.1);
    st.ents.push({ type: 'wave', x, y, t: 0, r0: 10, v: 120, max: 90, hit: false });
    if (Math.hypot(p.x - x, (p.y - y) * 1.3) < 30 && !p.dash) hurt(bossHurt(3), x, y);
    e.orbMiss = (e.orbMiss || 0) + 1; if (e.orbMiss === 1 || e.orbMiss % 3 === 0) toast(demonHint(e, true), 3);
    demonGo(e, 'hover');
  }
  function demonBurst(e) {
    const O = e.orb; fx_(O.x, O.y, 'boom'); fx_(O.x, O.y + 10, 'shimmer'); st.flash = 0.2; snd('clang'); snd('boom'); e.wins++;
    demonStun(e, winT(e) + 0.6, 'His own dark orb knocked him down! Get him!');
  }
  function demonBat(e) {
    const O = e.orb; O.back = true; O.n++; O.sp *= 1.14; O.hitT = st.t; hitStop(0.06); fx_(O.x, O.y, 'spark'); snd('clang', 0.9 + O.n * 0.08); snd('launch', 1.2); st.quake = Math.max(st.quake || 0, 0.12);
    if (!st.flags.orbhint) { st.flags.orbhint = true; toast('Nice return! He\'ll hit it back, so keep at it!', 2.4); }
  }
  function demonFly(e, dt) {
    const O = e.orb, p = st.p, g = p.atk > 0.14 ? guardPos() : null;
    if (O.back) {
      const gx = e.x - O.x, gy = e.y - e.air - 34 - O.y, d = Math.hypot(gx, gy) || 1; O.x += gx / d * Math.min(d, O.sp * dt); O.y += gy / d * Math.min(d, O.sp * dt);
      if (d < 16) { if (O.n >= O.need) return demonBurst(e); O.back = false; O.sp *= 1.08; e.tx = p.x; e.ty = p.y; O.hitT = st.t; e.shake = 0.15; fx_(O.x, O.y, 'spark'); snd('clang', 0.7); }
      return;
    }
    const gx = e.tx - O.x, gy = e.ty - 6 - O.y, d = Math.hypot(gx, gy) || 1; if (d > 40) { e.tx += Math.max(-1, Math.min(1, p.x - e.tx)) * 26 * dt; e.ty += Math.max(-1, Math.min(1, p.y - e.ty)) * 26 * dt; }
    O.x += gx / d * Math.min(d, O.sp * dt); O.y += gy / d * Math.min(d, O.sp * dt);
    if (g && Math.hypot(O.x - g.x, O.y - g.y) < g.r + O.r + 3 && inFront({ D: g.D, r: 99 }, O.x, O.y)) return demonBat(e);
    if (d < 7) demonBlast(e);
  }

  function demonTalk() {
    if (st.dream || st.flags.demonMet) return; st.flags.demonMet = true;
    say(['That pearl\'s light again. Long ago, it drove me away.', 'There were six towns then. Now? No roads, no lamps. Who remembers anyone?', st.flags.s_festival === 2 ? byHero('＠Look down there! Six lanterns, all lit!', '＠Look, six lanterns below. They all remember.') : byHero('＠I got every last shard back. I can bring people back, too!', '＠Broken pearls can be mended. So can people.')], null, { who: 'demon' });
  }
  function updateDemon(e, dt) {
    const p = st.p, fast = e.phase >= 3 ? 0.8 : 1, dx = p.x - e.x, dy = p.y - e.y;

    if (e.phase === 1 && e.hp <= e.max * 2 / 3) { e.phase = 2; e.sore = 0; e.barrier = false; e.elem = null; e.orb = null; demonGo(e, 'shift'); e.hinted = false; e.tinks = 0; st.flash = 0.3; snd('rage'); toast('The wards are broken... Lord Mirage is wavering!', 2.6); }
    if (e.phase === 2 && e.hp <= e.max / 3) { e.phase = 3; st.ents.forEach(o => { if (o.type === 'dclone' && !o.dead) mirageVanish(o); }); demonGo(e, 'shift'); e.hinted = false; e.tinks = 0; e.acts = 0; st.flash = 0.3; snd('rage'); toast('Lord Mirage soars up, gathering a huge dark orb!', 2.6); }
    const tgt = e.state === 'stun' || e.state === 'recover' ? 0 : e.state === 'orb' ? 20 : 14; e.air += (tgt - e.air) * Math.min(1, dt * (e.state === 'stun' ? 9 : 4));
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.st < e.riseT || !!st.banner && !st.flags.demonMet && !st.dream;  if (Math.random() < dt * 8) fx_(e.x + (Math.random() - 0.5) * 30, e.y - Math.random() * 50, 'puff');
        if (!e.under) { demonBarrier(e); demonGo(e, 'hover'); demonTalk(); }
        break;
      case 'hover': {
        if (e.gx == null) demonSpot(e);
        const mx = e.gx - e.x, my = e.gy - e.y, d = Math.hypot(mx, my); if (d > 2) { const s = Math.min(d, 40 * dt); e.x += mx / d * s; e.y += my / d * s; }
        if (e.st >= 1.5 * fast) { e.acts++; e.gx = null; demonGo(e, e.phase === 1 ? ['storm', 'volley', 'warp', 'volley'][e.acts % 4] : e.phase === 2 ? 'split' : ['orb', 'storm', 'orb', 'volley'][e.acts % 4]); }
        break;
      }
      case 'volley': {
        const wind = 0.6 * fast, waves = e.phase >= 3 ? 3 : 2, n = e.phase >= 3 ? 7 : 5;
        if (e.fired < waves && e.st >= wind + e.fired * 0.7) {
          const kind = e.elem ? DEMON_EL[e.elem].shot : ['fire', 'iceShard', 'poisonShot', 'ghostfire'][Math.floor(Math.random() * 4)], a0 = demonAim(e);
          for (let i = 0; i < n; i++) demonShot(e, false, kind, a0 + (i - (n - 1) / 2) * 0.24 + (e.fired % 2 ? 0.12 : 0), 88);
          e.fired++; e.shake = 0; snd('ghostShot', 1.1, 1.3);
        }
        if (e.st >= wind + waves * 0.7 + 0.2) demonGo(e, 'hover');
        break;
      }
      case 'warp':
        if (e.st < 0.45) e.vis = 1 - e.st / 0.45;
        else { if (!e.fired) { e.fired = 1; fx_(e.x, e.y - 30, 'puff'); demonSpot(e); e.x = e.gx; e.y = e.gy; e.gx = null; fx_(e.x, e.y - 30, 'puff'); snd('vanish'); } e.vis = Math.min(1, (e.st - 0.45) / 0.45); }
        e.under = e.st < 0.8; if (e.st >= 0.9) { e.vis = 1; e.under = false; demonGo(e, 'hover'); }
        break;
      case 'split': if (!e.fired && e.st >= 0.6) { e.fired = 1; demonSplit(e); demonGo(e, 'circle'); e.tough = 3.5;
         e.hinted = false; e.tinks = 0; toast('Lord Mirage splits in three! Only one is real...', 2.6); } break;
      case 'circle':
        e.ang += 0.65 * dt; demonOrbit(e, e, dt);
        e.cd -= dt; if (e.cd <= 0) { e.cd = 1.7; for (const q of [-0.2, 0.2]) demonShot(e, false, 'ghostfire', demonAim(e) + q, 88); snd('ghostShot'); }
        if (!st.ents.some(o => o.type === 'dclone' && !o.dead)) demonExpose(e, false);
        break;
      case 'orb': {
        const grow = 1.8;
        if (!e.orb) { e.orb = { x: e.x, y: e.y - e.air - 62, r: 3, fly: false }; e.gx = (e.bounds[0] + e.bounds[2]) / 2; e.gy = e.bounds[1] + 84; snd('gather'); }
        const O = e.orb;
        if (!O.fly) {
          { const mx = e.gx - e.x, my = e.gy - e.y, d = Math.hypot(mx, my); if (d > 2) { const s = Math.min(d, 60 * dt); e.x += mx / d * s; e.y += my / d * s; } }
          O.x = e.x; O.y = e.y - e.air - 62; O.r = 3 + Math.min(1, e.st / grow) * 13;
          if (e.st < grow - 0.5) { e.tx = p.x; e.ty = p.y; }
          if (e.st >= grow) { O.fly = true; O.back = false; O.n = 0; O.sp = 125; O.need = Math.min(4, 2 + e.wins); snd('launch', 0.8); }
        } else demonFly(e, dt);
        break;
      }
      case 'storm':
        if (!e.fired && e.st >= 0.5) { e.fired = 1; e.shake = 0; addThunder(p.x, p.y, 0, 0.9); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + Math.random() * 0.5; addThunder(p.x + Math.cos(a) * 34, p.y + Math.sin(a) * 22, 0.25 + i * 0.12, 0.9); } snd('rumble', 1.1); }
        if (e.st >= 2) demonGo(e, 'hover');
        break;
      case 'shift': if (e.st >= 1.4) demonGo(e, e.phase === 2 ? 'split' : 'hover'); if (Math.random() < dt * 10) fx_(e.x + (Math.random() - 0.5) * 30, e.y - e.air - Math.random() * 60, 'puff'); break;
      case 'stun': if (e.st >= e.stunT) { demonGo(e, 'recover'); snd('wake'); } break;
      case 'recover': e.wake = Math.min(1, e.st / 0.6); if (e.st >= 0.6) { bossWake(e, ['fire', 'iceShard', 'poisonShot', 'ghostfire'][Math.floor(Math.random() * 4)]); if (e.phase === 1 && e.layers > 0) demonBarrier(e, 3.5); demonGo(e, e.phase === 2 ? 'split' : 'hover'); } break;
    }

    if (!e.under && !['stun', 'recover', 'shift'].includes(e.state) && Math.abs(dx) < 14 && dy > -10 && dy < 8) hurt(bossHurt(2), e.x, e.y);
  }








  function drumGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { beat: 0.6, swipe: 0.45 }[s] || 0; if (s === 'beat') snd('drumHit'); if (s === 'swipe') snd('growl', 0.8); }
  function drumFree(e, x, y) { const b = e.bounds; return x > b[0] + 16 && x < b[2] - 16 && y > b[1] + 4 && y < b[3] + 2 && canStand({}, x - 16, y) && canStand({}, x + 16, y) && canStand({}, x, y); }
  const drumHits = (x, y) => ((st.p.x - x) / 40) ** 2 + ((st.p.y - y) / 19) ** 2 < 1;
  function drumPosts(e, c) { const r = roomAt(e.x, e.y), L = []; for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === c) L.push([x, y]); return L; }
  function drumCharge(b, tx, ty) {
    for (const [x, y] of drumPosts(b, 'g')) st.grid[y][x] = 'e'; st.grid[ty][tx] = 'g'; fx_(tx * T + 8, ty * T - 10, 'spark'); snd('zap');
    if (!b.postHint) { b.postHint = true; toast('The rod glows blue! Make the beast ram it!', 2.6); }
  }
  function drumAhead(e, x, y, ux, uy) {
    for (const [i, j] of drumPosts(e, 'g').concat(drumPosts(e, 'e'))) { const X = i * T + 8, Y = j * T + 11; if (Math.abs(X - x - ux * 6) < 32 && Math.abs(Y - y - uy * 6) < 18 && (X - x) * ux + (Y - y) * uy > 0) return [X, Y]; } return null;
  }
  function drumCrash(e) {
    const nx = e.x + e.dx * 6, ny = e.y + e.dy * 6, q = drumPosts(e, 'g').find(([x, y]) => { const X = x * T + 8, Y = y * T + 11; return Math.abs(X - nx) < 32 && Math.abs(Y - ny) < 18 && (X - e.x) * e.dx + (Y - e.y) * e.dy > 0; }); if (!q) return false;
    st.grid[q[1]][q[0]] = 'e'; e.drums = Math.max(0, e.drums - 1); e.soft = (5 - e.drums) * 0.09; e.dx = null; drumGo(e, 'stun'); bossOrb(e); st.quake = 0.4; st.flash = 0.3; if (G.beasts.want) { G.beasts.want('drum' + Math.max(0, e.drums - 1)); }
    fx_(q[0] * T + 8, q[1] * T, 'zap'); fx_(e.x, e.y - 30, 'zap'); fx_(e.x - 16, e.y - 24, 'zap'); fx_(e.x + 16, e.y - 24, 'zap'); fx_(e.x + (e.drums % 2 ? 26 : -26), e.y - 44, 'rubble'); snd('thunder', 1.1); snd('drum3', 0.7);
    toast(e.drums ? `It rammed the rod and broke a drum! Drums left: ${e.drums}` : 'All its drums are broken! No more lightning!', 2.8); return true;
  }
  function drumSpark(e) {
    if (st.ents.filter(o => o.type === 'ballspark' && o.minion && !o.dead).length >= 2) return;
    const s = Math.random() < 0.5 ? -1 : 1, a = Math.random() * 6.283, x = e.x + s * 34, y = e.y - 4;
    st.ents.push({ type: 'ballspark', x, y, hp: 2, enemy: true, minion: true, ghost: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, cd: 2, pause: 0, pat: 0, room: e.room, bounds: e.bounds });
    fx_(x, y - 10, 'zap');
  }
  function updateDrum(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1; bossPhase(e); const fast = BOSS_FAST[e.phase - 1];
    if (dt > 0) { const k = Math.min(1, dt * 5); e.pvx = (e.pvx || 0) * (1 - k) + (p.x - (e.lpx == null ? p.x : e.lpx)) / dt * k; e.pvy = (e.pvy || 0) * (1 - k) + (p.y - (e.lpy == null ? p.y : e.lpy)) / dt * k; } e.lpx = p.x; e.lpy = p.y;
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.vis < 0.5;
        if (e.st >= e.riseT) { e.vis = 1; e.under = false; drumGo(e, 'walk'); }
        break;
      case 'walk': {
        e.face = dx > 0 ? 1 : -1;
        if (e.hunt) {
          bossStep(e, drumFree, drumHits, 74 / fast * dt); if (drumHits(e.x, e.y)) { e.hunt = false; drumGo(e, 'swipe'); } else if (e.st > 2.6) { e.hunt = false; e.runs = 0; drumGo(e, e.drums ? 'beat' : 'charge'); } break;
        }
        if (dist > 40) bossStep(e, drumFree, drumHits, 30 / fast * dt);
        if (dist < 46 && e.st > 0.5) { drumGo(e, 'swipe'); break; }
        if (e.st >= 1.3 * fast) { e.runs = 0; drumGo(e, e.drums ? 'beat' : 'charge'); }
        break;
      }
      case 'swipe':
        if (!e.fired && e.st >= 0.45) { e.fired = 1; st.quake = 0.12; snd('swipe', 0.9); fx_(e.x - 30, e.y - 6, 'puff'); fx_(e.x + 30, e.y - 6, 'puff'); if ((dx / 44) ** 2 + (dy / 22) ** 2 < 1) hurt(bossHurt(2), e.x, e.y); }
        if (e.st >= 0.95) { e.runs = 0; drumGo(e, e.drums ? 'beat' : 'charge'); }
        break;
      case 'beat': {
        const n = Math.max(1, Math.round((e.phase + 2) * e.drums / 5)), gap = 0.5 * fast, W = 0.8;
        if (!e.fired && !drumPosts(e, 'g').length) { const L = drumPosts(e, 'e'), q = L[Math.floor(Math.random() * L.length)]; if (q && e.st >= 0.6 * fast) addThunder(q[0] * T + 8, q[1] * T + 15, 0, W); }
        if (e.fired < n && e.st >= 0.6 * fast + e.fired * gap) {
          if (!e.fired && e.phase >= 2) drumSpark(e);
          e.fired++; addThunder(p.x, p.y, 0, W); { const v = Math.hypot(e.pvx, e.pvy); if (v > 20) addThunder(p.x + e.pvx * W * 0.9, p.y + e.pvy * W * 0.9, 0, W); } snd('drumHit', 1.1); st.quake = Math.max(st.quake || 0, 0.08);
          if (e.phase >= 2) { const a = Math.random() * 6.283; addThunder(p.x + Math.cos(a) * 34, p.y + Math.sin(a) * 22, 0.15, W); }
        }
        if (e.st >= 0.6 * fast + n * gap + 0.3) { e.runs = 0; drumGo(e, 'charge'); }
        break;
      }
      case 'charge': {
        const wind = (e.runs ? 0.55 : 0.75) * fast, lock = e.runs ? 0.25 : 0.38;
        if (e.st < wind) { if (e.st < wind - lock) { if (!wolfAim(e, dx, dy, drumFree)) e.dx = null; } else if (e.dx == null) { e.runs = 0; drumGo(e, 'walk'); e.hunt = true; } break; }
        if (!e.fired) { e.fired = 1; snd('roar', 1.1, 0.6); }
        const s = (200 + e.phase * 18) * dt, nx = e.x + e.dx * s, ny = e.y + e.dy * s;
        if (!drumFree(e, nx, ny)) { if (drumCrash(e)) break; drumGo(e, 'bonk'); st.quake = 0.35; snd('bossFall'); fx_(e.x + e.dx * 24, e.y - 14, 'rubble'); fx_(e.x + e.dx * 24, e.y - 8, 'puff'); break; }
        e.x = nx; e.y = ny; if (Math.random() < dt * 20) fx_(e.x - e.dx * 18, e.y - 2, 'puff');
        if (e.st >= wind + 1.3) drumGo(e, 'recover');
        break;
      }
      case 'bonk': if (e.st >= 0.8 * fast) { e.runs = (e.runs || 0) + 1; e.dx = null; drumGo(e, e.runs < e.phase ? 'charge' : 'recover'); } break;
      case 'stun': if (e.st >= winT(e) + 0.7) { drumGo(e, 'recover'); e.woke = true; e.shake = 0.6; snd('wake'); } break;
      case 'recover': if (e.woke) { e.wake = Math.min(1, e.st / 0.6); if (e.st < 0.6) break; e.woke = false; bossWake(e, 'sparkShot', 5); } else if (e.st < 0.5) break; e.dx = null; drumGo(e, 'walk'); break;
    }

    if (!e.under && e.state !== 'stun' && Math.abs(dx) < 22 && dy > -14 && dy < 8) hurt(bossHurt(2), e.x, e.y);
  }







  function queenGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { stab: 0.4, spray: 0.5, burrow: 0.5 }[s] || 0; if (s === 'stab' || s === 'spray') snd('hiss', 1.2, 0.5); }
  function queenFree(e, x, y) { const b = e.bounds; return x > b[0] + 14 && x < b[2] - 14 && y > b[1] + 4 && y < b[3] + 2 && canStand({}, x - 14, y) && canStand({}, x + 14, y) && canStand({}, x, y); }
  function queenBlown(e) {
    if (bossGuarded(e)) return; e.under = false; e.vis = 1; e.pop = null; queenGo(e, 'blown'); bossOrb(e); st.quake = 0.25;
    for (const o of st.ents) if (o.type === 'qfake' && !o.dead) { o.dead = true; fx_(o.x, o.y - 4, 'sand'); }
    fx_(e.x, e.y - 6, 'sand'); fx_(e.x - 16, e.y - 4, 'sand'); fx_(e.x + 16, e.y - 4, 'sand'); snd('sand'); snd('thud', 0.9, 1.2);
    toast('The Scorpion Queen flipped over! Hit her belly!', 2.4);
  }
  function queenCut(e) {
    const x = e.part ? e.part.x : e.x, y = e.part ? e.part.y - 7 : e.y - 30; e.cut = true; partOff(e); queenGo(e, 'right'); e.shake = 0.8; e.under = false; e.vis = 1; st.quake = 0.4; st.flash = 0.15;
    fx_(x, y, 'boom'); fx_(x, y, 'rubble'); fx_(e.x, e.y - 34, 'boom'); snd('boom'); snd('hiss', 0.7, 1, 0.1); toast('Her tail is gone! All she can do is burrow!', 2.6);
  }
  function updateQueen(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1; bossPhase(e); const fast = BOSS_FAST[e.phase - 1], camp = bossCamp(e, dt);
    if (!e.cut && e.hp <= e.max * 0.5 && !['rise', 'under', 'burrow', 'blown', 'stun', 'right'].includes(e.state)) queenCut(e);
    const walk = () => queenGo(e, 'walk'), dig = () => { e.n = 0; e.dives = 0; queenGo(e, 'burrow'); snd('sand', 0.8); };
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.vis < 0.5;
        if (e.st >= e.riseT) { e.vis = 1; e.under = false; walk(); }
        break;
      case 'walk': {
        e.face = dx > 0 ? 1 : -1;
        if (dist > 36) { const sp = 30 / fast * dt, nx = e.x + dx / dist * sp, ny = e.y + dy / dist * sp; if (queenFree(e, nx, e.y)) e.x = nx; if (queenFree(e, e.x, ny)) e.y = ny; }
        if (e.st >= 1.3 * fast) {
          if (e.n >= (e.cut ? 1 : 3) || !bossSees(e) || camp > 3) { e.camp = 0; dig(); break; }
          e.n++; if (e.cut) { queenGo(e, 'spray'); break; } const opt = (dist < 110 ? ['stab', 'stab', 'spray'] : ['spray', 'stab']).filter(s => s !== e.last);
          e.last = opt[Math.floor(Math.random() * opt.length)]; queenGo(e, e.last); e.wind = 0.7 * fast; e.stabs = 1;
        }
        break;
      }
      case 'stab': {
        const ox = e.x, oy = e.y - 14;
        if (e.st < e.wind - 0.35) { const a = Math.atan2(p.y - 7 - oy, p.x - ox); e.ax = Math.cos(a); e.ay = Math.sin(a); e.reach = bossRay(e, ox, oy, 92); e.seen = bossSees(e); }
        if (!e.fired && e.st >= e.wind - 0.35 && !e.seen) { dig(); break; }
        if (!e.fired && e.st >= e.wind) { e.fired = 1; e.hitP = false; snd('swipe', 1.15); st.quake = 0.08; }
        if (e.fired && e.st - e.wind < 0.25) { const k = Math.max(0, Math.min(e.reach, (p.x - ox) * e.ax + (p.y - 7 - oy) * e.ay)); if (Math.hypot(p.x - (ox + e.ax * k), p.y - 7 - (oy + e.ay * k)) < 10) { e.hitP = true; hurt(bossHurt(2), ox, oy); } }
        if (e.fired && e.st >= e.wind + 0.3 && e.stabs >= e.phase && !e.hitP) {
          const x = ox + e.ax * e.reach, y = oy + e.ay * e.reach; queenGo(e, 'stuck'); bossPart(e, x, y, 13); st.quake = 0.2; fx_(x, y + 6, 'sand'); snd('sand', 0.8);
          if (!st.flags.qshint) { st.flags.qshint = true; toast('Her tail is stuck in the sand! Quick, hit it!', 2.4); } break;
        }
        if (e.st >= e.wind + 0.6) { if (e.stabs < e.phase) { e.stabs++; queenGo(e, 'stab'); e.wind = 0.5; } else walk(); }
        break;
      }
      case 'stuck': {
        const T0 = 2.4 - e.phase * 0.2; if (e.st > T0 - 0.5) e.shake = 0.1; if (Math.random() < dt * 5) fx_(e.part.x + (Math.random() - 0.5) * 12, e.part.y - 2, 'sand');
        if (e.st >= T0) { partOff(e); snd('sand', 1.2); walk(); }
        break;
      }
      case 'daze': if (e.st >= 1.7) { queenGo(e, 'right'); e.shake = 0.6; snd('wake'); } break;
      case 'spray':
        if (e.fired < (e.phase >= 3 ? 2 : 1) && e.st >= 0.55 * fast + e.fired * 0.45) {
          e.fired++; const n = e.phase >= 2 ? 7 : 5, mx = e.x, my = e.y - 16, a0 = Math.atan2(p.y - 7 - my, p.x - mx) + (e.fired === 2 ? 0.13 : 0);
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.26; st.ents.push({ type: 'shot', kind: 'sandbolt', x: mx + Math.cos(a) * 10, y: my + Math.sin(a) * 6, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 3, t: 0 }); }
          snd('shotSand', 0.85, 1.2); fx_(mx, my + 6, 'sand');
        }
        if (e.st >= (e.phase >= 3 ? 1.45 : 1.2)) walk();
        break;
      case 'burrow':
        e.vis = Math.max(0, 1 - e.st / 0.6); e.under = e.st > 0.3;
        if (e.st >= 0.6) {
          queenGo(e, 'under'); e.vis = 0; e.under = true; fx_(e.x, e.y - 4, 'sand');
          if (e.phase >= 2) for (const s of [-1, 1]) { const q = { type: 'qfake', x: e.x + s * 40, y: e.y, hp: 1, enemy: true, minion: true, under: true, ghost: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, room: e.room, bounds: e.bounds }; if (canStand(q, q.x, q.y)) st.ents.push(q); }
          if (!st.flags.qhint) { st.flags.qhint = true; toast(p.items.includes('fan') ? 'She burrowed! The Palm-Leaf Fan clears sand!' : 'The Scorpion Queen burrowed into the sand!', 2.4); }
        }
        break;
      case 'under': {
        if (!e.pop) {
          if (dist > 4) { const sp = Math.min(dist, 72 * dt), b = e.bounds; e.x = Math.max(b[0] + 15, Math.min(b[2] - 15, e.x + dx / dist * sp)); e.y = Math.max(b[1] + 6, Math.min(b[3], e.y + dy / dist * sp)); }
          if (e.st >= (e.phase >= 2 ? 2.4 : 3) || (dist < 8 && e.st > 1.2)) e.pop = nearFree(e, queenFree, e.x, e.y) || [e.x, e.y];
          else break;
        }
        const cx = e.pop[0] - e.x, cy = e.pop[1] - e.y, cd = Math.hypot(cx, cy), m = 90 * dt; if (cd > m) { e.x += cx / cd * m; e.y += cy / cd * m; break; }
        [e.x, e.y] = e.pop; e.pop = null; queenGo(e, 'erupt'); snd('rumble');
        break;
      }
      case 'erupt':
        if (e.st >= 0.5) {
          if (!e.fired) { e.fired = 1; e.under = false; st.quake = 0.3; fx_(e.x, e.y - 6, 'sand'); fx_(e.x - 18, e.y - 2, 'sand'); fx_(e.x + 18, e.y - 2, 'sand'); snd('sand', 0.85); snd('stomp'); if (Math.hypot(p.x - e.x, (p.y - e.y) * 1.4) < 30) hurt(bossHurt(2), e.x, e.y); }
          e.vis = Math.min(1, (e.st - 0.5) / 0.25);
        }
        if (e.st >= 1) { e.vis = 1; if (!e.cut) walk(); else if (++e.dives < e.phase - 1) queenGo(e, 'burrow'); else queenGo(e, 'daze'); }
        break;
      case 'blown': if (e.st >= 0.5) { queenGo(e, 'stun'); st.quake = 0.2; fx_(e.x, e.y - 4, 'puff'); snd('bossFall'); } break;
      case 'stun': if (e.st >= winT(e)) { queenGo(e, 'right'); e.tough = 8; e.shake = 0.6; snd('wake'); } break;
      case 'right': e.wake = Math.min(1, e.st / 0.6); if (e.st >= 0.6) { bossWake(e, 'sandbolt', e.tough); e.n = 0; if (e.cut) { dig(); break; } e.last = 'stab'; e.stabs = 1; queenGo(e, 'stab'); e.wind = 0.7 * fast; } break;
    }

    if (!e.under && !['stun', 'blown', 'right', 'daze'].includes(e.state) && Math.abs(e.x - p.x) < 22 && p.y > e.y - 14 && p.y < e.y + 8) hurt(bossHurt(2), e.x, e.y);
  }







  function genGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { sweep: 0.4, summon: 0.6, douse: 0.8 }[s] || 0; if (s === 'douse') snd('inhale', 0.8); if (s === 'sweep') snd('growl', 0.8); }
  function genLamps(e) { const r = roomAt(e.x, e.y), L = []; for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === 'V') L.push([x, y, Math.hypot(x * T + 8 - e.x, (y * T + 12 - e.y) * 1.2)]); return L.sort((a, b) => a[2] - b[2]); }
  const GEN_R = 50;
  function genOut(tx, ty) { st.grid[ty][tx] = 'U'; fx_(tx * T + 8, ty * T - 6, 'steam'); fx_(tx * T + 8, ty * T - 2, 'smoke', 0.6); snd('gale', 1.2, 0.7); }
  function genFire(e) {
    const p = st.p, a0 = Math.atan2(p.y - 7 - (e.y - 12), p.x - e.x); for (const q of [-0.42, 0, 0.42]) st.ents.push({ type: 'shot', kind: 'ghostfire', x: e.x + Math.cos(a0 + q) * 22, y: e.y - 12 + Math.sin(a0 + q) * 14, vx: Math.cos(a0 + q) * 84, vy: Math.sin(a0 + q) * 84, life: 2.4, t: 0 });
  }
  function genFree(e, x, y) { const b = e.bounds; return x > b[0] + 6 && x < b[2] - 6 && y > b[1] + 2 && y < b[3] + 2 && canStand({}, x - 9, y) && canStand({}, x + 9, y); }
  const genHits = (x, y) => Math.hypot(st.p.x - x, st.p.y - y) < 40 && Math.abs(st.p.y - y) < 26;
  function genZombie(e, x, y) {
    const b = e.bounds; x = Math.max(b[0] + 4, Math.min(b[2] - 4, x)); y = Math.max(b[1] + 6, Math.min(b[3], y));
    const z = { type: 'zombie', x, y, hp: 2, enemy: true, undead: true, minion: true, revived: true, state: 'rise', st: 0, under: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, cd: 1, wind: 0, dash: 0, room: e.room, bounds: b };
    if (!canStand(z, x, y)) return; st.ents.push(z); fx_(x, y - 2, 'rubble');
  }
  function updateGeneral(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, L = genLamps(e); bossPhase(e); const fast = BOSS_FAST[e.phase - 1], camp = bossCamp(e, dt);
    if (e.state !== 'rise') {
      e.dT += dt; e.lit = st.flare > 0 || (L.length > 0 && L[0][2] < GEN_R); const dark = !L.length && !(st.flare > 0);
      if (e.lit && Math.random() < dt * 9) fx_(e.x + (Math.random() - 0.5) * 20, e.y - 20 - Math.random() * 20, 'steam');
      if (e.lit && !e.litHint) { e.litHint = true; toast('The candlelight is burning him! Get him!', 2.4); }
      if (dark && !e.shade) toast('Candles out! He slips into the darkness...', 2); e.shade = dark;
    }
    const walk = () => genGo(e, 'walk'), step = (gx, gy, sp) => { const d = Math.hypot(gx, gy) || 1, nx = e.x + gx / d * sp, ny = e.y + gy / d * sp; let m = false; if (genFree(e, nx, e.y)) { e.x = nx; m = true; } if (genFree(e, e.x, ny)) { e.y = ny; m = true; } return m; };
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.vis < 0.6;
        if (e.st >= e.riseT) { e.vis = 1; e.under = false; e.dT = 0; walk(); }
        break;
      case 'walk': {
        e.face = dx > 0 ? 1 : -1;
        const sp = (e.shade ? 44 : 32) / fast * (0.7 + Math.abs(Math.sin(e.t * 4)) * 0.6) * dt;
        const round = dist > 28 && bossStep(e, genFree, genHits, sp);
        if (e.st >= 1.4 * fast && !(round && e.st < 2.6 * fast)) {
          if (L.length && e.dT >= 7.5 - e.phase) { e.lamp = L[0]; genGo(e, 'seek'); break; }
          const opt = dist < 60 ? ['sweep', 'sweep'] : ['sweep']; if (st.ents.filter(o => o.minion && !o.dead).length < (e.phase >= 2 ? 3 : 2) && e.last !== 'summon') { if (camp > 3) opt.length = 0; opt.push('summon'); }
          e.last = opt[Math.floor(Math.random() * opt.length)]; genGo(e, e.last); e.wind = (e.shade ? 0.55 : 0.65) * fast; e.cuts = 1;
        }
        break;
      }
      case 'sweep':
        if (e.st < e.wind - 0.15) e.face = dx > 0 ? 1 : -1;
        if (!e.fired && e.st >= e.wind) { e.fired = 1; snd('swipe', 0.8, 1.2); st.quake = 0.1; if (dist < 46 && dx * e.face > -10 && Math.abs(dy) < 30) hurt(bossHurt(2), e.x, e.y); if (e.cuts >= e.phase) genFire(e); }
        if (e.st >= e.wind + 0.45) { if (e.cuts < e.phase) { e.cuts++; genGo(e, 'sweep'); e.wind = 0.42; } else walk(); }
        break;
      case 'summon':
        if (!e.fired && e.st >= 0.6) { e.fired = 1; st.quake = 0.25; snd('stomp'); const n = e.phase >= 2 ? 3 : 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 30 + Math.random() * 30; genZombie(e, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7); } }
        if (e.st >= 1.2) walk();
        break;
      case 'seek': {
        const [tx, ty] = e.lamp, gx = tx * T + 8 - e.x, gy = ty * T + 22 - e.y, d = Math.hypot(gx, gy); if (tileAt(tx, ty) !== 'V') { e.dT = 3; walk(); break; }
        e.face = gx > 0 ? 1 : -1; if (d < 24 || e.st > 5 || !step(gx, gy, 46 / fast * dt)) genGo(e, 'douse');
        break;
      }
      case 'douse':
        if (!e.fired && e.st >= 0.9) { e.fired = 1; const [tx, ty] = e.lamp; if (tileAt(tx, ty) === 'V') genOut(tx, ty); }
        if (e.st >= 1.2) { const n = genLamps(e)[0]; if (e.phase >= 3 && n && !e.again) { e.again = true; e.lamp = n; genGo(e, 'seek'); } else { e.again = false; e.dT = 0; walk(); } }
        break;
      case 'stagger': e.wake = Math.min(1, e.st / 0.6); if (e.st >= 0.6) { bossOrb(e); bossWake(e, 'ghostfire'); if (L.length && L[0][2] < GEN_R + 12) genOut(L[0][0], L[0][1]); e.cuts = 1; genGo(e, 'sweep'); e.wind = 0.5 * fast; } break;
    }
    if (!e.under && Math.abs(e.x - p.x) < 15 && p.y > e.y - 12 && p.y < e.y + 8) hurt(bossHurt(2), e.x, e.y);
  }










  function wolfGo(e, s) { e.state = s; e.st = 0; e.fired = 0; e.shake = { charge: 0.7, breath: 0.5, howl: 0.6, stagger: 0.8, crack: 0.4, pounce: 0.35 }[s] || 0; if (s === 'charge' || s === 'breath' || s === 'pounce') snd('growl', s === 'pounce' ? 1.25 : 1); }
  function wolfFree(e, x, y) { const b = e.bounds; return x > b[0] + 10 && x < b[2] - 10 && y > b[1] + 2 && y < b[3] + 2 && canStand({}, x - 12, y) && canStand({}, x + 12, y) && canStand({}, x, y); }
  function wolfSet(e, n) { e.armor = n; e.soft = n === 1 ? 1 / 3 : 0; }
  function wolfCrack(e) {
    wolfSet(e, 1); e.melt = 9 - e.phase; e.runs = 0; e.layT = st.t; for (const a of [-14, 0, 14]) fx_(e.x + a, e.y - 14, 'icebreak'); snd('icebreak');
  }
  function wolfBare(e) {
    wolfSet(e, 0); e.melt = 4.4; e.runs = 0; e.layT = st.t; bossOrb(e); st.quake = 0.3; for (const a of [-14, 0, 14]) fx_(e.x + a, e.y - 12 - Math.abs(a) * 0.3, 'icebreak'); snd('icebreak', 0.8); snd('bossFall', 1.1); toast('The ice armor is shattered! Attack!', 2); wolfGo(e, 'stagger');
  }
  function wolfMelt(e) {
    if (st.t - (e.layT || -9) < 0.4 || bossGuarded(e)) return;
    fx_(e.x, e.y - 18, 'steam'); snd('steam');
    if (e.armor === 1) return wolfBare(e);
    wolfCrack(e); toast('The ice armor cracked! Burn it again!', 2); wolfGo(e, 'crack');
  }

  function wolfAhead(e, x, y, ux, uy) {
    const r = roomAt(e.x, e.y), X = Math.floor((x + ux * 20) / T), Y = Math.floor((y - 3 + uy * 12) / T);
    for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const lx = i - r.rx * RW, ly = j - r.ry * RH, c = tileAt(i, j); if (lx > 1 && lx < RW - 2 && ly > 2 && ly < RH - 2 && c && tiles[c].solid && Math.abs(i * T + 8 - x - ux * 18) < 16 && Math.abs(j * T + 11 - y - uy * 12) < 15) return [i * T + 8, j * T + 11]; }
    return null;
  }
  function wolfPath(e, ux, uy, free) { let x = e.x, y = e.y; for (let k = 0; k < 90; k++) { const nx = x + ux * 4, ny = y + uy * 4; if (!free(e, nx, ny)) return free === wolfFree ? wolfAhead(e, x, y, ux, uy) : drumAhead(e, x, y, ux, uy); x = nx; y = ny; } return null; }

  function wolfAim(e, dx, dy, free = wolfFree) {
    const p = st.p, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
    for (const q of [0, 0.14, -0.14, 0.28, -0.28, 0.42, -0.42, 0.56, -0.56]) {
      const ux = Math.cos(a + q), uy = Math.sin(a + q); if (free !== wolfFree && [6, 13, 20, 26].some(k => !free(e, e.x + ux * k, e.y + uy * k))) continue;
      const z = wolfPath(e, ux, uy, free);
      if (z && !(q === 0 && (free === wolfFree ? Math.hypot(z[0] - p.x, z[1] - p.y) < 40 && Math.hypot(z[0] - e.x, z[1] - e.y) > d - 4 : (z[0] - p.x) * dx + (z[1] - p.y) * dy > 11 * d))) continue;
      e.dx = ux; e.dy = uy; e.face = ux > 0 ? 1 : -1; return true;
    }
    return false;
  }
  function wolfPillar(e) {
    if (!wolfAhead(e, e.x, e.y, e.dx, e.dy)) return false; fx_(e.x + e.dx * 20, e.y - 14, 'rubble');
    if (e.armor !== 2) { if (e.armor === 1 && !e.pilHint) { e.pilHint = true; toast('Burn cracked armor with the Fire Gourd!', 2.4); } return false; }
    if (bossGuarded(e)) return false;
    bossOrb(e); wolfCrack(e); st.quake = 0.45; snd('bossFall'); toast('It hit the pillar and cracked! Burn it now!', 2.4); wolfGo(e, 'crack'); e.long = 1; return true;
  }
  function wolfIcicles(e, n) { const p = st.p; addSpike(p.x, p.y, 0.1, 0.9, 'ice'); for (let i = 1; i < n; i++) { const a = Math.random() * 6.283, r = 26 + Math.random() * 46; addSpike(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7, 0.1 + i * 0.12, 0.9, 'ice'); } }
  function updateWolf(e, dt) {
    const p = st.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1; bossPhase(e); const wild = e.armor === 0, fast = BOSS_FAST[e.phase - 1] * (wild ? 0.7 : 1);
    if (e.armor < 2 && !['stagger', 'crack', 'refreeze'].includes(e.state)) { e.melt -= dt; if (e.melt <= 0 && e.state === 'prowl') { wolfGo(e, 'refreeze'); e.shake = 0.6; snd('freeze'); } }
    const prowl = () => { wolfGo(e, 'prowl'); e.long = 0; const a = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 2.6;  e.goal = [p.x + Math.cos(a) * 80, p.y + Math.sin(a) * 50]; };
    switch (e.state) {
      case 'rise':
        e.air = 90 * Math.max(0, 1 - e.st / e.riseT) ** 2; e.under = e.st < e.riseT;
        if (e.st >= e.riseT) { e.air = 0; e.under = false; st.quake = 0.3; fx_(e.x - 12, e.y - 2, 'puff'); fx_(e.x + 12, e.y - 2, 'puff'); snd('stomp', 1.1); prowl(); }
        break;
      case 'prowl': {
        e.face = dx > 0 ? 1 : -1;
        const gx = e.goal[0] - e.x, gy = e.goal[1] - e.y, gd = Math.hypot(gx, gy);
        if (gd > 4) { const sp = (wild ? 105 : e.phase >= 2 ? 70 : 55) * dt, nx = e.x + gx / gd * sp, ny = e.y + gy / gd * sp; if (wolfFree(e, nx, e.y)) e.x = nx; if (wolfFree(e, e.x, ny)) e.y = ny; }
        if (e.st < (wild ? 0.4 : 1.3 * fast)) break;
        if (wild) { e.last = e.last === 'pounce' && Math.random() < 0.3 ? 'breath' : 'pounce'; wolfGo(e, e.last); break; }
        const opt = ['charge', 'breath', 'charge']; if (e.phase >= 2) opt.push('howl'); const c = opt.filter(s => s !== e.last); e.last = c[Math.floor(Math.random() * c.length)]; wolfGo(e, e.last);
        break;
      }
      case 'charge': {
        const wind = (e.runs ? 0.62 : 0.8) * fast;
        if (e.st < wind) { if ((e.st < wind - 0.38 || e.dx == null) && !wolfAim(e, dx, dy)) { e.runs = 0; e.last = 'breath'; wolfGo(e, 'breath'); } break; }
        if (!e.fired) { e.fired = 1; snd('growl', 1.2); }
        const sp = (e.phase >= 2 ? 235 : 215) * dt, nx = e.x + e.dx * sp, ny = e.y + e.dy * sp;
        if (wolfFree(e, nx, ny)) { e.x = nx; e.y = ny; }
        else {
          if (wolfPillar(e)) break;
          wolfGo(e, 'bonk'); st.quake = 0.35; fx_(e.x + e.face * 22, e.y - 14, 'icebreak'); snd('bossFall', 1.1); snd('icebreak');
          if ((e.runs || 0) + 1 >= e.phase) wolfIcicles(e, e.phase >= 2 ? 4 : 3); break;
        }
        if (e.st >= wind + 1.6) { e.runs = 0; prowl(); }
        break;
      }
      case 'bonk':
        if (e.st >= 1.1 * fast * fast) { e.runs = (e.runs || 0) + 1; if (e.runs < e.phase) wolfGo(e, 'charge'); else { e.runs = 0; prowl(); } }
        break;
      case 'breath':
        e.face = dx > 0 ? 1 : -1;
        if (!e.fired && e.st >= 0.5) {
          e.fired = 1; const n = e.phase >= 2 ? 7 : 5, mx = e.x + e.face * 26, my = e.y - 16, a0 = Math.atan2(p.y - 7 - my, p.x - mx);
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.24; st.ents.push({ type: 'shot', kind: 'iceShard', x: mx + Math.cos(a) * 6, y: my + Math.sin(a) * 6, vx: Math.cos(a) * 100, vy: Math.sin(a) * 100, life: 3, t: 0 }); }
          snd('shotIce', 0.85, 1.2);
        }
        if (e.st >= (wild ? 0.8 : 1.1)) prowl();
        break;
      case 'howl':
        if (!e.fired && e.st >= 0.6) { e.fired = 1; snd('howl'); wolfIcicles(e, 6); }
        if (e.st >= 1.6) prowl();
        break;
      case 'pounce': {
        const wind = 0.6 - e.phase * 0.05, fly = 0.42, k = (e.st - wind) / fly;
        if (e.st < wind) {
          if (e.st < wind - 0.25 || !e.land) { const m = Math.min(1, 130 / dist); let u = m; while (u > 0 && !wolfFree(e, e.x + dx * u, e.y + dy * u)) u -= 0.08; u = Math.max(0, u); e.land = [e.x + dx * u, e.y + dy * u]; e.face = dx > 0 ? 1 : -1; e.from = [e.x, e.y]; }
          break;
        }
        if (k < 1) { if (!e.fired) { e.fired = 1; snd('swoop'); } e.x = e.from[0] + (e.land[0] - e.from[0]) * k; e.y = e.from[1] + (e.land[1] - e.from[1]) * k; e.air = Math.sin(k * Math.PI) * 26; break; }
        if (e.fired === 1) { e.fired = 2; [e.x, e.y] = e.land; e.air = 0; st.quake = 0.2; snd('stomp', 1.15); fx_(e.x - 12, e.y - 2, 'puff'); fx_(e.x + 12, e.y - 2, 'puff'); if (Math.hypot(p.x - e.x, (p.y - e.y) * 1.3) < 26) hurt(bossHurt(2), e.x, e.y); }
        if (k >= 1 + 0.55 / fly) { e.land = null; prowl(); }
        break;
      }
      case 'crack': if (e.st >= (e.long ? 1.1 : 0.5)) prowl(); break;
      case 'stagger': if (e.st >= 1) { snd('rage', 1.2); e.shake = 0.3; prowl(); e.st = 0.2; } break;
      case 'refreeze':
        e.wake = Math.min(1, e.st / 0.7);
        if (e.st >= 0.7) { wolfSet(e, 2); bossWake(e, 'iceShard', 4.5); fx_(e.x, e.y - 18, 'frost'); fx_(e.x - 14, e.y - 10, 'frost'); fx_(e.x + 14, e.y - 10, 'frost'); snd('freeze'); toast('The Frost Wolf grew new ice armor!', 1.6); prowl(); }
        break;
    }

    if (!e.under && !(e.air > 6) && e.state !== 'stagger' && Math.abs(e.x - p.x) < (e.state === 'charge' && e.fired ? 24 : 20) && Math.abs(e.y - p.y) < 11) hurt(bossHurt(2), e.x, e.y);
  }






  function catfishSpots(e) {
    const P = e.pool, mx = (P.x0 + P.x1) / 2, my = (P.y0 + P.y1) / 2, sp = [];
    for (const f of [0.25, 0.5, 0.75]) { const x = P.x0 + (P.x1 - P.x0) * f; sp.push({ x, y: P.y0 + 13, lx: x, ly: P.y0 - 8 }, { x, y: P.y1 - 3, lx: x, ly: P.y1 + 20 }); }
    sp.push({ x: P.x0 + 16, y: my + 6, lx: P.x0 - 22, ly: my + 6 }, { x: P.x1 - 16, y: my + 6, lx: P.x1 + 22, ly: my + 6 });
    return sp;
  }
  function catfishGo(e, s) {
    e.state = s; e.st = 0; e.fired = 0;
    e.shake = s === 'spit' ? 0.5 : s === 'gulp' ? 0.8 : 0;
  }
  function updateCatfish(e, dt) {
    const p = st.p; bossPhase(e); const fast = BOSS_FAST[e.phase - 1];
    const mouth = () => [e.x, e.y - 8];
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.vis < 0.5;
        if (e.st >= e.riseT) { e.vis = 1; e.under = false; catfishGo(e, 'dive'); }
        break;
      case 'dive': {
        if (!e.fired) {
          e.fired = 1; e.cnt++; e.fx0 = e.x; e.fy0 = e.y;
          const spots = catfishSpots(e), inhale = e.cnt % 2 === 0;
          let s;
          if (inhale) s = spots.reduce((a, b) => Math.hypot(a.lx - p.x, a.ly - p.y) < Math.hypot(b.lx - p.x, b.ly - p.y) ? a : b);
          else { const o = spots.filter(q => Math.hypot(q.x - e.x, q.y - e.y) > 30); s = o[Math.floor(Math.random() * o.length)]; }
          e.spot = s; e.next = inhale ? 'inhale' : 'spit';
          if (e.vis > 0.5) { fx_(e.x, e.y - 4, 'splash'); snd('splash', 0.85); }
          const n = e.phase >= 2 ? 3 : 1;
          for (let i = 0; i < n; i++) addSpike(p.x + (i ? (Math.random() - 0.5) * 70 : 0), p.y + (i ? (Math.random() - 0.5) * 40 : 0), 0.2 + i * 0.25, 0.8, true);
          if (e.phase >= 2 && Math.random() < 0.5 && st.ents.filter(o => o.type === 'jelly' && !o.dead).length < 2) for (const sx of [-1, 1]) addJelly(e, (e.pool.x0 + e.pool.x1) / 2 + sx * 40, e.pool.y1 + 24);
        }
        e.vis = Math.max(0, 1 - e.st / 0.3); e.under = true;
        const k = Math.min(1, e.st / (1.4 * fast)), sm = k * k * (3 - 2 * k);
        e.x = e.fx0 + (e.spot.x - e.fx0) * sm; e.y = e.fy0 + (e.spot.y - e.fy0) * sm;
        if (e.st >= 1.4 * fast + 0.2) { catfishGo(e, 'surface'); fx_(e.x, e.y - 4, 'splash'); snd('splash'); }
        break;
      }
      case 'surface': e.vis = Math.min(1, e.st / 0.4); e.under = e.vis < 0.5; if (e.st >= 0.45) catfishGo(e, e.next); break;
      case 'spit':
        if (e.fired < (e.phase >= 3 ? 2 : 1) && e.st >= 0.5 + e.fired * 0.45) {
          e.fired++; const n = e.phase >= 2 ? 5 : 3, a0 = Math.atan2(p.y - 7 - (e.y - 8), p.x - e.x) + (e.fired === 2 ? 0.15 : 0);
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.3; st.ents.push({ type: 'shot', kind: 'bolt', x: e.x + Math.cos(a) * 12, y: e.y - 8 + Math.sin(a) * 8, vx: Math.cos(a) * 100, vy: Math.sin(a) * 100, life: 3, t: 0 }); }
          snd('shotWater', 0.85, 1.2);
        }
        if (e.st >= (e.phase >= 3 ? 1.2 : 1.2 * fast)) catfishGo(e, 'dive');
        break;
      case 'inhale': {
        const [mx, my] = mouth(), dx = mx - p.x, dy = my - (p.y - 7), d = Math.hypot(dx, dy) || 1;
        if (e.st > 0.3 && e.st < 2.8) {
          if (d < 120 && p.kt <= 0) move(p, dx / d * 34 * dt, dy / d * 34 * dt);
          if (Math.floor(e.st * 8) !== Math.floor((e.st - dt) * 8)) snd('bubble', 1.1, 0.4);
          for (const o of st.ents) {
            if (o.dead || !(o.type === 'bomb' || (o.type === 'pick' && o.life < 9000))) continue;
            const ox = mx - o.x, oy = my - (o.y - 5), od = Math.hypot(ox, oy) || 1; if (od > 100) continue;
            o.x += ox / od * 75 * dt; o.y += oy / od * 75 * dt;
            if (od < 10) { o.dead = true; if (o.type === 'bomb') { catfishGo(e, 'gulp'); snd('gulp'); toast(`${e.name} swallowed the Thunder Bomb!`); return; } }
          }
          if (d < 16) hurt(bossHurt(2), mx, my);
        }
        if (e.st >= 3) catfishGo(e, 'dive');
        break;
      }
      case 'gulp':
        if (e.st >= 0.8) {
          fx_(e.x, e.y - 10, 'boom'); st.quake = 0.35; snd('boom');
          e.fx0 = e.x; e.fy0 = e.y; catfishGo(e, 'fly');
        }
        break;
      case 'fly': {
        const k = Math.min(1, e.st / 0.5); e.x = e.fx0 + (e.spot.lx - e.fx0) * k; e.y = e.fy0 + (e.spot.ly - e.fy0) * k; e.air = Math.sin(k * Math.PI) * 26;
        if (k >= 1) { e.air = 0; catfishGo(e, 'stun'); fx_(e.x, e.y - 6, 'puff'); snd('bossFall'); }
        break;
      }
      case 'stun':
        e.wake = Math.max(0, Math.min(1, e.st - winT(e) + 0.4) / 0.6);
        if (e.st >= winT(e) + 0.2) { bossWake(e, 'bolt'); e.fx0 = e.x; e.fy0 = e.y; catfishGo(e, 'hop'); snd('wake'); }
        break;
      case 'hop': {
        const k = Math.min(1, e.st / 0.45); e.x = e.fx0 + (e.spot.x - e.fx0) * k; e.y = e.fy0 + (e.spot.y - e.fy0) * k; e.air = Math.sin(k * Math.PI) * 20;
        if (k >= 1) { e.air = 0; e.vis = 1; catfishGo(e, 'dive'); }
        break;
      }
    }

    if (!e.under && (e.state === 'spit' || e.state === 'surface') && Math.hypot(e.x - p.x, e.y - 8 - (p.y - 7)) < 18) hurt(bossHurt(2), e.x, e.y);
  }

  function addJelly(b, x, y) {
    const a = Math.random() * 6.283, e = { type: 'jelly', x, y, hp: 2, enemy: true, ghost: true, minion: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, bounds: b.bounds };
    st.ents.push(e); fx_(x, y - 8, 'splash');
  }






  function bossGo(e, s) {
    e.state = s; e.st = 0; e.fired = 0;
    e.shake = { darts: 0.55, spikes: 0.45, summon: 0.65, sink: 0.3 }[s] || 0;
    if (e.shake) snd('bamboo');
  }
  function bossPick(e) {
    const minions = st.ents.filter(o => o.type === 'shoot' && !o.dead).length;
    let opt = ['spikes', 'darts'];
    if (e.phase >= 2 && minions < 2) opt.push('summon');
    if (e.phase >= 3) opt.push('sink', 'sink');
    if (opt.length > 1) opt = opt.filter(s => s !== e.last);
    return (e.last = opt[Math.floor(Math.random() * opt.length)]);
  }

  function addSpike(x, y, delay, warn, style) {
    const b = st.ents.find(o => o.boss), bd = b && b.bounds;
    if (bd) { x = Math.max(bd[0], Math.min(bd[2], x)); y = Math.max(bd[1] + 6, Math.min(bd[3], y)); }
    if (solidPx(x, y - 4)) return;
    st.ents.push({ type: 'spike', x, y, t: -(delay || 0), warn: warn || 0.75, flash: 0, water: style === true, fire: style === 'fire', icy: style === 'ice' });
  }
  function addShoot(x, y) {
    const e = { type: 'shoot', x, y, hp: 1, enemy: true, minion: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, hop: 0.5 + Math.random() * 0.4, hopT: 0, hvx: 0, hvy: 0 };
    if (!canStand(e, x, y)) return; st.ents.push(e); fx_(x, y - 6, 'puff'); fx_(x, y - 4, 'rubble');
  }
  function updateBamboo(e, dt) {
    const p = st.p;
    const ph = e.hp > e.max * 0.6 ? 1 : e.hp > e.max * 0.3 ? 2 : 3;
    if (ph > e.phase) { e.phase = ph; toast(ph === 2 ? `${e.name} is angry!` : `${e.name} is going all out!`); snd('rage'); e.shake = Math.max(e.shake, 0.5); }
    const fast = [0, 1, 0.78, 0.6][e.phase], tx = p.x, ty = p.y;
    if (e.hp < (e.lhp == null ? e.max : e.lhp)) e.hitN = (e.hitN || 0) + 1; e.lhp = e.hp;
    if (e.state === 'idle' && e.hitN >= 6 - e.phase) {
      e.hitN = 0; if (e.phase >= 2 && Math.random() < 0.5) bossGo(e, 'sink');
      else { bossGo(e, 'spikes'); e.fired = 1; snd('crumble', 1.15, 0.7); for (let i = 0; i < 10; i++) addSpike(e.x + Math.cos(i * 0.6283) * 30, e.y + Math.sin(i * 0.6283) * 22, 0, 0.55); }
    }
    switch (e.state) {
      case 'rise':
        e.vis = Math.min(1, e.st / e.riseT); e.under = e.vis < 0.6;
        if (e.st >= e.riseT) {
          e.vis = 1; e.under = false; bossGo(e, 'idle');
          if (e.ring) { e.ring = false; for (let i = 0; i < 8; i++) addSpike(e.x + Math.cos(i * Math.PI / 4) * 30, e.y + Math.sin(i * Math.PI / 4) * 22, 0, 0.5); }
        }
        break;
      case 'idle': if (e.st >= 1.3 * fast) bossGo(e, bossPick(e)); break;
      case 'darts': {
        const volleys = e.phase >= 3 ? 2 : 1;
        if (e.fired < volleys && e.st >= 0.55 + e.fired * 0.4) {
          e.fired++; const n = e.phase === 1 ? 3 : 5, a0 = Math.atan2(ty - 7 - (e.y - 28), tx - e.x) + (e.fired === 2 ? 0.16 : 0);
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; st.ents.push({ type: 'shot', kind: 'leafdart', x: e.x + Math.cos(a) * 10, y: e.y - 28 + Math.sin(a) * 6, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, life: 3, t: 0 }); }
          snd('shotLeaf');
        }
        if (e.st >= 0.6 + volleys * 0.4) bossGo(e, 'idle');
        break;
      }
      case 'spikes':
        if (!e.fired && e.st >= 0.45) {
          e.fired = 1; snd('crumble', 1.15, 0.7);
          if (e.phase === 1) { addSpike(tx, ty); addSpike(tx - 26, ty, 0.15); addSpike(tx + 26, ty, 0.15); }
          else if (e.phase === 2) { addSpike(tx, ty); for (let i = 0; i < 4; i++) { const a = Math.random() * 6.283, r = 22 + Math.random() * 24; addSpike(tx + Math.cos(a) * r, ty + Math.sin(a) * r, 0.1 + i * 0.08); } }
          else { const a = Math.atan2(ty - e.y, tx - e.x); for (let i = 1; i <= 7; i++) addSpike(e.x + Math.cos(a) * (14 + i * 18), e.y + Math.sin(a) * (10 + i * 18), i * 0.09, 0.55); addSpike(tx, ty, 0.2); }
        }
        if (e.st >= 1.5 * fast) bossGo(e, 'idle');
        break;
      case 'summon':
        if (!e.fired && e.st >= 0.65) {
          e.fired = 1; snd('bamboo', 1.25);
          for (const s of [-1, 1]) if (st.ents.filter(o => o.type === 'shoot' && !o.dead).length < 3) addShoot(e.x + s * 30, e.y + 10);
        }
        if (e.st >= 1.1) bossGo(e, 'idle');
        break;
      case 'sink':
        e.vis = Math.max(0, 1 - e.st / 0.5); e.under = e.st > 0.15;
        if (e.st >= 0.5) {
          const b = e.bounds, spots = BOSS_SPOTS.map(([fx, fy]) => [b[0] + fx * (b[2] - b[0]), b[1] + fy * (b[3] - b[1])]).filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 60 && Math.hypot(x - e.x, y - e.y) > 20);
          if (spots.length) { const s = spots[Math.floor(Math.random() * spots.length)]; e.x = s[0]; e.y = s[1]; }
          e.state = 'rise'; e.st = 0; e.riseT = 0.7; e.ring = true; e.shake = 0.7; snd('rumble');
        }
        break;
    }

    if (!e.under && Math.abs(e.x - p.x) < 15 && p.y > e.y - 12 && p.y < e.y + 8) hurt(bossHurt(2), e.x, e.y);
  }

  function bossDown(e) {
    hitStop(0.3); st.quake = Math.max(st.quake || 0, 0.5); st.flash = Math.max(st.flash || 0, 0.25);
    e.hp = 0; e.dying = 2.2; e.shake = 2.2; e.under = false; partOff(e); if (e.kind === 'mecha') { e.state = 'prone'; e.fist = null; } if (e.kind === 'demon') { e.state = 'stun'; e.air = 0; e.orb = null; e.vis = 1; e.barrier = false; } if (e.kind === 'crow') { e.air = 0; e.state = 'stun'; } if (e.kind === 'wolf') { e.air = 0; e.armor = 0; e.state = 'down'; } if (e.kind === 'general') { e.shade = false; e.state = 'down'; e.vis = 1; } if (e.kind === 'queen') { e.state = 'stun'; e.air = 0; e.vis = 1; } if (e.kind === 'drum') { e.state = 'stun'; e.vis = 1; e.dx = null; } if (e.kind === 'toad') { e.state = 'stun'; e.air = 0; e.tlen = 0; e.tx = null; }
    for (const o of st.ents) if (o.minion || o.type === 'spike' || o.type === 'thunder' || o.type === 'puddle' || o.type === 'wave' || o.type === 'fist' || (o.type === 'shot' && !o.friendly)) { o.dead = true; if (o.minion) fx_(o.x, o.y - 6, 'puff'); }
    for (const o of st.ents) if (o.type === 'trap') o.fire = 0;
    snd('bossDown'); toast(`You defeated ${e.name}!`, 3);
  }
  function relightRoom(e) { const r = roomAt(e.x, e.y); for (let y = r.ry * RH; y < (r.ry + 1) * RH; y++) for (let x = r.rx * RW; x < (r.rx + 1) * RW; x++) if (tileAt(x, y) === 'U') { st.grid[y][x] = 'V'; fx_(x * T + 8, y * T - 6, 'spark'); } }
  function bossDead(e) {
    if (e.guard) {
      e.dead = true; st.flags[e.guard] = true; fx_(e.x, e.y - 20, 'boom'); fx_(e.x, e.y - 10, 'puff'); st.flash = 0.3;
      if (e.kind === 'general') relightRoom(e);
      snd('great'); updateMechs(); return;
    }
    if (st.dream) { e.dead = true; fx_(e.x, e.y - 20, 'boom'); fx_(e.x, e.y - 10, 'puff'); for (let k = 0; k < 6; k++) fx_(e.x - 20 + k * 8, e.y - 6 - (k % 3) * 8, 'shimmer'); st.dream.won = 1.4; if (G.music) G.music.jingle('victory'); return; }
    e.dead = true; st.flags['boss_' + st.map] = true; st.flags.lastBoss = 'boss_' + st.map; fx_(e.x, e.y - 20, 'boom'); fx_(e.x, e.y - 10, 'puff');
    if (e.kind !== 'demon') { st.flags['peachAt_' + st.map] = [e.x, e.y]; st.ents.push(peachPick(e.x, e.y)); }
    if (e.kind === 'general') relightRoom(e);
    if (G.music) G.music.jingle('victory'); else snd('great');
    if (e.kind === 'demon') { st.flags.cleared = true; st.endT = 3.5; }
    else { st.shardT = 2; st.flags['back_' + st.map] = true; }
  }


  const INTRO_END = 25.5, INTRO_CAPS = [
    [0.6, 5.2, ['The Cloud Pearl sat in Yunlai Town\'s square.', 'It brought good weather and kept the monsters away.']],
    [5.6, 10.2, ['Then one night, a huge black cloud came...']],
    [10.4, 14.4, ['A hand reached out and seized the pearl--']],
    [14.6, 19.2, ['It broke into nine shards, strewn far and wide.', 'And every monster that found one turned vicious.']],
    [19.6, 25, null]
  ];
  const ALTAR_AT = [17.5 * T + 8, 13 * T + 14], INTRO_CAM = { x: ALTAR_AT[0] - 160, y: ALTAR_AT[1] - 118 };
  function beginGame() {
    const p = st.p; st.intro = null; loadMap('hub', 19, 21, 1); st.mode = 'play';
    say([`${HERO[p.hero].name} has come to Yunlai Town. A huge black cloud hangs overhead, and the Earth God in the square seems to be waiting for someone...`, byHero('＠That\'s one big black cloud... I can smell demons from here. Whatever they are, bring \'em on!', '＠Such a foul aura... That cloud isn\'t natural. First, I need to find out what happened here.'), 'Ask the Earth God about the Cloud Pearl.']);
  }
  function updateIntro(dt) {
    const I = st.intro; I.t += dt;
    if (pressed.esc || I.t >= INTRO_END) { st.intro.t = INTRO_END; startFade(beginGame); return; }
    if (pressed.act) { const nx = INTRO_CAPS.find(c => c[0] > I.t + 0.05); I.t = nx ? nx[0] : INTRO_END; snd('move'); }
    const pv = I.prev == null ? -1 : I.prev, at = k => pv < k && I.t >= k;
    if (at(12.6)) { snd('shatter'); snd('boom', 0.7, 0.7); }
    if (at(7.2)) snd('rumble');
    if (at(9.1)) snd('rumble', 0.8);
    I.prev = I.t;
  }
  function drawIntro() {
    const t = st.intro.t, ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const held = t < 10.5;
    const sc = sceneState(INTRO_CAM.x, INTRO_CAM.y); sc.ents = [{ type: 'altar', x: ALTAR_AT[0], y: ALTAR_AT[1], n: held ? 9 : 0, t: 0, flash: 0 }, { type: 'npc', id: 'tudi', spr: 'elder', x: 21 * T + 8, y: 13 * T + 14, t: st.t, flash: 0 }]; sc.t = st.t;
    present(G.world.draw(sc));

    const dark = 0.28 + 0.42 * ramp(5, 8.5) - 0.12 * ramp(19, 23);
    bx.fillStyle = `rgba(10,8,34,${dark})`; bx.fillRect(0, 0, W, H);

    const cl = ramp(5, 9);
    if (cl > 0) {
      const g0 = bx.createLinearGradient(0, 0, 0, 100); g0.addColorStop(0, `rgba(16,8,30,${0.85 * cl})`); g0.addColorStop(1, 'rgba(16,8,30,0)'); bx.fillStyle = g0; bx.fillRect(0, 0, W, 100);
      for (let i = 0; i < 11; i++) {
        const r = 16 + (i * 7) % 12, cx = ((i * 61 + t * (5 + (i % 3) * 3)) % 420) - 50, cy = -14 + (i % 3) * 11 + cl * 16;
        for (const [ox, oy, k] of [[-0.75, 0.15, 0.62], [0, -0.2, 0.85], [0.75, 0.15, 0.6]]) {
          const x = cx + ox * r, y = cy + oy * r, rr = r * k;
          bx.fillStyle = `rgba(38,26,60,${0.92 * cl})`; bx.beginPath(); bx.arc(x, y, rr, 0, Math.PI * 2); bx.fill();
          bx.strokeStyle = `rgba(140,100,190,${0.35 * cl})`; bx.lineWidth = 1; bx.beginPath(); bx.arc(x, y, rr - 0.5, Math.PI * 1.1, Math.PI * 1.9); bx.stroke();
        }
      }
    }

    const da = ramp(8, 10) * (1 - ramp(15, 17.5));
    if (da > 0) {
      const F = t > 10.3 && t < 12.8 ? G.beasts.get('demon', 'cast', Math.floor(st.t * 14) % 16, 0) : G.beasts.get('demon', 'idle', Math.floor(st.t * 8) % 16, 0), k = 1.35 / G.K;
      bx.save(); bx.globalAlpha = da * 0.85; const g = bx.createRadialGradient(160, 40, 0, 160, 40, 60); g.addColorStop(0, 'rgba(150,60,200,0.45)'); g.addColorStop(1, 'rgba(60,20,90,0)'); bx.fillStyle = g; bx.fillRect(100, -20, 120, 120);
      bx.imageSmoothingEnabled = false; bx.drawImage(F.im, 160 - F.at[0] * k, 70 - F.at[1] * k, G.iw(F.im) * k, G.ih(F.im) * k); bx.restore();
    }

    for (const lt of [7.2, 9.1, 12.6]) { const k = 1 - ramp(lt, lt + 0.35); if (t >= lt && k > 0) { bx.fillStyle = `rgba(235,240,255,${0.55 * k})`; bx.fillRect(0, 0, W, H); } }

    const base = [ALTAR_AT[0] - INTRO_CAM.x, ALTAR_AT[1] - INTRO_CAM.y - 27 / G.K], top = [160, 42];
    if (t >= 10.5 && t < 12.6) { const u = ramp(10.5, 12.5), e = u * u * (3 - 2 * u); G.world.drawPearl(bx, base[0] + (top[0] - base[0]) * e, base[1] + (top[1] - base[1]) * e + Math.sin(t * 9) * 1.2, 4.4 + u * 1.6, 9, st.t); }
    if (t >= 12.6 && t < 15.5) {
      const u = t - 12.6;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 9 + 0.2, sp = 120 + (i % 3) * 30, x = top[0] + Math.cos(a) * sp * u, y = top[1] + Math.sin(a) * sp * u * 0.8 + 30 * u * u;
        bx.save(); bx.globalCompositeOperation = 'lighter';
        for (let k = 1; k <= 4; k++) { const px = top[0] + Math.cos(a) * sp * (u - k * 0.04) , py = top[1] + Math.sin(a) * sp * (u - k * 0.04) * 0.8 + 30 * (u - k * 0.04) ** 2; bx.fillStyle = `rgba(255,220,140,${0.28 - k * 0.05})`; bx.fillRect(px - 1.5, py - 1.5, 3, 3); }
        const gl = bx.createRadialGradient(x, y, 0, x, y, 9); gl.addColorStop(0, 'rgba(255,225,140,0.7)'); gl.addColorStop(1, 'rgba(255,180,80,0)'); bx.fillStyle = gl; bx.fillRect(x - 9, y - 9, 18, 18);
        bx.translate(x, y); bx.rotate(st.t * 6 + i); bx.fillStyle = '#fff8d8'; bx.beginPath(); bx.moveTo(0, -4); bx.lineTo(2.6, 0); bx.lineTo(0, 4); bx.lineTo(-2.6, 0); bx.fill(); bx.fillStyle = 'rgba(255,210,120,0.8)'; bx.fillRect(-5, -0.5, 10, 1); bx.restore();
      }
    }

    if (t >= 19.6) { const u = ramp(19.6, 23), y = 214 - u * 70; bigHero(st.p.hero, 1, u < 1, 160, y, 1); }

    const cap = INTRO_CAPS.find(c => t >= c[0] && t < c[1]);
    if (cap) {
      const lines = cap[2] || [`Just then, ${HERO[st.p.hero].name} came to Yunlai Town...`];
      box(16, 156, 288, 18 + lines.length * 13); lines.forEach((s, i) => text(s, 160, 162 + i * 13, { size: 10.5, align: 'center' }));
    }
    text('{act} Next  {esc} Skip', 312, 6, { size: 8, align: 'right', color: '#a8a8c0' });
  }

  function startEnding() {
    say(['Lord Mirage faded into smoke, lost in the clouds...', 'It was never the pearl he feared. It was people remembering each other.', byHero('＠Hmph! Try coming back! I\'ll beat you every time!', '＠...It\'s finally over. Everyone in Yunlai can live in peace now.'), 'The black clouds parted, and golden sunlight spilled over Yunlai Town.', 'In the square, the Cloud Pearl glowed warmly again.'], () => startFade(() => { homeAgain(); autoSave(); st.mode = 'ending'; st.end = { t: 0 }; st.dialog = null; }));
  }

  function homeAgain() { const p = st.p; loadMap('hub', 20, 14, 0); p.hp = p.maxHp; p.mp = 100; st.retry = null; }
  function endLines() {
    const p = st.p, peach = Math.max(0, (p.maxHp - 8) / 2), beat = BOSSES.filter(([f]) => st.flags[f]).length, fish = Object.keys(st.flags.book || {}).length;
    return ['Wonders of Yunlai', '', `${HERO[p.hero].name} defeated Lord Mirage,`, 'and peace returned to the lands around Yunlai.', '', 'The Cloud Pearl, made whole from nine shards,', 'returned to its altar in the square.', '', 'The Earth God said with a smile:', '"The clouds are gone. We can all rest easy again."', '', '── Your Adventure ──', `Bosses Defeated  ${beat}/10`, `Cloud Pearl Shards  ${shardCount()}/9`, `Immortal Peaches  ${peach}`, `Fish Log  ${fish}/${Object.keys(G.fish).length}`, `Silver  ${p.money}`, '', ...G.quests.endLines(), '', 'The End', '', '── A Tribute ──', 'Inspired by the 1996 DOS game', 'The Legend of Dragon, with our respect.', 'An independent work, not affiliated with,', 'authorized or endorsed by its makers.', '', 'Thanks for playing!'];
  }
  const END_SPEED = 15;
  function updateEnding(dt) {
    const E = st.end; E.t += dt;
    const done = E.t * END_SPEED > H - 60 + endLines().length * 14 - 110;
    if (done && pressed.act) { snd('ok'); startFade(() => { homeAgain(); st.mode = 'play'; st.end = null; st.asFull = false; if (!autoSave()) toast('Press {esc} and save to keep your victory!', 4); }); }
    else if (pressed.act) E.t += 1.5;
  }
  function drawEnding() {
    const fest = st.flags.s_festival === 2; present(G.world.draw(sceneState(150 + Math.sin(st.t * 0.1) * 40, fest ? 92 : 60, true)));
    const g = bx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,214,120,0.38)'); g.addColorStop(0.5, 'rgba(40,24,60,0.55)'); g.addColorStop(1, 'rgba(10,8,30,0.82)');
    if (fest) { const q = bx.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(20,14,50,0.25)'); q.addColorStop(0.55, 'rgba(20,14,50,0.36)'); q.addColorStop(1, 'rgba(10,8,30,0.8)'); bx.fillStyle = q; } else bx.fillStyle = g;
    bx.fillRect(0, 0, W, H); if (fest) G.quests.sky(bx, st.t);
    else for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.17 + Math.sin(st.t * 0.3 + i) * 0.03; bx.fillStyle = `rgba(255,236,170,${0.05 + (i % 2) * 0.03})`; bx.beginPath(); bx.moveTo(160, -20); bx.lineTo(160 + Math.cos(a + 1.57) * 400 - 60, 260); bx.lineTo(160 + Math.cos(a + 1.57) * 400 + 60, 260); bx.fill(); }
    const p = st.p; bigHero(p.hero, 0, false, 46, 186, 2.2);
    const lines = endLines(), top = H - 60 - Math.min(st.end.t * END_SPEED, H - 60 + lines.length * 14 - 110);
    lines.forEach((s, i) => { const y = top + i * 14; if (y < 4 || y > H - 12) return; const big = i === 0 || s === 'The End'; text(s, 172, y, { size: big ? 14 : 9.5, align: 'center', color: big ? '#ffe066' : s.startsWith('──') ? '#ffd0dc' : '#ffffff' }); });
    if (st.end.t * END_SPEED > H - 60 + lines.length * 14 - 110 && Math.floor(st.t * 2) % 2) text('Press {act} to return to Yunlai', 172, 184, { size: 9, align: 'center', color: '#c9c9d8' });
  }

  function bossCheckpoint() { const p = st.p; st.lampUsed = false;  st.retry = { who: p, map: st.map, room: rkey(st.room), x: p.x, y: p.y, dir: p.dir, p: JSON.parse(JSON.stringify(p)) }; }
  function playerDown() {
    if (G.quests.rescue()) return;
    if (st.dream) return dreamEnd(false);
    const p = st.p, r = st.retry, toTitle = () => startFade(() => { st.mode = 'title'; st.menu = 0; }); p.hp = 0; stopCharge(p);
    const boss = st.ents.some(e => e.boss && !e.dead && !e.dying);
    const again = dun() ? 'Restart at entrance' : 'Restart this area', go = [() => startFade(retryEntry), toTitle], L = [again, 'Title Screen'];
    if (r && boss && r.map === st.map && st.room && rkey(st.room) === r.room) ask(['You\'re out of health...', 'Try again from the boss room door?'], c => [() => startFade(retryBoss), ...go][c](), ['Fight again', ...L]);
    else ask(['You\'re out of health...', dun() ? 'Restart at the dungeon entrance?\nItems and open doors are kept.' : 'Restart where you entered this area?\nYou keep everything you found.'], c => go[c](), L);
  }

  function retryEntry() {
    const p = st.p, a = st.arrive || {}, to = dunEntry(st.map) || (a.map === st.map ? [a.tx, a.ty, a.dir] : [Math.floor(p.safe[0] / T), Math.floor((p.safe[1] - 14) / T), 0]);
    p.hp = p.maxHp; p.mp = 100; st.dialog = null; loadMap(st.map, to[0], to[1], to[2]); if (!dun()) unstick(); p.safe = [p.x, p.y]; p.inv = 1.5; toast('Let\'s try that again!', 2); autoSave();
  }


  function dreamStart(map, done) {
    const p = st.p, keep = { map: st.map, x: p.x, y: p.y, dir: p.dir, p: JSON.stringify(p), flags: JSON.stringify(st.flags) }, bd = G.maps[map].ents.find(e => e.type === 'boss' && !e.guard); stopCharge(p); snd('warp', 0.8);
    startFade(() => {
      for (const k in st.flags) if (k.includes('_' + map) && !k.startsWith('ver_')) delete st.flags[k];
      p.hp = p.maxHp; p.mp = 100; st.dream = { map, t: 0, won: 0, done, keep }; st.shardT = st.endT = 0; loadMap(map, bd.x, bd.y + 4, 1); st.flags['boss_' + map] = true;
      const e = st.ents.find(o => o.boss && !o.guard), b = e.bounds; let best = 1e9, to = null;
      for (let y = b[1] + 16; y < b[3] - 4; y += 8) for (let x = b[0] + 16; x < b[2] - 16; x += 8) if (canStand(p, x, y) && !lavaOrSolid(x, y)) { const d = Math.abs(Math.hypot(x - e.x, y - e.y) - 92) + Math.abs(x - e.x) * 0.2 + (y < e.y ? 40 : 0); if (d < best) { best = d; to = [x, y]; } }
      if (to) { p.x = to[0]; p.y = to[1]; p.safe = [p.x, p.y]; p.dir = 1; } p.inv = 1.5; bossCheckpoint(); st.dream.room = rkey(st.room); st.toast = null;
    });
  }
  function dreamStep(dt) {
    const D = st.dream; if (D.over) return; if (D.won) { D.won -= dt; if (D.won <= 0) dreamEnd(true); return; }
    const e = st.ents.find(o => o.boss && !o.guard); if (e && e.state !== 'rise' && !e.dying) D.t += dt;
    if (st.room && !st.slide && rkey(st.room) !== D.room) dreamEnd(false, 'out');
  }
  function dreamEnd(won, why) {
    const D = st.dream; if (!D || D.over) return; D.over = true; snd('warp', 0.7);
    startFade(() => {
      const k = D.keep, p = st.p, played = st.flags.playT; for (const q in p) delete p[q]; Object.assign(p, JSON.parse(k.p)); st.flags = JSON.parse(k.flags); if (played) st.flags.playT = played; st.dream = null; st.retry = null; st.pause = null; st.shardT = st.endT = 0; st.lampUsed = false;
      loadMap(k.map, Math.floor(k.x / T), Math.floor((k.y - 14) / T), k.dir); p.x = k.x; p.y = k.y; p.safe = [p.x, p.y]; unstick(); camTarget(true); st.toast = null; st.banner = null; D.done(D.map, { won, t: D.t, why });
    });
  }

  function leftBoss() {
    const p = st.p, r = st.retry; if (!r || r.who !== p || !st.ents || !st.ents.some(e => e.boss && !e.dead && !e.dying)) return;
    r.p.gourds.forEach((c, i) => { if (p.gourds[i] === 'e') p.gourds[i] = c; });
  }
  function retryBoss() {
    const r = st.retry, p = Object.assign(st.p, JSON.parse(JSON.stringify(r.p)));
    p.hp = p.maxHp; p.mp = 100; p.inv = 1.5; st.dialog = null;
    loadMap(r.map, (r.x - 8) / T, (r.y - 14) / T, r.dir); toast('Rematch!', 2);
  }

  const WARD = 'up up down down left right left right'.split(' '), warded = () => !!st.ward && st.ward === st.map && !st.dream;
  function wardKey(pz) {
    for (const k of ['up', 'down', 'left', 'right']) if (pressed[k]) pz.keys = (pz.keys || []).concat(k).slice(-WARD.length);
    if (!pz.keys || pz.keys.join() !== WARD.join()) return; pz.keys = null; if (!dun() || st.dream || warded()) return; st.ward = st.map; snd('great', 1.15, 0.7);
  }
  function hurt(n, fromX, fromY) {
    const p = st.p; if (p.inv > 0) return;
    if (!warded()) p.hp -= n; p.inv = 1.1; stopCharge(p); hitStop(0.09); st.quake = Math.max(st.quake || 0, 0.18); st.hurtFx = 0.4; if (p.pole && p.pole.grab) { p.pole.grab.x = p.x; p.pole.grab.y = p.y; } p.pole = null; p.leap = null; p.dash = null; p.air = 0; const a = Math.atan2(p.y - fromY, p.x - fromX); p.kvx = Math.cos(a) * 130; p.kvy = Math.sin(a) * 130; p.kt = 0.14;
    snd('hurt');
    if (st.fishing) { if (st.fishing.phase !== 'caught') st.toast = { s: 'Ouch! The line went slack...', t: 2 }; st.fishing = null; }
    if (p.hp <= 0) playerDown();
  }


  function updatePlay(dt) {
    const p = st.p, hs = HERO[p.hero]; syncDoors();
    if (pressed.esc || away) { st.pause = { sel: 0 }; if (!away) snd('back'); return; }
    p.inv = Math.max(0, p.inv - dt); p.dashCd = Math.max(0, (p.dashCd || 0) - dt); p.spin = Math.max(0, p.spin - dt); p.whirl = Math.max(0, p.whirl - dt); p.cloak = Math.max(0, (p.cloak || 0) - dt); st.flare = Math.max(0, (st.flare || 0) - dt); st.flash = Math.max(0, (st.flash || 0) - dt); st.fogClear = Math.max(0, (st.fogClear || 0) - dt);
    st.eclipse = Math.max(0, Math.min(1, (st.eclipse || 0) + dt * (st.ents.some(e => e.type === 'tiangou' && e.shade && !e.dead) ? 1.6 : -1.2)));
    if (st.slide) { updateSlide(dt); return; }
    if (p.hole) {
      const h = p.hole; h.t += dt; p.walk = 0; p.x += (h.cx - p.x) * Math.min(1, dt * 18); p.y += (h.cy - p.y) * Math.min(1, dt * 18);
      if (h.sky) { p.inv = Math.max(p.inv, 0.1); updateEnts(dt); if (p.hole === h && h.t >= 0.95) fallEnd(p); return; }
      if (h.t >= 0.6 && !st.fade) startFade(() => { p.hole = null; warpTo(h.to[0], h.to[1], null); p.dropY = 56; });
      return;
    }
    if (p.climb) {
      const c = p.climb; c.t += dt; const k = Math.min(1, c.t / c.dur); p.x += (c.x - p.x) * Math.min(1, dt * 14); p.y = c.y0 + (c.y1 - c.y0) * (c.slip ? k * k : k);
      if (c.slip) { p.walk = 0; if (Math.random() < dt * 30) fx_(p.x - 7 + Math.random() * 14, p.y - 1, 'sand'); } else { p.dir = 1; p.walk += dt * 7; c.s = (c.s || 0) - dt; if (c.s <= 0) { c.s = 0.22; snd('steps', 1.3, 0.4); } }
      if (k >= 1) { p.climb = null; p.walk = 0; c.end(); } camTarget(false); return;
    }
    G.quests.tick(dt); if (st.dialog || st.fade) return;
    if (G.games.on()) { if (G.games.tick(dt, pressed)) { camTarget(false); return; } if (st.dialog || st.fade) return; }
    G.folk.tick(dt); if (st.dream) { dreamStep(dt); if (st.fade) return; }
    if (st.endT > 0) { st.endT -= dt; if (st.endT <= 0) { st.endT = 0; startEnding(); return; } }
    if (st.shardT > 0 && !st.dialog) { st.shardT -= dt; if (st.shardT <= 0) shardMsg(); }
    lampNotice(); if (st.dialog) return;
    updateBack(dt); if (st.fade) return;
    if (st.fishing) { p.walk = 0; updateFishing(dt); updateEnts(dt); camTarget(false); return; }
    updateCharge(p, dt);
    const onIce = tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === 'i'; let steered = false;
    const inQuick = !p.leap && !p.dash && quickAt(p.x, p.y - 3) > 0;
    const inPoison = !p.leap && !p.dash && !st.flags.poisonpearl && tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === 'p';
    if (p.blow > 0) {
      p.blow -= dt; p.walk = 0; move(p, (p.blowV || 240) * dt, 0);
      if (Math.random() < dt * 24) fx_(p.x - 10 + Math.random() * 20, p.y - 2 - Math.random() * 14, 'sand');
    }
    else if (p.dropY > 0) {
      p.walk = 0; p.dropY = Math.max(0, p.dropY - dt * 260);
      if (!p.dropY) { fx_(p.x, p.y - 2, 'puff'); st.quake = 0.15; snd('land'); p.safe = [p.x, p.y]; }
    }
    else if (p.dash) { updateDash(p, dt); p.walk += dt * 14; }
    else if (p.kt > 0) { p.kt -= dt; p.glide = null; const x0 = p.x, y0 = p.y; move(p, p.kvx * dt, p.kvy * dt); if (dun() && st.room && rkey(roomAt(p.x, p.y)) !== rkey(st.room) && st.ents.some(e => e.boss && !e.dead && !e.dying)) { p.x = x0; p.y = y0; } }
    else if (p.glide) updateGlide(p, dt);
    else if (p.leap) {
      const L = p.leap; L.t += dt; const k = Math.min(1, L.t / L.dur);
      p.x = L.x0 + (L.x1 - L.x0) * k; p.y = L.y0 + (L.y1 - L.y0) * k; p.air = Math.sin(k * Math.PI) * 14;
      if (k >= 1) { p.leap = null; p.air = 0; fx_(p.x, p.y - 2, 'puff'); snd('land', 1.4, 0.6); if (!st.flags.poisonpearl && tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === 'p') { poisonHit(p); if (p.hp <= 0) return; } }
    }
    else if (p.atk > 0) { swingHit(p); p.atk -= dt; }
    else if (p.whirl > 0) {  }
    else if (p.pole) { updatePole(p, dt); }
    else {

      let dx = (down.right ? 1 : 0) - (down.left ? 1 : 0), dy = (down.down ? 1 : 0) - (down.up ? 1 : 0);
      steered = true;
      if (dx || dy) {
        const want = []; if (dy > 0) want.push(0); if (dy < 0) want.push(1); if (dx < 0) want.push(2); if (dx > 0) want.push(3);
        if (!want.includes(p.dir)) p.dir = dx ? (dx < 0 ? 2 : 3) : (dy > 0 ? 0 : 1);
        const inGrass = grassAt(p.x, p.y), sp = (dx && dy ? 0.7071 : 1) * hs.speed * (p.chg ? 0.85 : 1) * (inQuick ? 0.55 : 1) * (inPoison ? 0.45 : 1) * (inGrass ? GRASS_SLOW : 1) * (st.t - (st.leechT || -9) < 0.15 ? 0.6 : 1) * (st.t - (st.webT || -9) < 0.1 && st.t >= st.webT ? 0.1 : 1), k = sp * dt;
        if (tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === '7') { const D = DIRS[p.dir]; if (!glideStart(p, D[0], D[1]) && !tryDoor(true)) pushBlock(p, D[0], D[1], dt); }
        else if (onIce) slide(p, dx * sp, dy * sp, dt, true);
        else { if (!move(p, dx * k, dy * k)) { if (!(dx && dy) && !tryDoor(true) && !tryGate(p, dx, dy) && !pushBlock(p, dx, dy, dt)) nudge(p, dx * k, dy * k); } else p.pushT = 0; p.ivx = dx * sp; p.ivy = dy * sp; }
        if (DIRS.some(([u, v]) => canStand(p, p.x + u, p.y + v, true))) p.jamT = 0; else if ((p.jamT = (p.jamT || 0) + dt) > 0.25) { p.jamT = 0; unstick(); }
        if (!p.walk) p.walk = 1; p.walk += dt * hs.speed / 6 * (inGrass ? 0.75 : 1); if (inGrass && (st.rustle = (st.rustle || 0) - dt) <= 0) { st.rustle = 0.3; snd('grass', 0.8 + Math.random() * 0.3, 0.35); fx_(p.x + (Math.random() - 0.5) * 8, p.y - 2, 'leaf', 0.3); }
      } else { p.walk = 0; if (onIce) slide(p, 0, 0, dt, false); else { p.ivx = 0; p.ivy = 0; } }
      if (pressed.act) { if (!tryInteract()) attack(); }
      else if (pressed.magic) useItem();
      else if (pressed.dash) dashGo(p);
      else if (pressed.fish) startFishing();
      else if (pressed.red) drinkGourd(p, 'r');
      else if (pressed.green) drinkGourd(p, 'g');
    }
    if (onIce && !steered && p.kt <= 0 && !p.leap) slide(p, 0, 0, dt, false);
    { const sl = tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === '7', was = p.onSlick; p.onSlick = sl;
      if (sl && !was && !p.glide && !p.leap && !p.dash && p.kt <= 0) { const D = DIRS[p.dir]; glideStart(p, D[0], D[1]); } }

    { const fx = Math.floor(p.x / T), fy = Math.floor((p.y - 3) / T); if (tileAt(fx, fy) === 'r' && !p.leap && !(p.dropY > 0)) { const fl = flowAt(fx, fy); move(p, fl[0] * fl[2] * dt, fl[1] * fl[2] * dt); } }

    { const c = tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)), bl = c && tiles[c].belt; if (bl && !p.leap && !p.dash) { const v = (down.up && bl[1] > 0) || (down.down && bl[1] < 0) || (down.left && bl[0] > 0) || (down.right && bl[0] < 0) ? Math.max(80, hs.speed + 8) : 80; move(p, bl[0] * v * dt, bl[1] * v * dt); }  if (c === '&' && Math.random() < dt * 6) fx_(p.x + (Math.random() - 0.5) * 12, p.y - 1, 'bubble'); }


    if (!p.leap && !p.dash) {
      const qd = quickAt(p.x, p.y - 3);
      if (hotAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T))) burn(p);
      else if (qd && !(p.blow > 0)) { pullQuick(p, dt, qd); if (st.fade) return; }
      else if (!st.flags.poisonpearl && tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === 'p') soakPoison(p, dt);
      else if (G.games.pad(p.x, p.y - 3)) {  }
      else if (G.tiles[tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T))]?.fall || (tileAt(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === ':' && !phaseOn(Math.floor(p.x / T), Math.floor((p.y - 3) / T)))) { const hx = Math.floor(p.x / T), hy = Math.floor((p.y - 3) / T); if (tileAt(hx, hy) === '0') fallHole(p, hx, hy); else fallSky(p); }
      else if (G.foes.hole(p.x, p.y - 3)) { const o = G.foes.hole(p.x, p.y - 3); fallSky(p); p.hole.cx = o.x; p.hole.cy = o.y; }
      else { if (firm(Math.floor(p.x / T), Math.floor((p.y - 3) / T))) p.safe = [p.x, p.y]; p.sinkT = Math.max(0, (p.sinkT || 0) - dt); p.psnT = 0; p.psnTick = 0; }
    }
    if (st.map === 'swamp' && !st.flags.swampWarn && !st.flags.wheel && !st.flags.boss_bogcave && !p.leap) { st.flags.swampWarn = true; say([byHero('＠Ugh, what a stink... This bog looks nasty. I bet the monsters in here are a lot meaner than before.', '＠The poison is thick here. The monsters inside must be far fiercer than before.'), byHero('＠I could still push through. But first, fill up every gourd bottle!', '＠Going in now is too risky. If I must, I should fill my gourd bottles first.')]); return; }

    { const sg = G.maps[st.map].sentry, tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);
      if (sg && !(p.blow > 0)) {
        if (!st.flags.windpearl && !(p.cloak > 0) && tx >= sg.x0 && tx <= sg.x1 && ty >= sg.y0 && ty <= sg.y1) { if (!st.sentryT) snd('rumble', 1.2, 0.6); st.sentryT += dt; if (st.sentryT > 0.5) sentryBlow(p, sg); }
        else st.sentryT = 0;
      } }

    { const gl = G.maps[st.map].gale, tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);
      if (gl && !st.flags.windpearl && !p.dash && tx >= gl.x0 && tx <= gl.x1 && ty >= gl.y0 && ty <= gl.y1) {
        move(p, 0, 110 * dt); st.galeT = (st.galeT || 0) + dt;
        if (Math.random() < dt * 8) fx_(p.x - 8 + Math.random() * 16, p.y - 4 - Math.random() * 12, 'puff');
        if (!st.flags.galehint) { st.flags.galehint = true; toast('The gale in the pass is too strong!', 2.4); }
        else if (st.galeT > 3 && !st.galeHint2) { st.galeHint2 = true; toast('They say the desert boss has a wind pearl.', 3.2); }
      } }

    { const d = G.maps[st.map]; let storm = false;
      if (d.storm && Math.floor((p.y - 3) / T) <= d.storm.y1) storm = true;
      if (d.storms && st.room && d.storms.includes(rkey(st.room))) storm = true;
      if (storm) { st.stormT = (st.stormT == null ? 1.5 : st.stormT) - dt; if (st.stormT <= 0) { st.stormT = 2.4 + Math.random() * 0.8; addThunder(p.x + (Math.random() - 0.5) * 16, p.y + (Math.random() - 0.5) * 10, 0, 0.9); } }
      else st.stormT = 1.5; }


    if (st.room && !p.dash && !p.leap && !(p.dropY > 0)) for (const wd of windList(G.maps[st.map])) {
      if (st.flags.windpearl && !wd.drum) continue;
      const tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T); if (!inWind(wd, st.room, tx, ty)) continue;
      const w = windLive(wd, st.t); if (!w.on) continue; const v = w.v;
      const lee = [1, 2].some(k => { const c = tileAt(tx - v[0] * k, ty - v[1] * k); return c && tiles[c].solid && !tiles[c].door; });
      const hs = (wd.str || 70) * dt, nx = Math.floor((p.x + v[0] * hs) / T), ny = Math.floor((p.y - 3 + v[1] * hs) / T);
      if ((nx !== tx || ny !== ty) && (G.maps[st.map].stairs || []).some(s => (nx >= s[0] && nx < s[0] + (s[4] || 1) && ny === s[1]) || (nx === s[2] && ny === s[3]))) continue;
      if (!lee) { move(p, v[0] * (wd.str || 70) * dt, v[1] * (wd.str || 70) * dt); if (Math.random() < dt * (wd.drum ? 3 : 10)) fx_(p.x - v[0] * (wd.drum ? 16 : 10) + (Math.random() - 0.5) * 8, p.y - 4 - Math.random() * 12, wd.drum ? 'puff' : 'sand'); if (wd.drum && !st.flags.drumwind) { st.flags.drumwind = true; snd('gale'); toast('Gusts from the drum! Even the Wind Pearl can\'t help!', 3); } }
    }

    if (dun() && st.room) { const r = roomAt(p.x, p.y); if (r.rx !== st.room.rx || r.ry !== st.room.ry) { startSlide(r); return; } }

    const tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);

    if (st.stairLock && (tx < st.stairLock[0] || tx >= st.stairLock[0] + (st.stairLock[2] || 1) || ty !== st.stairLock[1])) st.stairLock = null;
    if (!st.stairLock && !(p.dropY > 0) && !st.ents.some(e => e.boss && !e.dead && st.room && rkey(roomAt(e.x, e.y)) === rkey(st.room))) for (const s of (G.maps[st.map].stairs || []).concat((G.maps[st.map].lifts || []).filter((l, i) => st.flags['lf_' + st.map + i]))) {
      const a = tx >= s[0] && tx < s[0] + (s[4] || 1) && s[1] === ty, b = s[2] === tx && s[3] === ty; if (!a && !b) continue;
      const to = a ? [s[2], s[3]] : [s[0], s[1], s[4]]; st.stairLock = to; snd('steps');
      startFade(() => warpTo(to[0] + ((to[2] || 1) - 1) / 2, to[1], null)); return;
    }
    for (const ex of G.maps[st.map].exits) {
      if (tx < ex.x || ty < ex.y || tx >= ex.x + ex.w || ty >= ex.y + ex.h) continue;
      if (ex.tile && tileAt(ex.x, ex.y) !== ex.tile) continue;
      if (ex.when && !st.flags[ex.when]) continue;
      if (ex.slope) { goSlope(ex); return; }
      snd('steps'); startFade(() => { loadMap(ex.to, ex.tx, ex.ty, ex.dir); autoSave(); }); return;
    }
    updateEnts(dt); if (G.ult.step(st, dt)) { snd('ult'); st.quake = Math.max(st.quake || 0, 0.12); } if (dun()) { openBoss(); checkClear(); } if (G.maps[st.map].plates) updatePlates(); if (G.maps[st.map].mechs) updateMechs(false); regrowShoots(dt); updateCool(dt); camTarget(false);
  }


  function goSlope(ex) {
    const p = st.p, first = !st.flags.dvRope, down = ex.slope > 0; stopCharge(p); p.dash = p.leap = p.glide = null; p.air = 0; p.atk = 0; p.whirl = 0; p.kt = 0; st.flags.dvRope = true; if (first) snd('sand');
    p.climb = { t: 0, dur: down ? 0.35 : 0.7, x: down ? p.x : ex.x * T + 8, y0: p.y, y1: down ? p.y + 14 : 6, slip: first, end: () => startFade(() => {
      loadMap(ex.to, ex.tx, ex.ty, ex.dir); autoSave(); if (!down) return; const y = p.y;
      p.y = 8; p.climb = { t: 0, dur: first ? 0.55 : 0.8, x: p.x, y0: 8, y1: y, slip: first, end: () => {
        p.dir = 0; if (!first) return; fx_(p.x, p.y - 2, 'puff'); fx_(p.x - 8, p.y - 2, 'sand'); fx_(p.x + 8, p.y - 2, 'sand'); st.quake = 0.15; snd('land');
        say(['That slope was steep! You slid all the way to the bottom!', 'Luckily, you tied a rope to the post at the top first. From now on you can climb the rope back to the desert.']);
      } };
    }) };
  }




  function toast(s, t) { st.toast = { s: keyfy(s), t: t || 1.8 }; }

  const FLOAT = [[7, 8, 5], [6, 6, 4], [4, 5, 3], [2, 3, 1]];
  function afloat(x, y, m) { const [a, b, c] = FLOAT[m]; for (const X of [x - a, x, x + a]) for (const Y of [y - b, y, y + c]) if (tileAt(Math.floor(X / T), Math.floor(Y / T)) !== '~') return false; return true; }

  function castSpot(x0, y0, D) {
    for (let m = 0; m < FLOAT.length; m++) {
      let best = null, bs = 1e9;
      for (let d = 8; d <= 54; d++) for (let s = -9; s <= 9; s++) { const q = Math.abs(d - 36) + Math.abs(s) * 2; if (q >= bs) continue; const x = x0 + D[0] * d + D[1] * s, y = y0 + D[1] * d + D[0] * s; if (afloat(x, y, m)) { bs = q; best = [x, y, m]; } }
      if (best) return best;
    }
    return null;
  }
  function startFishing() {
    const p = st.p, spot = G.maps[st.map].fishSpot, D = DIRS[p.dir];
    if (!st.flags.rod) { toast('No rod. The Old Fisherman by Yunlai\'s pond may have one.', 2.4); snd('no'); return; }
    if (!spot) { toast('There\'s nowhere to fish here.'); snd('no'); return; }
    for (const d of [36, 28, 44, 20, 52, 14, 9]) {
      const x = p.x + D[0] * d, y = p.y - 6 + D[1] * d;
      if (tileAt(Math.floor(x / T), Math.floor(y / T)) !== '~' && (D[1] || tileAt(Math.floor(x / T), Math.floor(p.y / T)) !== '~')) continue;
      const h = D[1] > 0 ? -4 : D[1] ? 4.7 : 0;
      const c = castSpot(p.x + h, p.y - 6, D) || [x, y, -1]; st.fishing = { phase: 'cast', t: 0, bx: c[0], by: c[1], m: c[2], nib: 0, vx: p.x + h, vy: p.y, vh: 12 };
      snd('cast'); return;
    }
    toast('Face the water to cast your line.'); snd('no');
  }
  function endFishing(msg) { st.fishing = null; toast(msg, 2.2); snd('plop', 0.85); }

  const fishOk = F => !F.cond || (F.cond === 'rain' ? raining() : !!st.flags[F.cond]);

  const baseFish = () => Object.keys(G.fish).filter(k => (G.fish[k].spot === 'pond' || G.fish[k].spot === 'river') && !G.fish[k].cond);
  function pickFish() {
    const spot = G.maps[st.map].fishSpot, gold = st.flags.goldHook, list = Object.keys(G.fish).filter(k => G.fish[k].spot === spot && fishOk(G.fish[k]));
    const w = list.map(k => G.fish[k].w * (gold && G.fish[k].rare ? 1.8 : 1) * (raining() && G.fish[k].rare ? 1.6 : 1)), tot = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot; for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
    return list[0];
  }
  function catchFish() {
    const f = st.fishing, F = G.fish[f.fish], p = st.p, book = st.flags.book || (st.flags.book = {});
    const size = Math.round(F.size[0] + Math.pow(Math.random(), 1.6) * (F.size[1] - F.size[0]));
    f.first = !book[f.fish]; f.newRec = !f.first && size > book[f.fish];
    book[f.fish] = Math.max(book[f.fish] || 0, size);
    if (F.val > 0) p.basket[f.fish] = (p.basket[f.fish] || 0) + 1;
    f.phase = 'caught'; f.t = 0; f.size = size;
    snd('splash', 1.1, 0.7); snd('solve', 1, 1, 0.12); G.quests.caught(f);
  }
  function updateFishing(dt) {
    const f = st.fishing, p = st.p, gold = st.flags.goldHook, D = DIRS[p.dir];
    const hit = pressed.act || pressed.fish, hold = down.act || down.fish, moved = down.up || down.down || down.left || down.right;
    f.t += dt;
    switch (f.phase) {
      case 'cast':
        if (f.t >= 0.45) { f.phase = 'wait'; f.t = 0; f.wait = ((gold ? 1.2 : 1.6) + Math.random() * 3.4) * (raining() ? 0.65 : 1); snd('plop'); }
        break;
      case 'wait':
        if (f.nib > 0) f.nib -= dt;
        else if (Math.random() < dt * 0.55 && f.t < f.wait - 0.5) { f.nib = 0.3; snd('plop', 1.6, 0.35); }
        if (hit || moved) return endFishing(f.nib > 0 ? 'Too soon! You scared the fish away.' : 'You put away your rod.');
        if (f.t >= f.wait && st.map === 'river' && !st.flags.boss_palace && Math.random() < 0.1) {
          st.quake = 0.35; snd('splash', 0.75); snd('roar', 0.8, 0.5); return endFishing('A huge shadow shot past and swallowed your fish, bait and all...');
        }
        if (f.t >= f.wait) {
          f.phase = 'bite'; f.t = 0; f.fish = pickFish(); f.win = G.fish[f.fish].win * (gold ? 1.5 : 1);
          snd('bite');
        }
        break;
      case 'bite':
        if (hit) { f.phase = 'reel'; f.t = 0; f.prog = 0.3; f.ten = 0.15; f.strug = false; f.sT = 0.8 + Math.random(); snd('hook'); }
        else if (f.t > f.win) return endFishing('Got away... Pull as soon as the float dips!');
        break;
      case 'reel': {
        const P = G.fish[f.fish].pow, name = G.fish[f.fish].name;
        f.sAge = (f.sAge || 0) + dt;
        f.sT -= dt;
        if (f.sT <= 0) {
          f.strug = !f.strug; f.sAge = 0;
          f.sT = f.strug ? (0.4 + Math.random() * 0.5) * Math.min(1.4, P) : 1.2 + Math.random() * 1.5;
          if (f.strug) snd('splash', 1.15, 0.5);
        }
        if (hold) {
          f.prog += (f.strug ? 0 : 0.3 / Math.sqrt(P)) * dt;
          f.ten += (f.strug && f.sAge > 0.2 ? 0.9 : 0.25) * P * (gold ? 0.75 : 1) * dt;
          f.click = (f.click || 0) + dt; if (f.click > 0.12) { f.click = 0; snd('click'); }
        } else {
          f.ten = Math.max(0, f.ten - 0.85 * dt);
          f.prog -= (f.strug ? 0.07 : 0.04) * P * dt;
        }
        if (f.ten >= 1) { snd('snapLine'); return endFishing(`Snap! The line broke, and the ${name} got away.`); }
        if (f.prog <= 0) return endFishing(`The ${name} slipped off the hook...`);
        if (f.prog >= 1) catchFish();
        break;
      }
      case 'caught':
        if (f.t > 0.4 && hit) { st.fishing = null; return; }
        break;
    }

    if (f.phase === 'cast') {
      const k = Math.min(1, f.t / 0.45), ox = p.x + D[0] * 8, oy = p.y - 4 + D[1] * 8;
      f.vx = ox + (f.bx - ox) * k; f.vy = oy + (f.by - oy) * k; f.vh = Math.sin(k * Math.PI) * 20 + (1 - k) * 14;
    } else if (f.phase !== 'caught') {
      const pull = f.phase === 'reel' ? f.prog * 0.35 : 0;
      f.vx = f.bx + (p.x - f.bx) * pull; f.vy = f.by + (p.y - 6 - f.by) * pull;
      if (f.phase === 'wait') f.vh = f.nib > 0 ? -2.5 : Math.sin(f.t * 3) * 0.6;
      else if (f.phase === 'bite') f.vh = -4.5 + Math.sin(f.t * 40) * 0.8;
      else f.vh = -1 + (Math.random() - 0.5) * (f.strug ? 3 : 1.2);

      if (f.m < 0 ? tileAt(Math.floor(f.vx / T), Math.floor(f.vy / T)) !== '~' : !afloat(f.vx, f.vy, f.m)) { f.vx = f.lx == null ? f.bx : f.lx; f.vy = f.ly == null ? f.by : f.ly; } else { f.lx = f.vx; f.ly = f.vy; }
    }
  }

  function updateEnts(dt) {
    const p = st.p, add = [];
    const cdK = MOB_CD[tier()];
    for (const e of st.ents) {
      e.t += dt; if (e.flash > 0) e.flash -= dt;
      if (e.type === 'fx') { if (e.t > (e.life || 0.45)) e.dead = true; continue; }
      if (e.type === 'block') { const m = e.mv; if (m) { m.t = Math.min(1, m.t + dt / (m.fast ? 0.1 : 0.28)); e.x = m.x0 + (m.x1 - m.x0) * m.t; e.y = m.y0 + (m.y1 - m.y0) * m.t; if (m.t >= 1) { const bx = Math.floor(e.x / T), by = Math.floor(e.y / T); if (m.dx != null && tileAt(bx, by) === '7' && blockFree(e, bx + m.dx, by + m.dy)) e.mv = { x0: e.x, y0: e.y, x1: (bx + m.dx) * T + 8, y1: (by + m.dy) * T + 14, t: 0, dx: m.dx, dy: m.dy, fast: true }; else { e.mv = null; snd('thud'); } } } continue; }
      if (e.type === 'plate') continue;
      if (e.type === 'tanuki') { tanukiStep(e, dt); continue; }
      if (QUESTY[e.type]) { G.quests.step(e, dt); if (st.dialog) break; continue; }
      if (e.type === 'pick') {
        if (st.flags.tbell && e.life < 9000 && e.t > 0.35 && !e.dead) { const dx = p.x - e.x, dy = p.y - 4 - e.y, D = Math.hypot(dx, dy); if (D < 62 && D > 1) { const v = Math.min(D, (70 + (62 - D) * 3) * dt); e.x += dx / D * v; e.y += dy / D * v; } }
        e.life -= dt; if (e.life <= 0) e.dead = true;
        if (Math.abs(e.x - p.x) < 10 && Math.abs(e.y - (p.y - 4)) < 12) {
          e.dead = true; if (e.pid) st.flags[e.pid] = true;
          if (e.kind === 'coin') { p.money += 5; fx_(e.x, e.y - 6, 'coinfly', 0.5); snd('coin'); }
          if (e.kind === 'hpick') { p.hp = Math.min(p.maxHp, p.hp + 2); snd('heart'); }
          if (e.kind === 'hsmall') { p.hp = Math.min(p.maxHp, p.hp + 1); snd('heart', 1.12, 0.8); }
          if (e.kind === 'orb') { p.mp = Math.min(100, p.mp + 20); snd('orb'); }
          if (e.kind === 'peach') eatPeach();
          if (e.kind === 'key') { const kk = 'keys_' + st.map; st.flags[kk] = (st.flags[kk] || 0) + 1; toast('You got a small key!'); snd('key'); }
        }
        continue;
      }
      if (e.type === 'shot') {
        e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
        if (e.gust) { updateGust(e); continue; }
        if (e.freeze) {
          const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T);

          const fd = G.maps[st.map].freezeDeep, fdOk = fd === true || (Array.isArray(fd) && fd.includes(Math.floor(tx / RW) + ',' + Math.floor(ty / RH)));
          if (tileAt(tx, ty) === '~' || (tileAt(tx, ty) === 'r' && G.maps[st.map].freezeFlow) || (tileAt(tx, ty) === '&' && fdOk)) { st.grid[ty][tx] = 'i'; fx_(tx * T + 8, ty * T + 8, 'frost'); snd('iceTick', 0.9 + Math.random() * 0.25); }
        }
        if (e.burn) {
          const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T), c = tileAt(tx, ty);
          if (G.quests.burn(e)) { e.dead = true; continue; }
          const q = aimTile(e.x, e.y, e.vx, c => c === 'z' || c === 'I' || c === '(' || c === 'U'); if (q) { e.dead = true; (q[2] === 'U' ? lightBrazier : burnWood)(q[0], q[1]); continue; }
          if (c && tiles[c].cut) { cutAt(e.x, e.y); fx_(e.x, e.y, 'boom'); e.dead = true; continue; }
        }
        if (e.pure) {
          const q = aimTile(e.x, e.y, e.vx, c => c === 'a' || c === '*'); if (q) { e.dead = true; (q[2] === 'a' ? dissolveToxic : purifySource)(q[0], q[1]); continue; }
          purifyAround(Math.floor(e.x / T), Math.floor((e.y + 7) / T));
          for (const o of st.ents) if (o.type === 'puddle' && !o.dead && Math.abs(o.x - e.x) < 16 && Math.abs(o.y - (e.y + 7)) < 10) { o.dead = true; fx_(o.x, o.y - 2, 'purify'); }
        }
        if (e.kind === 'bolt' && e.friendly && G.maps[st.map].cool) { const q = aimTile(e.x, e.y, e.vx, c => c === 'l'); if (q) { e.dead = true; coolLava(q[0], q[1], e.vx, e.vy); continue; } }
        if (e.kind === 'bolt' && e.friendly) { const q = aimTile(e.x, e.y, e.vx, c => c === '4'); if (q) { e.dead = true; hitWheel(q[0], q[1]); continue; } }
        if (e.kind === 'gbolt' && !e.friendly && G.foes.bolt(e)) { e.dead = true; continue; }
        if (e.life <= 0 || flyBlocked(e.x, e.y, e.friendly && e.vx)) { e.dead = true; if ((e.kind === 'crescent' && e.life > 0) || e.burn) fx_(e.x, e.y, 'spark'); if (e.bub) toadPuddle(e.x - e.vx * 0.05, e.y - e.vy * 0.05 + 7); if (e.pure) fx_(e.x, e.y, 'splash'); continue; }
        if (e.kind === 'crescent') { const c = tileAt(Math.floor(e.x / T), Math.floor((e.y + 4) / T)); if (c && tiles[c].cut) { cutAt(e.x, e.y + 4); if (tiles[c].solid) { e.dead = true; continue; } } }
        if (e.friendly) {
          for (const o of st.ents) if (o.pot && !o.dead && Math.abs(o.x - e.x) < 8 && Math.abs(o.y - 7 - e.y) < 9) { breakPot(o); e.dead = true; break; }
          if (e.dead) continue;
          for (const o of st.ents) if (o.enemy && !o.dead && !o.under && reach(o, e.x, e.y, 9) && !(o.type === 'turret' && !o.up) && !(o.corpse && !e.burn)) {
            if (e.pure && o.boss && o.kind === 'toad' && o.state !== 'gape') continue;
            if (e.kind === 'crescent' && o.flash > 0) continue;
            if (o.type === 'mirrorboy' && mbFront(o, e.x - e.vx * 0.1, e.y + 7 - e.vy * 0.1)) { mbReflect(o, e); break; }
            damage(o, e.dmg || 2, e.x - e.vx, e.y - e.vy, e.kind); e.dead = true; break;
          }
        }
        else if (guardShot(e)) continue;
        else if (Math.abs(e.x - p.x) < 6 && Math.abs(e.y - (p.y - 7)) < 8) { e.dead = true; if (e.fake) fx_(e.x, e.y, 'shimmer'); else hurt(Math.max(mobHurt(e.pain || 1), bossHurt(0)), e.x - e.vx, e.y - e.vy); }
        continue;
      }
      if (e.type === 'spike') {
        if (!e.up && e.t >= e.warn) { e.up = true; if (e.icy) snd('spikeIce'); else if (e.water) snd('splash', 1.15, 0.7); else if (e.fire) snd('burn', 1.2, 0.6); else snd('spike'); }
        if (e.up && e.t < e.warn + 0.35 && Math.abs(e.x - p.x) < 9 && p.y > e.y - 7 && p.y < e.y + 8) hurt(bossHurt(2), e.x, e.y + 8);
        if (e.t > e.warn + 0.6) e.dead = true;
        continue;
      }
      if (e.type === 'bomb') { bombDrift(e, dt); if (e.t >= e.fuse) { e.dead = true; explode(e.x, e.y - 5); } continue; }
      if (e.type === 'thunder') { if (!e.hit && e.t >= e.warn) strike(e); if (e.t > e.warn + 1.2) e.dead = true; continue; }
      if (e.type === 'flag') { if (!e.called && e.t >= 0.7) { e.called = true; addThunder(e.x, e.y, 0, 0.45); } if (e.t > 3) e.dead = true; continue; }
      if (e.type === 'puddle') {
        if (e.t > e.life) e.dead = true;
        else if (e.t > 0.3 && !st.flags.poisonpearl && !p.leap && !p.dash && Math.abs(p.x - e.x) < 13 && Math.abs(p.y - e.y) < 7) { p.pudT = (p.pudT || 0) + dt; if (p.pudT >= (e.big ? 0.7 : 0.5)) { p.pudT = 0; poisonHit(p); } }
        continue;
      }
      if (e.type === 'ring') {
        e.t += dt; const back = e.out <= 0;
        if (!back) { e.out -= dt; e.x += e.vx * dt; e.y += e.vy * dt; }
        else { const hx = p.x - e.x, hy = p.y - 9 - e.y, d = Math.hypot(hx, hy) || 1; if (d < 10) { e.dead = true; if (e.grab) { e.grab.x = p.x; e.grab.y = p.y - 2; } snd('tap', 1.6, 0.6); continue; } const sp = Math.min(d / dt, 260); e.x += hx / d * sp * dt; e.y += hy / d * sp * dt; }
        if (e.t > 4) { e.dead = true; continue; }
        if (e.grab) { e.grab.x = e.x; e.grab.y = e.y + 6; }
        if (!back) {
          const q = aimTile(e.x, e.y, e.vx, (c, x, y) => c === '%' || isSw(x, y));
          if (q) { (q[2] === '%' ? jamBlades : hitSwitch)(q[0], q[1]); e.out = 0; }
          else if (flyBlocked(e.x, e.y, e.vx)) { e.out = 0; fx_(e.x, e.y, 'spark'); snd('clang', 1.3, 0.6); }
        }
        for (const o of st.ents) if (o.boss && o.kind === 'demon' && o.orb && !o.dead && !o.dying && o.orb.fly && !o.orb.back && Math.hypot(e.x - o.orb.x, e.y - o.orb.y) < o.orb.r + 9) { demonBat(o); e.out = 0; break; }
        for (const o of st.ents) if (o.enemy && !o.dead && !o.under && !e.hits.includes(o) && !(o.boss && o.orb) && reach(o, e.x, e.y, 7) && !(o.type === 'turret' && !o.up)) { e.hits.push(o); if (o.type === 'mirrorboy' && mbFront(o, e.x - e.vx * 0.1, e.y + 7 - e.vy * 0.1)) mbTink(o); else damage(o, o.boss ? 0 : 1, p.x, p.y, 'ring'); if (!back) e.out = 0; break; }
        for (const o of st.ents) if (o.pot && !o.dead && Math.abs(o.x - e.x) < 8 && Math.abs(o.y - 7 - e.y) < 9) { breakPot(o); if (!back) e.out = 0; }
        if (!e.grab) for (const o of st.ents) if ((o.type === 'pick' || o.type === 'plank' || o.type === 'qpick') && !o.dead && Math.abs(o.x - e.x) < (o.type === 'plank' ? 14 : 9) && Math.abs(o.y - 4 - e.y) < 10) { e.grab = o; e.out = 0; break; }
        continue;
      }
      if (e.type === 'trap') {
        let up = false, warn = false;
        if (e.man) { if (e.fire > 0) { e.fire -= dt; up = e.fire < 0.8; warn = !up && e.fire < 1.3; } else if (e.temp) { e.dead = true; fx_(e.x, e.y - 2, 'puff'); continue; } }
        else { const c = (st.t + e.off) % e.per; up = c > e.per - 0.8; warn = !up && c > e.per - 1.3; }
        if (up && !e.up && Math.abs(p.x - e.x) < 170 && Math.abs(p.y - e.y) < 110) snd('spikes');
        e.up = up; e.warn = warn;
        if (up && !p.leap && Math.abs(p.x - e.x) < 9 && Math.abs(p.y - e.y + 2) < 8) hurt(bossHurt(2), e.x, e.y + 6);
        continue;
      }
      if (e.type === 'wave') {
        const r = e.r0 + e.t * e.v; if (r > e.max) { e.dead = true; continue; }
        if (!e.hit && !p.leap && !p.dash && Math.abs(Math.hypot(p.x - e.x, (p.y - e.y) * 1.6) - r) < 7) { e.hit = true; hurt(bossHurt(2), e.x, e.y); }
        continue;
      }
      if (!e.enemy) continue;
      if (cdK > 1 && !e.boss && e.cd > 0) e.cd -= dt * (cdK - 1);
      if (e.boss) { updateBoss(e, dt); continue; }
      if (e.type === 'bpart') continue;
      if (e.ice > 0) { e.ice -= dt; continue; }
      if (e.jam > 0) { e.jam -= dt; if (Math.random() < dt * 4) fx_(e.x + (Math.random() - 0.5) * 10, e.y - 10, 'spark'); continue; }
      if (e.kt > 0) { e.kt -= dt; move(e, e.kvx * dt, e.kvy * dt); }
      else {
        const dx = p.x - e.x, dy = p.y - e.y, dist = p.cloak > 0 ? 9999 : Math.hypot(dx, dy), ai = e.ai || e.type;
        if (ai === 'ghost') {
          if (dist < 130 && dist > 1) move(e, dx / dist * 24 * dt, dy / dist * 24 * dt);
          else { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 12; e.wy = Math.sin(a) * 12; e.wt = 1.5 + Math.random() * 2; } move(e, e.wx * dt, e.wy * dt); }
          if (e.type === 'lanternghost') { e.cd -= dt; if (e.cd <= 0 && dist < 120) { e.cd = 2.6; const s = 62 / (dist || 1); add.push({ type: 'shot', kind: 'ghostfire', x: e.x, y: e.y - 14, vx: dx * s, vy: (dy + 7) * s, life: 3, t: 0 }); snd('ghostShot'); } }
        } else if (ai === 'archer') {
          e.cd -= dt;
          if (dist < 170) {
            e.face = dx < 0 ? -1 : 1;
            if (Math.abs(dy) > 4) move(e, 0, Math.sign(dy) * 38 * dt);
            else if (e.cd <= 0) { e.cd = 1.9; add.push({ type: 'shot', kind: e.shotKind || 'arrow', x: e.x + e.face * 8, y: e.y - 7, vx: e.face * 130, vy: 0, life: 2.2, t: 0 }); snd('arrow'); }
          }
        } else if (ai === 'kappa') {
          e.cd -= dt;
          if (e.dash > 0) { e.dash -= dt; if (!move(e, e.dvx * dt, e.dvy * dt)) e.dash = 0; }
          else if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.dash = 0.45; snd('lunge'); } }
          else if (e.cd <= 0 && dist < 120 && (Math.abs(dx) < 8 || Math.abs(dy) < 8)) { e.wind = 0.35; e.cd = 1.6; const ax = Math.abs(dx) >= Math.abs(dy); e.dvx = ax ? Math.sign(dx) * 150 : 0; e.dvy = ax ? 0 : Math.sign(dy) * 150; }
          else { e.wt -= dt; if (e.wt <= 0) { const a = dist < 110 ? Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.6 : Math.random() * 6.283; e.wx = Math.cos(a) * 22; e.wy = Math.sin(a) * 22; e.wt = 0.8 + Math.random() * 1.2; } if (!move(e, e.wx * dt, e.wy * dt)) e.wt = 0; }
        } else if (e.type === 'crab') {
          if (e.pause > 0) e.pause -= dt;
          else if (Math.abs(dx) > 4) { e.face = Math.sign(dx); if (!move(e, e.face * 58 * dt, 0)) e.pause = 0.6; if (Math.random() < dt * 0.6) e.pause = 0.5; }
        } else if (e.type === 'mirrorboy') {
          e.st += dt; e.cd -= dt; e.tc -= dt; e.rf = Math.max(0, e.rf - dt);
          const want = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
          if (dist < 170 && e.tc <= 0 && e.dir !== want && e.state !== 'glint') { e.dir = (e.dir ^ 1) === want ? (want < 2 ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0)) : want; e.tc = 0.6; snd('clack', 1.6, 0.3); }
          if (e.state === 'walk') {
            e.wt -= dt;
            if (e.wt <= 0) { e.wt = 0.8 + Math.random(); const d = dist || 1; if (dist < 48) { e.wx = -dx / d * 26; e.wy = -dy / d * 26; } else if (dist < 150) { const s = Math.random() < 0.5 ? -1 : 1; e.wx = -dy / d * 20 * s; e.wy = dx / d * 20 * s; } else { e.wx = (Math.random() - 0.5) * 30; e.wy = (Math.random() - 0.5) * 30; } }
            moveB(e, e.wx * dt, e.wy * dt);
            if (e.cd <= 0 && dist < 150 && e.dir === want && mbFront(e, p.x, p.y)) { e.state = 'glint'; e.st = 0; snd('mirror', 1.2, 0.6); }
          } else if (e.state === 'glint' && e.st >= 0.6) {
            const D = DIRS[e.dir]; add.push({ type: 'shot', kind: 'ray', x: e.x + D[0] * 10, y: e.y - 9 + D[1] * 6, vx: D[0] * 170, vy: D[1] * 170, life: 1.6, t: 0 });
            e.state = 'walk'; e.st = 0; e.cd = 2.6; snd('ray');
          }
        } else if (e.type === 'tiangou') {
          e.st += dt; e.cd -= dt; if (e.orb) e.orb.t += dt;
          const sp = (s, tx, ty) => { const ex = tx - e.x, ey = ty - e.y, d = Math.hypot(ex, ey); if (d > 1) { const k = Math.min(d, s * dt) / d; moveB(e, ex * k, ey * k); if (Math.abs(ex) > 2) e.face = ex < 0 ? -1 : 1; } return d; };
          if (e.state === 'idle') { if (dist < 120) { e.state = 'howl'; e.st = 0; e.face = dx < 0 ? -1 : 1; snd('howl', 1.3, 0.6); } }
          else if (e.state === 'howl') { e.face = dx < 0 ? -1 : 1; if (e.st >= 0.9) { e.shade = true; e.orb = null; e.state = 'prowl'; e.st = 0; e.cd = 1.4 + Math.random(); e.a = Math.atan2(-dy, -dx); fx_(e.x, e.y - 14, 'smoke', 0.5); if (!st.flags.tghint) { st.flags.tghint = true; toast('A Tiangou ate the light! Beware the dark!', 2.4); } } }
          else if (e.state === 'prowl') {
            e.a += e.spin * 0.9 * dt; if (Math.random() < dt * 0.3) e.spin = -e.spin;
            sp(90, p.x + Math.cos(e.a) * 74, p.y + Math.sin(e.a) * 50);
            if (e.cd <= 0 && dist < 130) { e.state = 'crouch'; e.st = 0; snd('growl', 1.3, 0.6); }
          } else if (e.state === 'crouch') { e.face = dx < 0 ? -1 : 1; if (e.st >= 0.55) { e.state = 'lunge'; e.st = 0; e.lx = dx / (dist || 1); e.ly = dy / (dist || 1); e.hit = false; snd('lunge'); } }
          else if (e.state === 'lunge') {
            moveB(e, e.lx * 210 * dt, e.ly * 210 * dt);
            if (!e.hit && !p.dash && Math.hypot(p.x - e.x, p.y - e.y) < 12) { e.hit = true; hurt(mobHurt(1), e.x, e.y); }
            if (e.st >= 0.34) { e.state = 'retreat'; e.st = 0; }
          } else if (e.state === 'retreat') { if (dist > 1) moveB(e, -dx / dist * 120 * dt, -dy / dist * 120 * dt); if (dist > 72 || e.st > 0.8) { e.state = 'prowl'; e.st = 0; e.cd = 1.8 + Math.random() * 1.2; e.a = Math.atan2(-dy, -dx); } }
          else if (e.state === 'spit') { if (e.st >= 0.8) { e.state = 'flee'; e.st = 0; e.dazed = false; } }
          else if (e.state === 'flee') { if (dist > 1 && dist < 140) moveB(e, -dx / dist * 62 * dt, -dy / dist * 62 * dt); e.face = dx < 0 ? -1 : 1; if (e.st >= 5) { e.state = 'regulp'; e.st = 0; if (!st.flags.tghint4) { st.flags.tghint4 = true; toast('The Tiangou wants to eat the light again!', 2.2); } } }
          else if (e.state === 'regulp') { if (sp(100, e.orb.x, e.orb.y) < 6) { e.state = 'howl'; e.st = 0.3; fx_(e.orb.x, e.orb.y - 16, 'smoke', 0.5); } }
        } else if (e.type === 'marionette') {
          e.st += dt; e.cd -= dt; e.mv = Math.max(0, e.mv - dt);
          let pdx = e.lpx == null ? 0 : p.x - e.lpx, pdy = e.lpy == null ? 0 : p.y - e.lpy; e.lpx = p.x; e.lpy = p.y;
          if (Math.hypot(pdx, pdy) > 20) pdx = pdy = 0;
          if (Math.hypot(pdx, pdy) > 0.05) e.still = 0; else e.still += dt;
          if (e.state === 'slump') { if (e.st >= 4.5) { e.state = 'rise'; e.st = 0; snd('string', 0.8); } }
          else if (e.state === 'rise') { if (e.st >= 0.7) { e.state = 'mirror'; e.st = 0; e.dazed = false; e.still = 0; } }
          else if (e.state === 'yank') { const k = Math.min(1, e.st / 0.2); e.x = e.x0 + (e.tx - e.x0) * k; e.y = e.y0 + (e.ty - e.y0) * k; if (k >= 1) { e.state = 'mirror'; e.st = 0; } }
          else if (e.state === 'idle') { if (dist < 100) { e.state = 'mirror'; e.st = 0; } }
          else if (e.state === 'mirror') {
            if (dist > 150) e.state = 'idle';
            else if (pdx || pdy) {
              const ux = -dx / (dist || 1), uy = -dy / (dist || 1), al = pdx * ux + pdy * uy, qx = pdx - al * ux, qy = pdy - al * uy;
              if (moveB(e, (al * ux - qx) * 0.8, (al * uy - qy) * 0.8)) e.mv = 0.15;
              if (!st.flags.mrhint0 && dist < 80) { st.flags.mrhint0 = true; toast('The Marionette mirrors you, moving in reverse!', 2.4); }
            } else if (e.still > 0.9 && dist < 110 && e.cd <= 0) { e.state = 'stalk'; e.st = 0; }
          } else if (e.state === 'stalk') {
            if (e.still === 0) { e.state = 'mirror'; e.st = 0; }
            else { const sp = 40 * (0.3 + Math.abs(Math.sin(e.st * 7))); moveB(e, dx / (dist || 1) * sp * dt, dy / (dist || 1) * sp * dt); e.mv = 0.15; if (dist < 22) { e.state = 'wind'; e.st = 0; snd('clack', 1, 0.6); } }
          } else if (e.state === 'wind') { if (e.st >= 0.35) { e.state = 'kick'; e.st = 0; e.kx = dx / (dist || 1); e.ky = dy / (dist || 1); e.hit = false; snd('lunge', 1.2); } }
          else if (e.state === 'kick') {
            moveB(e, e.kx * 110 * dt, e.ky * 110 * dt);
            if (!e.hit && !p.dash && Math.hypot(p.x - e.x, p.y - e.y) < 13) { e.hit = true; hurt(mobHurt(1), e.x, e.y); }
            if (e.st >= 0.22) { e.state = 'mirror'; e.st = 0; e.cd = 1.2; }
          }
        } else if (e.type === 'leech') {
          e.st += dt; e.cd -= dt; const bog = (x, y) => 'p&'.includes(tileAt(Math.floor(x / T), Math.floor((y - 3) / T)) || '.');
          if (e.state === 'lurk') {
            if (!bog(e.x, e.y)) leechOff(e, null);
            else {
              if (dist < 120 && dist > 18) { const nx = e.x + dx / dist * 18 * dt, ny = e.y + dy / dist * 18 * dt; if (bog(nx, e.y)) e.x = nx; if (bog(e.x, ny)) e.y = ny; }
              if (e.cd <= 0 && dist < 66) { e.state = 'coil'; e.st = 0; e.face = dx < 0 ? -1 : 1; snd('squish', 1.3, 0.5); if (!st.flags.lchint) { st.flags.lchint = true; toast('Something\'s squirming in the bog... Careful!', 2.6); } }
            }
          } else if (e.state === 'coil') { if (e.st >= 0.5) { e.state = 'spring'; e.st = 0; e.x0 = e.x; e.y0 = e.y; const d = dist || 1, k = Math.min(1, 80 / d); [e.tx, e.ty] = hopTo(e, e.x + dx * k, e.y + dy * k, bog); e.face = dx < 0 ? -1 : 1; fx_(e.x, e.y - 4, 'mudsplat'); snd('squish', 1.6); } }
          else if (e.state === 'spring') {
            const k = Math.min(1, e.st / 0.42); e.x = e.x0 + (e.tx - e.x0) * k; e.y = e.y0 + (e.ty - e.y0) * k; e.air = Math.sin(k * Math.PI) * 18;
            if (!p.leap && !p.dash && Math.hypot(p.x - e.x, p.y - e.y) < 11 && k > 0.4) { e.state = 'latched'; e.st = 0; e.lt = 0; e.air = 0; e.under = true; snd('squish', 0.7); if (!st.flags.lchint2) { st.flags.lchint2 = true; toast('It\'s draining magic! Spin Slash or Purity Vase!', 3); } }
            else if (k >= 1) { e.air = 0; if (bog(e.x, e.y)) { e.state = 'lurk'; e.st = 0; e.cd = 1.4; fx_(e.x, e.y - 4, 'mudsplat'); } else { e.state = 'crawl'; e.st = 0; e.under = false; fx_(e.x, e.y - 2, 'puff'); } }
          } else if (e.state === 'latched') {
            e.x = p.x + (p.dir === 2 ? 5 : p.dir === 3 ? -5 : 4); e.y = p.y + (p.dir === 1 ? 2 : -1); e.lt += dt; st.leechT = st.t;
            if (p.mp > 0) { p.mp = Math.max(0, p.mp - 9 * dt); if (Math.random() < dt * 5) fx_(p.x + (Math.random() - 0.5) * 10, p.y - 10, 'spore'); }
            if (e.lt >= 7) leechOff(e, p);
          } else if (e.state === 'curl') { if (e.st >= 1.6) { e.state = 'crawl'; e.st = 0; e.dazed = false; } }
          else if (e.state === 'crawl') {
            if (bog(e.x, e.y) && e.st > 0.3) { e.state = 'lurk'; e.st = 0; e.under = true; e.cd = 1.8; e.path = null; fx_(e.x, e.y - 4, 'mudsplat'); }
            else {
              if (!e.path || !e.path.length || e.pathT < st.t) { e.path = crawlPath(e, bog); e.pathT = st.t + 1.5; }
              const w = e.path[0]; if (w) { const hx = w[0] - e.x, hy = w[1] - e.y, hd = Math.hypot(hx, hy), sp = (18 + Math.sin(e.t * 9) * 8) * dt; if (Math.abs(hx) > 1) e.face = hx < 0 ? -1 : 1; if (hd <= sp) { e.x = w[0]; e.y = w[1]; e.path.shift(); } else { e.x += hx / hd * sp; e.y += hy / hd * sp; } }
            }
          }
        } else if (e.type === 'stormlet') {
          e.st += dt;
          if (e.state === 'drift') {
            e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 12; e.wy = Math.sin(a) * 12; e.wt = 1.5 + Math.random() * 2; } move(e, e.wx * dt, e.wy * dt);
            if (dist < 130) { e.state = 'follow'; e.st = 0; if (!st.flags.slhint) { st.flags.slhint = true; toast('Lose that cloud before it turns black!', 2.8); } }
          } else if (e.state === 'follow') {
            if (dist > 3 && dist < 9000) { const v = Math.min(46, dist * 4); move(e, dx / dist * v * dt, dy / dist * v * dt); }
            if (dist < 14) e.charge += dt; else e.charge = Math.max(0, e.charge - dt * 0.7);
            if (e.charge > 1.2 && Math.random() < dt * 2) snd('rumble', 1.3, 0.3);
            if (dist > 220) { e.state = 'drift'; e.st = 0; e.charge = 0; }
            else if (e.charge >= 2.2) { addThunder(e.x, e.y, 0, 0.8); e.state = 'spent'; e.st = 0; e.charge = 0; snd('zap', 0.9); }
          } else if (e.state === 'spent') { if (dist > 1 && dist < 9000) move(e, -dx / dist * 10 * dt, -dy / dist * 10 * dt); if (e.st >= 2.4) { e.state = 'follow'; e.st = 0; } }
        } else if (e.type === 'carp') {
          e.st += dt; e.cd -= dt; const at = (x, y) => tileAt(Math.floor(x / T), Math.floor((y - 3) / T));
          if (e.state === 'swim') {
            if (at(e.x, e.y) === 'i') carpStuck(e);
            else {
              const swim = (vx, vy) => { let m = false; const nx = e.x + vx * dt, ny = e.y + vy * dt, b = e.bounds; if (b && (nx < b[0] || nx > b[2] || ny < b[1] || ny > b[3])) return false; if (vx && at(nx + Math.sign(vx) * 5, e.y) === '~') { e.x = nx; m = true; } if (vy && at(e.x, ny + Math.sign(vy) * 3) === '~') { e.y = ny; m = true; } return m; };
              if (dist < 150 && dist > 1) { if (Math.abs(dx) > 2) e.face = dx < 0 ? -1 : 1; const v = dist > 72 ? 34 : dist < 52 ? -24 : 0; if (v) swim(dx / dist * v, dy / dist * v); }
              else { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 16; e.wy = Math.sin(a) * 16; e.wt = 1.2 + Math.random() * 2; if (Math.abs(e.wx) > 2) e.face = Math.sign(e.wx); } if (!swim(e.wx, e.wy)) e.wt = 0; }
              if (e.cd <= 0 && e.st > 0.6 && dist < 104) {
                const k = Math.min(1, 92 / (dist || 1)); [e.tx, e.ty] = hopTo(e, e.x + dx * k, e.y + dy * k, (x, y) => at(x, y) === '~'); e.face = dx < 0 ? -1 : 1; e.hx = e.x; e.hy = e.y;
                e.state = 'aim'; e.st = 0; snd('bubble', 1.1, 0.7);
                if (!st.flags.carphint) { st.flags.carphint = true; toast('Something\'s down there... Watch the shadow!', 2.8); }
              }
            }
          } else if (e.state === 'aim') { if (at(e.x, e.y) === 'i') carpStuck(e); else if (e.st >= 0.6) { e.state = 'leap'; e.st = 0; e.x0 = e.x; e.y0 = e.y; e.back = false; fx_(e.x, e.y - 4, 'splash'); snd('splash', 1.25, 0.6); } }
          else if (e.state === 'leap') {
            const k = Math.min(1, e.st / (e.back ? 0.55 : 0.7)); e.x = e.x0 + (e.tx - e.x0) * k; e.y = e.y0 + (e.ty - e.y0) * k; e.air = Math.sin(k * Math.PI) * (e.back ? 24 : 36);
            if (k >= 1) carpLand(e, at(e.x, e.y));
          } else if (e.state === 'flop') { if (e.st >= 2.2) { e.state = 'leap'; e.st = 0; e.x0 = e.x; e.y0 = e.y; e.tx = e.hx; e.ty = e.hy; e.back = true; e.under = true; e.face = e.hx < e.x ? -1 : 1; snd('splash', 1.35, 0.5); } }
        } else if (e.type === 'jelly') {
          const ny = e.y + e.vy * dt, nx = e.x + e.vx * dt;
          if (!canStand(e, nx, e.y)) e.vx = -e.vx; else e.x = nx;
          if (!canStand(e, e.x, ny)) e.vy = -e.vy; else e.y = ny;
        } else if (ai === 'hopper') {
          if (e.jump > 0) {
            e.jump -= dt;
            if (e.jump <= 0 && dist < 150) {
              e.pat ^= 1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (e.pat ? Math.PI / 4 : 0); add.push({ type: 'shot', kind: e.shotKind || 'seed', x: e.x, y: e.y - 7, vx: Math.cos(a) * 72, vy: Math.sin(a) * 72, life: 1.7, t: 0 }); }
              snd('pop');
            }
          } else { e.cd -= dt; if (e.cd <= 0) { e.cd = e.rate || 1.5; e.jump = 0.4; } }
        } else if (ai === 'mole') {
          e.st += dt;
          if (e.state === 'hide' && e.st > 1.2 && dist < 100) { e.state = 'peek'; e.st = 0; }
          else if (e.state === 'peek' && e.st > 0.45) { e.state = 'out'; e.st = 0; e.under = false; const d = dist || 1; e.cvx = dx / d * 100; e.cvy = dy / d * 100; snd('crumble', 1.5, 0.4); }
          else if (e.state === 'out') { if (!move(e, e.cvx * dt, e.cvy * dt) || e.st > 0.8) { e.state = 'back'; e.st = 0; } }
          else if (e.state === 'back') {
            const hx = e.hx - e.x, hy = e.hy - e.y, hd = Math.hypot(hx, hy);
            if (hd < 4 || e.st > 2.5) { e.x = e.hx; e.y = e.hy; e.state = 'hide'; e.st = 0; e.under = true; }
            else if (!move(e, hx / hd * 70 * dt, hy / hd * 70 * dt)) { e.x += hx / hd * 70 * dt; e.y += hy / hd * 70 * dt; }
          }
        } else if (e.type === 'zombie') {
          e.st += dt;
          if (e.state === 'down') { if (e.st >= e.downT) { e.state = 'rise'; e.st = 0; e.corpse = false; e.under = true; e.hp = 2; e.revived = true; snd('moan'); } }
          else if (e.state === 'rise') { if (e.st >= 0.7) { e.state = 'walk'; e.st = 0; e.under = false; } }
          else if (e.dash > 0) { e.dash -= dt; if (!move(e, e.dvx * dt, e.dvy * dt)) e.dash = 0; }
          else if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.dash = 0.3; snd('lunge', 0.8); } }
          else { e.cd -= dt; if (e.cd <= 0 && dist < 44) { e.wind = 0.4; e.cd = 2; const d = dist || 1; e.dvx = dx / d * 120; e.dvy = dy / d * 120; } else if (dist < 160 && dist > 1) { const sp = 20 + Math.sin(e.t * 5) * 8; move(e, dx / dist * sp * dt, dy / dist * sp * dt); } }
        } else if (e.type === 'hopz') {
          if (e.air > 0) { e.air -= dt; move(e, e.hvx * dt, e.hvy * dt); if (e.air <= 0) snd('thud', 0.9, 0.5); }
          else { e.hop -= dt; if (e.hop <= 0 && dist < 170) { e.hop = 0.55; e.air = 0.4; const d = dist || 1; e.hvx = dx / d * 70; e.hvy = dy / d * 70; } }
        } else if (ai === 'bee') {
          e.cd -= dt;
          if (e.dive > 0) { e.dive -= dt; e.x += e.dvx * dt; e.y += e.dvy * dt; if (e.dive <= 0) { e.hx = e.x - Math.cos(e.ang) * 26; e.hy = e.y - Math.sin(e.ang) * 12; } }
          else if (e.cd <= 0 && dist < 90) { e.cd = 2.6; e.dive = 0.5; const d = dist || 1; e.dvx = dx / d * 130; e.dvy = dy / d * 130; snd('buzz'); }
          else { e.ang += 2.4 * dt; e.x = e.hx + Math.cos(e.ang) * 26; e.y = e.hy + Math.sin(e.ang) * 12; }
          e.x = Math.max(12, Math.min(st.mw * T - 12, e.x)); e.y = Math.max(24, Math.min(st.mh * T - 6, e.y));
          if (e.bounds) { const b = e.bounds; e.x = Math.max(b[0], Math.min(b[2], e.x)); e.y = Math.max(b[1], Math.min(b[3], e.y)); }
        } else if (e.type === 'twister') {
          e.wt -= dt;
          if (e.wt <= 0) { const a = Math.random() < 0.4 && dist < 140 ? Math.atan2(dy, dx) : Math.random() * 6.283; e.wx = Math.cos(a) * 66; e.wy = Math.sin(a) * 66; e.wt = 0.3 + Math.random() * 0.6; }
          if (!move(e, e.wx * dt, e.wy * dt)) e.wt = 0;
        } else if (e.type === 'sandworm') {
          e.st += dt; e.cd -= dt;
          if (e.state === 'roam') {
            if (dist < 140 && dist > 1) move(e, dx / dist * 36 * dt, dy / dist * 36 * dt);
            else { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 16; e.wy = Math.sin(a) * 16; e.wt = 1.5 + Math.random() * 2; } if (!move(e, e.wx * dt, e.wy * dt)) e.wt = 0; }
            if (dist < 18 && e.cd <= 0) { e.state = 'warn'; e.st = 0; snd('rumble', 1.4, 0.4); }
          } else if (e.state === 'warn') { if (e.st >= 0.45) { e.state = 'up'; e.st = 0; e.under = false; fx_(e.x, e.y - 4, 'sand'); snd('crumble', 1.3, 0.5); } }
          else if (e.state === 'up') { if (e.st >= 1.3) { e.state = 'down'; e.st = 0; } }
          else if (e.state === 'down') { if (e.st >= 0.3) { e.state = 'roam'; e.st = 0; e.under = true; e.cd = 1.4; } }
          else if (e.state === 'stun') { if (e.st >= 2.5) { e.state = 'down'; e.st = 0; e.dazed = false; } }
        } else if (e.type === 'scorpion') {
          e.st += dt; e.cd -= dt;
          if (e.state === 'flip') { if (e.st >= 2.5) { e.state = 'walk'; e.st = 0; e.dazed = false; fx_(e.x, e.y - 4, 'puff'); } }
          else if (e.state === 'raise') { if (e.st >= 0.45) { e.state = 'stab'; e.st = 0; snd('swipe', 1.4, 0.6); } }
          else if (e.state === 'stab') { if (!move(e, e.face * 150 * dt, 0) || e.st >= 0.22) { e.state = 'rest'; e.st = 0; } }
          else if (e.state === 'rest') { if (e.st >= 0.7) { e.state = 'walk'; e.st = 0; } }
          else {
            e.turn -= dt;
            if (dist < 140) {
              if (e.turn <= 0) { e.turn = 0.9; e.face = dx < 0 ? -1 : 1; }
              if (Math.abs(dy) > 3) move(e, 0, Math.sign(dy) * 18 * dt);
              if (Math.abs(dx) > 30 && dx * e.face > 0) move(e, e.face * 24 * dt, 0);
              if (e.cd <= 0 && Math.abs(dy) < 10 && dx * e.face > 0 && Math.abs(dx) < 64) { e.state = 'raise'; e.st = 0; e.cd = 1.6; }
            } else { if (e.turn <= 0) { e.turn = 1.5 + Math.random(); e.face = Math.random() < 0.5 ? -1 : 1; } if (!move(e, e.face * 16 * dt, 0)) e.face = -e.face; }
          }
        } else if (e.type === 'guard') {
          e.st += dt; e.cd -= dt;
          if (e.state === 'statue') { if (dist < 50) { e.state = 'walk'; e.st = 0; e.cd = 0.8; fx_(e.x, e.y - 18, 'rubble'); snd('crumble', 1, 0.7); } }
          else if (e.state === 'wind') { if (e.st >= 0.4) { e.state = 'lunge'; e.st = 0; snd('lunge', 0.8, 1.2); } }
          else if (e.state === 'lunge') { if (!move(e, e.dvx * dt, e.dvy * dt) || e.st >= 0.3) { e.state = 'walk'; e.st = 0; e.cd = 1.4; } }
          else if (e.cd <= 0 && dist < 40) { e.state = 'wind'; e.st = 0; const d = dist || 1; e.dvx = dx / d * 120; e.dvy = dy / d * 120; }
          else if (dist < 170 && dist > 1) move(e, dx / dist * 20 * dt, dy / dist * 20 * dt);
        } else if (e.type === 'ballspark') {
          if (e.pause > 0) {
            e.pause -= dt;
            if (e.pause <= 0) { e.pat ^= 1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (e.pat ? Math.PI / 4 : 0); add.push({ type: 'shot', kind: 'sparkShot', x: e.x, y: e.y - 10, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, life: 1.6, t: 0 }); } snd('zap', 1.4, 0.6); }
          } else {
            const ny = e.y + e.vy * dt, nx = e.x + e.vx * dt;
            if (!canStand(e, nx, e.y)) e.vx = -e.vx; else e.x = nx;
            if (!canStand(e, e.x, ny)) e.vy = -e.vy; else e.y = ny;
            e.cd -= dt; if (e.cd <= 0 && dist < 150) { e.cd = 2.4 + Math.random(); e.pause = 0.5; }
          }
        } else if (e.type === 'frog') {
          e.st += dt; e.cd -= dt;
          if (e.state === 'jump') { move(e, e.hvx * dt, e.hvy * dt); e.air = Math.sin(Math.min(1, e.st / 0.4) * Math.PI) * 8; if (e.st >= 0.4) { e.state = 'sit'; e.st = 0; e.air = 0; } }
          else if (e.state === 'swell') { if (e.st >= 0.45) { e.state = 'sit'; e.st = 0; const d = dist || 1, s = 90 / d; add.push({ type: 'shot', kind: 'poisonShot', x: e.x, y: e.y - 8, vx: dx * s, vy: (dy + 1) * s, life: 2, t: 0 }); snd('spit'); } }
          else if (e.cd <= 0 && dist < 110) { e.state = 'swell'; e.st = 0; e.cd = 2.2 + Math.random(); snd('croak', 1.6, 0.5); }
          else if (e.st >= e.hop && dist < 170) { e.state = 'jump'; e.st = 0; e.hop = 0.7 + Math.random() * 0.6; const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9; e.hvx = Math.cos(a) * 70; e.hvy = Math.sin(a) * 70; snd('hop'); }
        } else if (e.type === 'mud') {
          e.st += dt;
          if (e.state === 'hide') { if (dist < 56) { e.state = 'rise'; e.st = 0; snd('bubble', 0.8); } }
          else if (e.state === 'rise') { if (e.st >= 0.6) { e.state = 'walk'; e.st = 0; e.under = false; } }
          else if (dist < 180 && dist > 1) move(e, dx / dist * 24 * dt, dy / dist * 24 * dt);
        } else if (G.foes.run(e, dt, dist, dx, dy, add)) { if (e.dead) continue;
        } else if (e.type === 'mudlet') {
          if (dist < 180 && dist > 1) { const sp = 40 + Math.sin(e.t * 9) * 10; move(e, dx / dist * sp * dt, dy / dist * sp * dt); }
        } else if (e.type === 'shroom') {
          if (e.swell > 0) { e.swell -= dt; if (e.swell <= 0) sporeBurst(e); }
          else { e.cd -= dt; if (e.cd <= 0 && dist < 90) { e.swell = 0.8; e.cd = 2.6 + Math.random(); snd('inhale', 1.5, 0.4); } }
        } else if (e.type === 'mirage') {
          updateMirage(e, dt, dist, dx, dy, add); if (e.dead) continue;
        } else if (e.type === 'tsoldier') {
          e.st += dt; e.cd -= dt;
          if (e.state === 'wind') { if (e.st >= 0.4) { e.state = 'thrust'; e.st = 0; snd('swipe', 1.5, 0.7); } }
          else if (e.state === 'thrust') {
            if (e.st < 0.12) moveB(e, e.face * 70 * dt, 0);
            const tip = e.x + e.face * (12 + Math.min(1, e.st / 0.08) * 18); if (e.st < 0.22 && Math.abs(p.x - tip) < 9 && Math.abs(p.y - e.y) < 9) hurt(mobHurt(2), e.x, e.y);
            if (e.st >= 0.3) { e.state = 'rest'; e.st = 0; }
          }
          else if (e.state === 'rest') { if (e.st >= 0.6) { e.state = 'walk'; e.st = 0; } }
          else {
            e.turn -= dt;
            if (dist < 150) {
              if (e.turn <= 0) { e.turn = 0.8; e.face = dx < 0 ? -1 : 1; }
              moveB(e, Math.abs(dx) > 26 ? Math.sign(dx) * 22 * dt : 0, Math.abs(dy) > 3 ? Math.sign(dy) * 20 * dt : 0);
              if (e.cd <= 0 && Math.abs(dy) < 10 && dx * e.face > 0 && Math.abs(dx) < 46) { e.state = 'wind'; e.st = 0; e.cd = 1.8; }
            } else { e.wt -= dt; if (e.wt <= 0) { e.wt = 1.5 + Math.random() * 1.5; e.face = Math.random() < 0.5 ? -1 : 1; e.wy = (Math.random() - 0.5) * 20; } if (!moveB(e, e.face * 14 * dt, e.wy * dt)) e.face = -e.face; }
          }
        } else if (e.type === 'mistghost') {
          e.st += dt;
          if (e.eater && eaterStep(e, dt, dist)) continue;
          if (e.state === 'hide') {
            e.vis = Math.max(0.1, e.vis - dt * 1.5);
            if (dist < 150 && dist > 1) move(e, dx / dist * 20 * dt, dy / dist * 20 * dt);
            else { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 10; e.wy = Math.sin(a) * 10; e.wt = 1.5 + Math.random() * 2; } move(e, e.wx * dt, e.wy * dt); }
            if (e.st >= 1.5 && dist < 54) { e.state = 'show'; e.st = 0; e.mist = false; snd('ghost'); if (!st.flags.mghint) { st.flags.mghint = true; toast('A Mist Ghost! Hit it as it rests after a lunge!', 2.8); } }
          } else if (e.state === 'show') { e.vis = Math.min(1, e.vis + dt * 3); if (e.st >= 0.45) { e.state = 'lunge'; e.st = 0; const d = dist || 1; e.dvx = dx / d * 105; e.dvy = dy / d * 105; snd('lunge', 1.1); } }
          else if (e.state === 'lunge') { e.vis = 1; if (!move(e, e.dvx * dt, e.dvy * dt) || e.st >= 0.4) { e.state = 'tired'; e.st = 0; } }
          else if (e.state === 'tired') { e.vis = 1; if (e.st >= 1.6) { e.state = 'hide'; e.st = 0; e.mist = true; fx_(e.x, e.y - 10, 'puff'); } }
        } else if (e.type === 'cloudbeast') {
          e.st += dt;
          if (e.state === 'float') {
            if (dist < 140 && dist > 1) move(e, dx / dist * 22 * dt, dy / dist * 22 * dt);
            else { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a) * 12; e.wy = Math.sin(a) * 12; e.wt = 1.5 + Math.random() * 2; } move(e, e.wx * dt, e.wy * dt); }
            if (e.st >= 2.4 && dist < 130) { e.state = 'mist'; e.st = 0; e.mist = true; fx_(e.x, e.y - 10, 'puff'); snd('puff'); if (!st.flags.cbhint) { st.flags.cbhint = true; toast('The Cloud Beast is mist... Would wind help?', 2.8); } }
          } else if (e.state === 'mist') { const d = dist || 1; if (d > 16) move(e, dx / d * 50 * dt, dy / d * 50 * dt); if (e.st >= 1.6 || (d < 18 && e.st >= 0.9)) { e.state = 'form'; e.st = 0; e.mist = false; snd('puff', 1.3); } }
          else if (e.state === 'form') { if (e.st >= 0.4) { e.state = 'bite'; e.st = 0; const d = dist || 1; e.dvx = dx / d * 120; e.dvy = dy / d * 120; snd('lunge', 1.1); } }
          else if (e.state === 'bite') { move(e, e.dvx * dt, e.dvy * dt); if (e.st >= 0.25) { e.state = 'float'; e.st = 0; } }
        } else if (e.type === 'dclone') {
          const own = e.owner; if (!own || own.dead || own.dying || own.state !== 'circle') { mirageVanish(e); continue; }
          demonOrbit(e, own, dt); e.cd -= dt; if (e.cd <= 0) { e.cd = 2.2; demonShot(e, true, 'ghostfire', demonAim(e), 85); }
        } else if (e.type === 'qfake') {
          const d = Math.hypot(dx, dy) || 1; if (!move(e, dx / d * 50 * dt, dy / d * 50 * dt)) { e.x += dx / d * 50 * dt; e.y += dy / d * 50 * dt; }
          if (d < 10 || e.t > 6) { e.dead = true; fx_(e.x, e.y - 4, 'sand'); }
        } else if (e.type === 'shoot') {
          if (e.hopT > 0) { e.hopT -= dt; move(e, e.hvx * dt, e.hvy * dt); }
          else { e.hop -= dt; if (e.hop <= 0) { e.hop = 0.6 + Math.random() * 0.5; e.hopT = 0.3; const d = dist || 1; e.hvx = dx / d * 80; e.hvy = dy / d * 80; snd('hop', 1.1, 0.7); } }
        } else if (e.type === 'turret') {
          e.st += dt; const cyc = e.st % 4.6; e.up = cyc < 3;
          if (!e.up) e.shots = 0;
          else if (dist < 150 && e.shots < 3 && cyc > 0.9 + e.shots * 0.45) { e.shots++; const s = 85 / (dist || 1); add.push({ type: 'shot', kind: 'fire', x: e.x, y: e.y - 8, vx: dx * s, vy: (dy - 7 + 8) * s, life: 3, t: 0 }); snd('shotFire', 1.2, 0.6); }
        }
      }
      if ((e.type === 'turret' && !e.up) || (e.type === 'guard' && e.state === 'statue') || e.type === 'carp' || e.type === 'stormlet' || e.type === 'leech' || (e.type === 'tiangou' && e.shade) || e.under || e.corpse || e.dazed || e.fake || e.mist || G.foes.tame(e) || p.cloak > 0 || p.dash) continue;
      if (!e.dead && guardBody(e)) continue;
      if (e.flash > 0 && e.kt > 0) continue;
      if (!e.dead && Math.abs(e.x - p.x) < 10 && Math.abs(e.y - p.y) < 10) hurt(mobHurt(1), e.x, e.y);
    }
    st.ents = st.ents.filter(e => !e.dead).concat(add);
  }





  const SLING = [
    { name: 'Novice', key: '\u521d\u7d1a', cost: 10, shots: 4, spd: 0.6, win: 9, pay: 5, bonus: 5 },
    { name: 'Veteran', key: '\u4e2d\u7d1a', cost: 20, shots: 3, spd: 1, win: 7, pay: 10, bonus: 10 },
    { name: 'Sharpshooter', key: '\u9ad8\u7d1a', cost: 30, shots: 3, spd: 1.5, win: 5.5, pay: 20, bonus: 20, wobble: 0.35 }
  ];
  function startMini(lv) {
    const p = st.p, L = SLING[lv === undefined ? 1 : lv]; p.x = 10 * T + 8; p.y = 8 * T + 14; p.dir = 1; p.atk = 0;
    st.mini = { L, shots: L.shots, hits: 0, stones: [], end: 0, t: 0, targets: [{ x: 60, v: 70, hit: 0 }, { x: 160, v: -95, hit: 0 }, { x: 250, v: 120, hit: 0 }].map((t, i) => Object.assign(t, { v: t.v * L.spd, ph: i * 2.1 })) };
  }
  function updateMini(dt) {
    const m = st.mini, p = st.p, L = m.L; m.t += dt;

    for (const t of m.targets) { t.x += t.v * dt * (L.wobble ? 1 + L.wobble * Math.sin(m.t + t.ph) : 1); if (t.x < 40) { t.x = 40; t.v = Math.abs(t.v); } if (t.x > 280) { t.x = 280; t.v = -Math.abs(t.v); } if (t.hit > 0) t.hit -= dt; }
    if (pressed.act && m.shots > 0 && !m.stones.length) { m.shots--; m.stones.push({ x: p.x, y: p.y - 14 }); snd('arrow'); }
    for (const s of m.stones) {
      s.y -= 190 * dt;
      for (const t of m.targets) if (!t.lit && Math.abs(t.x - s.x) < L.win && Math.abs(s.y - 40) < 7) { s.dead = true; t.hit = 0.5; t.lit = true; m.hits++; p.money += L.pay; snd('coin'); }
      if (s.y < 30) s.dead = true;
    }
    m.stones = m.stones.filter(s => !s.dead);
    if (m.shots === 0 && !m.stones.length) { m.end += dt; if (m.end > 0.7) { const h = m.hits, bit = h === 3 && L !== SLING[0] && !st.flags.slingBit; st.mini = null; if (h === 3) p.money += L.bonus; if (bit) st.flags.slingBit = true;
      const best = st.flags.slingBest || (st.flags.slingBest = {}); if (h === 3) best[L.key] = true;
      say([h ? (h === 3 ? `All three on ${L.name}! That's ${h * L.pay} silver, plus a bonus of ${L.bonus}! Nice shooting, friend.` + (bit ? ' Your first perfect! Take this Peach Shard, too!' : '') : `Lanterns hit: ${h}. That's ${h * L.pay} silver for you!`) : 'Not one hit, alas. Come try again sometime!'], bit ? getPeachBit : undefined, { who: 'owner' }); } }
  }


  function readSlot(i) { try { return JSON.parse(localStorage.getItem(SAVE_KEY + i)); } catch (e) { return null; } }
  function writeSlot(i) {
    const p = st.p;
    try { localStorage.setItem(SAVE_KEY + i, JSON.stringify({ hero: p.hero, map: st.map, x: p.x, y: p.y, dir: p.dir, hp: p.hp, maxHp: p.maxHp, mp: p.mp, money: p.money, gourds: p.gourds, item: p.item, items: p.items, basket: p.basket, flags: st.flags, ver: VERSION, at: Date.now() })); return true; } catch (e) { return false; }
  }


  function autoSave() {
    if (!CFG.autosave || st.mode !== 'play' || !st.p || dun() || st.dream) return;
    let i = st.slotI;
    if (i == null) { i = Array.from({ length: SLOTS }, (_, k) => k).find(k => !readSlot(k)); if (i == null) { if (!st.asFull) { st.asFull = true; st.asNote = { s: 'Save slots are full. Auto-save is off until you save once yourself', t: 4 }; } return; } }
    if (writeSlot(i)) { st.slotI = i; st.asNote = { s: `Auto-saved (Slot ${i + 1})`, t: 2.2 }; return true; }
  }
  function loadSlot(i) {
    st.ward = null; st.arrive = null;
    const s = readSlot(i); if (!s) return false; st.slotI = i;
    st.flags = s.flags || {}; st.p = Object.assign(newPlayer(s.hero), { hp: s.hp, maxHp: s.maxHp, mp: s.mp, money: s.money, gourds: s.gourds || null, item: s.item || null, items: s.items || (s.item ? [s.item] : []), basket: s.basket || {} });
    if (!st.p.gourds) { const n = ['c_river_gold', 'q4', 'q6', 'q8'].filter(k => st.flags[k]).length; st.p.gourds = Array.from({ length: n }, (_, i) => i < (s.pill || 0) ? 'r' : 'e'); }
    if (!st.flags.qv) { const k = st.flags.kills || {}; for (const q of QUESTS) if (q.was && !st.flags[q.id] && (k[q.was[0]] || 0) >= q.was[1]) st.flags[q.id + 'ok'] = true; st.flags.qv = 2; }
    if (st.flags.qv < 3) { const k = st.flags.kills || {}; for (const q of QUESTS) if (!st.flags[q.id] && (k[q.type] || 0) >= q.n0) st.flags[q.id + 'ok'] = true; st.flags.qv = 3; }
    if (st.flags.pbits == null) st.flags.pbits = PEACH_CHESTS.filter(c => st.flags[c]).length + (st.flags.boughtPeach ? 1 : 0);
    st.p.maxHp = heartMax(); st.p.hp = Math.min(st.p.hp, st.p.maxHp);
    { const p = st.p; p.items = p.items.filter(id => ITEMS[id]); if (p.item && !ITEMS[p.item]) p.item = p.items[0] || null; }
    { const q = st.p, w = q.items.indexOf('wheel'); if (w >= 0) { q.items.splice(w, 1); st.flags.wheel = true; if (q.item === 'wheel') q.item = q.items[q.items.length - 1] || null; } }

    const d0 = G.maps[s.map], mig = !!(d0 && d0.ver && (st.flags['ver_' + s.map] || 1) < d0.ver), en = dunEntry(s.map);
    if (mig && en) { loadMap(s.map, en[0], en[1], en[2]); toast('This dungeon has changed. Start from the entrance!', 3); }
    else {
      loadMap(s.map, Math.floor(s.x / T), Math.floor((s.y - 14) / T), s.dir); st.p.x = s.x; st.p.y = s.y; st.p.safe = [s.x, s.y];
      if (!en) { unstick(); st.p.safe = [st.p.x, st.p.y]; }
      if (en && !canStand(st.p, s.x, s.y)) loadMap(s.map, en[0], en[1], en[2]);
    }
    camTarget(true); st.mode = 'play'; return true;
  }

  function openSlots(mode) {
    const L = Array.from({ length: SLOTS }, (_, i) => readSlot(i)); let sel = mode === 'save' && st.slotI != null ? st.slotI : -1;
    if (sel < 0 && mode === 'save') sel = L.findIndex(s => !s); if (sel < 0) { sel = Math.max(0, L.findIndex(s => s)); L.forEach((s, i) => { if (s && (s.at || 0) > ((L[sel] || {}).at || 0)) sel = i; }); }
    st.slots = { mode, sel, top: 0 };
  }
  const SLOT_N = 4;
  function updateSlots() {
    const sl = st.slots, go = pressed.up ? SLOTS - 1 : pressed.down ? 1 : 0;
    if (go) { sl.sel = (sl.sel + go) % SLOTS; sl.msg = null; snd('move'); }
    else if (pressed.left || pressed.right) { sl.sel = Math.max(0, Math.min(SLOTS - 1, sl.sel + (pressed.left ? -SLOT_N : SLOT_N))); sl.msg = null; snd('move'); }
    if (pressed.esc) { st.cfgUI = sl.cfg || st.cfgUI; st.slots = null; return; }
    if (pressed.act) {
      if (sl.mode === 'save') { const ok = writeSlot(sl.sel); if (ok) st.slotI = sl.sel; sl.msg = ok ? 'Saved! Auto-save will use this slot, too' : 'Save failed (blocked by your browser)'; snd('ok'); if (ok && sl.then) sl.then(); }
      else if (readSlot(sl.sel)) { const i = sl.sel; st.slots = null; startFade(() => loadSlot(i)); } else snd('no');
    }
  }

  const playTime = s => { const t = Math.floor(s || 0), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, ss = t % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); };
  function drawSlots() {
    const sl = st.slots; bx.fillStyle = 'rgba(8,6,20,0.85)'; bx.fillRect(0, 0, W, H);
    text(sl.mode === 'save' ? 'Choose a slot to save' : 'Choose a slot to load', 160, 8, { size: 12, align: 'center', color: '#ffe066' });
    sl.top = Math.max(0, Math.min(SLOTS - SLOT_N, Math.max(sl.sel - SLOT_N + 1, Math.min(sl.top || 0, sl.sel))));
    for (let k = 0; k < SLOT_N; k++) {
      const i = sl.top + k, y = 25 + k * 40, s = readSlot(i), on = sl.sel === i; box(18, y, 280, 38);
      if (on) { bx.fillStyle = 'rgba(255,210,58,0.12)'; bx.fillRect(21, y + 3, 274, 32); bx.fillStyle = '#ffd23a'; bx.fillRect(22, y + 5, 3, 28); }
      text('Slot ' + (i + 1) + (st.mode === 'play' && st.slotI === i ? ' (current)' : ''), 290, y + 4, { size: 8, align: 'right', color: on ? '#ffe066' : '#a8a8c0' });
      if (s) {
        G.drawFaceIn(bx, 'hero' + s.hero, 29, y + 4, 30, S);
        const f = s.flags || {}, shards = BOSSES.slice(0, 9).filter(([k]) => f[k]).length;
        text(HERO[s.hero].name, 66, y + 3, { size: 9.5, color: '#ffe8a0' }); text((G.maps[s.map] || {}).name || '？', EN ? 74 + G.tw(HERO[s.hero].name) * 9.5 : 102, y + 3, { size: 9.5 });
        for (let h = 0; h < s.maxHp / 2; h++) heart(s.hp >= (h + 1) * 2 ? 2 : s.hp === h * 2 + 1 ? 1 : 0, 66 + h * 10, y + 15);
        text('Playtime ' + playTime(f.playT), 66, y + 26, { size: 7.5, color: '#c9e8ff' });
        text(`Cloud Pearl ${shards}/9`, 160, y + 26, { size: 7.5, color: '#c9e8ff' });
        icon('coin', 222, y + 25); text('×' + s.money, 232, y + 25, { size: 7.5 });
      } else text('(Empty)', 66, y + 13, { size: 9.5, color: '#8f8fa8' });
    }
    { const h = SLOT_N * 40 - 2, bh = h * SLOT_N / SLOTS; bx.fillStyle = 'rgba(255,255,255,0.12)'; bx.fillRect(303, 25, 3, h); bx.fillStyle = '#c8a860'; bx.fillRect(303, 25 + (h - bh) * sl.top / (SLOTS - SLOT_N), 3, bh); }
    text(sl.msg || '↑↓ Select  ←→ Page  {act} OK  {esc} Back', 160, 186, { size: 9, align: 'center', color: sl.msg ? '#8dff9a' : '#c9c9d8' });
  }



  const BESTIARY = [
    ['ghost', 'Wisp', 'Misty Forest and more', 'Drifts after you, right through walls.'], ['archer', 'Archer', 'Misty Forest and more', 'Shoots an arrow if you line up with it.'], ['turret', 'Turret', 'Bamboo Cellar and more', 'Pops up from the ground and shoots.'],
    ['hopper', 'Hopbloom', 'Misty Forest', 'Hops and sprays seeds as it lands.'], ['mole', 'Mole', 'Misty Forest', 'Peeks out, then dashes up to bite.'], ['hopz', 'Hopping Corpse', 'Misty Forest', 'Comes after you, hop by hop.'], ['bee', 'Hornet', 'Misty Forest', 'Circles, takes aim, then dives.'],
    ['mistghost', 'Mist Ghost', 'Misty Forest and more', 'Can\'t be hit in mist until it rests after a lunge. The Palm-Leaf Fan or Demon Mirror exposes it.'],
    ['kappa', 'Kappa', 'Redsand River', 'Ambles around. If you line up with it, it crouches, then charges.'], ['crab', 'Crab', 'Redsand River', 'Only walks sideways to line up with you.'], ['carp', 'Carp Sprite', 'Redsand River and more', 'Leaps out and lands on its shadow. Hit it while it gasps on shore. Frozen water keeps it trapped.'], ['jelly', 'Jellyfish', 'Sunken Palace', 'Drifts diagonally over water, bouncing off walls.'], ['twister', 'Dust Devil', 'Redsand River and more', 'Roams around. Hurts to touch, but hits break it up.'],
    ['salamander', 'Fire Lizard', 'Blazing Valley', 'Scurries, then charges if you line up. Weak to the Frost Pearl.'], ['firebat', 'Fire Bat', 'Blazing Valley', 'Circles and dives. Weak to the Frost Pearl.'], ['wisp', 'Flame Spirit', 'Blazing Valley', 'Drifts through rocks after you. Weak to the Frost Pearl.'], ['magma', 'Lava Blob', 'Blazing Valley', 'Hops, spitting fireballs as it lands. Weak to the Frost Pearl.'],
    ['popmouse', 'Firecracker Rat', 'Blazing Valley', 'Lights its firecrackers and chases you. Hit it to send it flying into monsters or cracked rocks. The Water Dragon Pearl douses it.'],
    ['snowman', 'Snowball Imp', 'Frost Ridge', 'Throws snowballs if you line up. Weak to fire.'], ['icebat', 'Ice Bat', 'Frost Ridge', 'Circles and dives. Weak to fire.'], ['snowwolf', 'Snow Pup', 'Frost Ridge', 'Charges if you line up. Weak to fire.'], ['icecrystal', 'Ice Crystal', 'Frost Ridge', 'Hops, spraying ice as it lands. Weak to fire.'],
    ['snowbadger', 'Snow Badger', 'Frost Ridge', 'Rolls a growing snowball at you. Smash it small to startle the badger, or knock a big one back. Fire hurts it and melts the snow.'],
    ['zombie', 'Jiangshi', 'Graveyard Hill', 'Gets back up after a while. Burn it for good.'], ['lanternghost', 'Lantern Ghost', 'Graveyard Hill', 'Spits slow ghost fire. Weak to the Demon Mirror and Everlight Lamp.'], ['skeleton', 'Bone Archer', 'Graveyard Hill', 'Shoots if you line up. Weak to fire.'], ['ghosthand', 'Grave Hand', 'Graveyard Hill', 'Reaches out of the ground to grab you. Weak to fire.'],
    ['paperdoll', 'Paper Doll', 'Graveyard Hill', 'Goes flat and can\'t be hit when you face it. Creeps up when you turn away. Let it close in, then whirl around or Spin Slash. Burns up.'],
    ['sandworm', 'Sandworm', 'Mirage Desert', 'Tunnels under the sand, then bursts out at your feet.'], ['scorpion', 'Scorpion', 'Mirage Desert', 'Claws block the front. Hit its side or back.'], ['vulture', 'Vulture', 'Mirage Desert', 'Circles and dives.'], ['mirage', 'Mirage', 'Mirage Desert', 'Makes copies that circle you. The Demon Mirror clears them.'],
    ['sandfox', 'Fox Thief', 'Mirage Desert', 'Harmless, but grabs 10 silver and runs, pausing to rest. If it escapes, it counts coins nearby. Beat it to get them all back.'],
    ['tbird', 'Thunder Sparrow', 'Thunder Mountain and more', 'Circles around, then dives with a crackle of lightning.'], ['guard', 'Stone Soldier', 'Thunder Mountain', 'Only lightning or a blast cracks its shell.'], ['ballspark', 'Ball Lightning', 'Thunder Mountain', 'Bounces around, throwing off sparks.'], ['stormlet', 'Stormlet', 'Thunder Mountain and more', 'Follows overhead, then zaps you. Outrun it, stand by a lightning rod, or use the Palm-Leaf Fan.'],
    ['boltkid', 'Thunder Twins', 'Thunder Mountain and more', 'They catch you between them with a lightning beam. One will revive the other, so beat both fast. Lightning rods soak up the beam.'],
    ['frog', 'Poison Frog', 'Shadow Swamp', 'Hops, puffs up, and spits venom. Weak to pure water.'], ['mud', 'Mud Blob', 'Shadow Swamp', 'Splits into two when hit. Weak to pure water.'], ['shroom', 'Toxic Mushroom', 'Shadow Swamp', 'Its cap swells, then sprays toxic spores.'], ['leech', 'Leech', 'Shadow Swamp and more', 'Leaps from bogs to drain your magic and slow you. Shake it off with a Spin Slash or Purity Vase. Easy to hit if it misses.'],
    ['webspider', 'Web Spider', 'Shadow Swamp and more', 'Spins a sticky web between trees and bites whoever gets stuck. Cut the web and it lands belly-up. Fire burns the whole web.'],
    ['puppet', 'Wooden Dummy', 'Clockwork City', 'Charges when in line with you. Hit the wind-up key on its back and it rams other machines for a few seconds. Hit again to turn it.'], ['xbow', 'Auto-Crossbow', 'Clockwork City', 'Shoots if you\'re in its aim. A hit turns it 90 degrees and makes it fire. Its bolts hit other machines and switches.'], ['roller', 'Roller', 'Clockwork City', 'Rolls back and forth. Hit it to roll it over other machines. Only a wall will break it.'], ['kitbot', 'Scrap Soldier', 'Clockwork City', 'Head, body, and legs run around apart, then join into a ground-pounding brute. It always rebuilds, so smash the loose pieces.'],
    ['gongman', 'Bronze Sentry', 'Clockwork City', 'Bangs its gong three times, then turns and shoots anything that moves. Attack while it bangs. When it looks, freeze or hide.'], ['marionette', 'Marionette', 'Clockwork City and more', 'Moves opposite to you and dodges hits, so pin it against a wall. The Cosmic Ring cuts its strings and leaves it in a heap.'],
    ['tsoldier', 'Sky Soldier', 'Cloudsea Path', 'Shield blocks the front. Hit its side or back.'], ['cloudbeast', 'Cloud Beast', 'Cloudsea Path', 'Can\'t be hit as mist. Scatter it with the Palm-Leaf Fan.'], ['mirrorboy', 'Mirror Page', 'Cloudsea Path and more', 'Its bronze mirror bounces back shots and blocks weapons. It keeps turning to face you, so hit its side or back while it turns.'], ['tiangou', 'Tiangou', 'Cloudsea Path and more', 'Swallows the light to hunt in the dark, where you can\'t hit it. The Everlight Lamp makes it give up the light and flee. Strike then!'],
    ['cloudram', 'Cloud Sheep', 'Cloudsea Path and more', 'Eats a hole in the clouds, then butts you in. Hit it and it spits the cloud back to fill the hole. Holes also refill over time.']
  ];
  G.bestiary = BESTIARY;
  const ICON_POSE = { mole: { under: false }, carp: { state: 'flop', under: false }, leech: { state: 'crawl', under: false }, marionette: { state: 'idle' }, tiangou: { state: 'idle' }, mirrorboy: { dir: 0 }, kitbot: { state: 'walk', under: false }, gongman: { state: 'watch', face: 0 }, puppet: { face: 0 }, xbow: { face: 0 }, stormlet: { state: 'drift' }, sandworm: { state: 'bite', st: 0.1, under: false }, turret: { up: true, st: 0.5 }, ghosthand: { state: 'grab', st: 0.2, under: false }, mud: { state: 'walk', up: 1 }, mistghost: { state: 'tired', mist: false, vis: 1 }, sandfox: { state: 'gloat', got: 10 }, webspider: { state: 'crawl' } };
  const iconCache = {}; Object.assign(G.dev, { BESTIARY, ICON_POSE });
  function enemyIcon(type) {
    if (iconCache[type]) return iconCache[type];
    const e = spawn({ type, x: 0, y: 0 }); e.t = 0.4; e.flash = 0; Object.assign(e, ICON_POSE[type] || {});
    const im = G.world.icon(Object.assign({}, st, { t: 0.4 }), e); let dark = null;
    if (im) { dark = G.mk(im.width, im.height); const c = dark.getContext('2d'); c.drawImage(im, 0, 0, im.width, im.height); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2c2a48'; c.fillRect(0, 0, im.width, im.height); dark.hd = im.hd; }
    return (iconCache[type] = { im, dark });
  }
  function updateEBook() {
    const b = st.ebook, n = BESTIARY.length;
    if (pressed.left) { b.sel = (b.sel + n - 1) % n; snd('move'); } if (pressed.right) { b.sel = (b.sel + 1) % n; snd('move'); }
    if (pressed.up) { b.sel = (b.sel + n - 9) % n; snd('move'); } if (pressed.down) { b.sel = (b.sel + 9) % n; snd('move'); }
    if (pressed.act || pressed.esc) { st.ebook = null; snd('back'); }
  }
  function drawEBook() {
    const K = st.flags.kills || {}, got = BESTIARY.filter(([t]) => K[t]).length, total = BESTIARY.reduce((s, [t]) => s + (K[t] || 0), 0), sel = st.ebook.sel;
    bx.fillStyle = 'rgba(8,6,20,0.88)'; bx.fillRect(0, 0, W, H);
    text(`Bestiary  ${got}/${BESTIARY.length}`, 160, 6, { size: 12, align: 'center', color: '#ffe066' });
    text(`Total beaten: ${total}`, 10, 9, { size: 8, color: '#c9c9d8' }); text('{act}/{esc} Back', 312, 9, { size: 8, align: 'right', color: '#c9c9d8' });
    BESTIARY.forEach(([t], i) => {
      const x = 7 + (i % 9) * 34, y = 22 + Math.floor(i / 9) * 22, on = i === sel, seen = K[t] > 0;
      bx.fillStyle = on ? 'rgba(255,210,58,0.22)' : seen ? 'rgba(70,80,130,0.45)' : 'rgba(40,40,70,0.45)'; bx.fillRect(x, y, 32, 20);
      bx.strokeStyle = on ? '#ffd23a' : 'rgba(150,150,200,0.35)'; bx.lineWidth = 1; bx.strokeRect(x + 0.5, y + 0.5, 31, 19);
      const ic = enemyIcon(t), im = ic && (seen ? ic.im : ic.dark);
      if (im) { const w = G.iw(im) / G.K, h = G.ih(im) / G.K, s = Math.min(28 / w, 18 / h, 1.3); bx.imageSmoothingEnabled = false; bx.drawImage(im, x + 16 - w * s / 2, y + 10 - h * s / 2, w * s, h * s); }
    });
    const [t, name, area, desc] = BESTIARY[sel], n = K[t] || 0;
    box(12, 157, 296, 38);
    if (n) {
      text(name, 22, 162, { size: 11, color: '#ffe066' }); text('Found in: ' + area, 22 + G.tw(name) * 11 + 10, 164, { size: 8, color: '#9ad0ff' });
      text(`Beaten: ${n}`, 298, 163, { size: 9, align: 'right', color: '#ffe8a0' });
      if (G.tw(desc) <= 30) text(desc, 22, 179, { size: 9, color: '#e6e6f0' }); else { const [L, k] = para(desc, 34, 2); L.forEach((l, i) => text(l, 22, 175 + i * 10 * k, { size: 8 * k, color: '#e6e6f0' })); }
    } else { text('？？？', 22, 162, { size: 11, color: '#8f8fa8' }); text('Not beaten yet. Beat one to add it to the Bestiary.', 22, 179, { size: 9, color: '#8f8fa8' }); }
  }


  const PAUSE = ['Resume', 'Items', 'Treasures', 'Quests', 'Map', 'Bestiary', 'Fish Log', 'Settings', 'Save Game', 'Quit to Title'], pauseRows = () => st.dream ? PAUSE.slice(0, -2).concat(['Wake Up']) : PAUSE;
  function updatePause() {
    const pz = st.pause, p = st.p;
    if (pz.items) {
      const b = pz.items; for (const k of ['up', 'down', 'left', 'right']) if (pressed[k]) { const s = bagMove(b, k); if (s !== b.sel) { b.sel = s; snd('move'); } }
      if (pressed.esc) { pz.items = null; snd('back'); }
      else if (pressed.act) { const id = BAG[b.sel]; if (ITEMS[id] && p.items.includes(id)) { p.item = id; snd('ok'); } else snd('no'); }
      return;
    }
    if (pz.treasure) {
      const tr = pz.treasure, row = tr.sel < TREASURE[0].length ? 0 : 1, n0 = TREASURE[0].length, n1 = TREASURE[1].length;
      if (pressed.left || pressed.right) { const d = pressed.left ? -1 : 1; tr.sel = row ? n0 + (tr.sel - n0 + d + n1) % n1 : (tr.sel + d + n0) % n0; snd('move'); }
      if (pressed.up || pressed.down) { tr.sel = row ? Math.min(tr.sel - n0, n0 - 1) : n0 + Math.min(tr.sel, n1 - 1); snd('move'); }
      if (pressed.esc || pressed.act) { pz.treasure = null; snd('back'); }
      return;
    }
    if (pz.quest) { if (G.quests.pageStep(pz.quest, pressed)) pz.quest = null; return; }
    if (pz.map && !dun() && G.quests.areaOk() && (pressed.left || pressed.right)) { pz.map.area = !pz.map.area; snd('move'); return; }
    if (pz.map) {
      if (dun() && (pressed.left || pressed.right)) { pz.map.world = !pz.map.world; snd('move'); }
      const fls = G.maps[st.map].floors;
      if (fls && dun() && !pz.map.world && (pressed.up || pressed.down)) { const c = pz.map.fl != null ? pz.map.fl : Math.max(0, floorOf(st.room)), n = Math.max(0, Math.min(fls.length - 1, c + (pressed.up ? -1 : 1))); if (n !== c) { pz.map.fl = n; snd('move'); } }
      if (pressed.esc || pressed.act) { pz.map = null; snd('back'); }
      return;
    }
    wardKey(pz); const PAUSE = pauseRows(), n = PAUSE.length; if (pressed.up) { pz.sel = (pz.sel + n - 1) % n; pz.msg = null; snd('move'); } if (pressed.down) { pz.sel = (pz.sel + 1) % n; pz.msg = null; snd('move'); }
    if (pressed.esc) { st.pause = null; return; }
    if (pressed.act) {
      const s = PAUSE[pz.sel];
      if (s === 'Resume') st.pause = null;
      else if (s === 'Items') { pz.items = { sel: Math.max(0, BAG.indexOf(p.item)) }; snd('move'); }
      else if (s === 'Treasures') { pz.treasure = { sel: 0 }; snd('move'); }
      else if (s === 'Quests') { pz.quest = { sel: 0 }; snd('move'); }
      else if (s === 'Map') { pz.map = { world: !dun() }; snd('move'); }
      else if (s === 'Bestiary') { st.ebook = { sel: 0 }; snd('move'); }
      else if (s === 'Fish Log') { st.book = true; st.bookPg = 0; }
      else if (s === 'Settings') { st.cfgUI = { sel: 0 }; snd('move'); }
      else if (s === 'Save Game') { if (dun()) { pz.msg = 'You can\'t save here!'; snd('no'); } else openSlots('save'); }
      else if (st.dream) { st.pause = null; dreamEnd(false, 'quit'); }
      else { st.pause = null; startFade(() => { st.mode = 'title'; st.menu = 0; }); }
    }
  }



  const TREASURE = [
    ['bomb', 'pole', 'water', 'fire', 'cloud', 'ice', 'mirror', 'lamp', 'cloak', 'fan', 'flag', 'vase', 'ring'],
    ['token', 'peachbit', 'windpearl', 'wheel', 'poisonpearl', 'jindou', 'rod', 'goldHook']
  ];
  const KEYITEM = {
    token: { name: 'Earth God\'s Token', icon: 'token', has: () => st.flags.token, desc: 'Show it to the stone lion south of Yunlai Town to open the way to Redsand River.' },
    rod: { name: 'Bamboo Rod', icon: 'itemRod', has: () => st.flags.rod, desc: 'From the Old Fisherman. Face water and press {fish} to cast.' },
    goldHook: { name: 'Golden Hook', icon: 'itemHook', has: () => st.flags.goldHook, desc: 'The Old Fisherman\'s reward for catching them all. Better bites, and a stronger line.' },
    windpearl: { name: 'Wind Pearl', icon: 'itemPearl', has: () => st.flags.windpearl, desc: 'Won from the Scorpion Queen. No gale can move you, not even a stone guardian\'s sandblast. Only the Thunder Drummer\'s gusts are too strong.' },
    wheel: { name: 'Wind-Fire Wheels', icon: 'itemWheel', has: () => st.flags.wheel, desc: 'Won from the Thunder Drummer. Always ready: press {dash} to dash. Monsters can\'t hurt you and get knocked aside. Crosses lava, quicksand, and poison bogs (not walls or water).' },
    poisonpearl: { name: 'Antidote Pearl', icon: 'itemPearlG', has: () => st.flags.poisonpearl, desc: 'Won from the Toad King. With it, poison bogs and poison water can\'t hurt you or slow you down.' },
    jindou: { name: 'Somersault Cloud', icon: 'itemJindou', has: () => st.flags.jindou, desc: 'A gold-edged cloud from the Wooden General. Ride it from the Cloud Platform north of Yunlai to the Cloud Palace.' },
  };
  const BOSSES = [['boss_cellar', 'Bamboo Fiend'], ['boss_palace', 'Catfish King'], ['boss_lavacave', 'Fire Crow King'], ['boss_icepalace', 'Frost Wolf'], ['boss_tomb', 'Jiangshi General'], ['boss_sandcity', 'Scorpion Queen'], ['boss_tower', 'Thunder Drummer'], ['boss_bogcave', 'Toad King'], ['boss_gearworks', 'Wooden General'], ['boss_cloudpalace', 'Lord Mirage']];
  function treasureInfo(id) {
    const p = st.p;
    if (id[0] === '?') return { has: false, name: '？？？', desc: 'You don\'t have this yet. A faraway boss is said to have it.' };
    if (ITEMS[id]) { const it = ITEMS[id], has = p.items.includes(id); return { has, icon: it.icon, name: has ? it.name : '？？？', desc: has ? it.desc : 'You don\'t have this treasure yet.' }; }
    if (id === 'peachbit') { const b = st.flags.pbits || 0; return { has: b > 0, icon: 'peachBit', name: b > 0 ? `Peach Shards (${b % 4}/4)` : '？？？', desc: b > 0 ? `Found in chests in the wild, at the general store, and at the Archery Hall. There are 12 in all. Every 4 make an Immortal Peach, which adds a heart. (Found: ${b}/12)` : 'You don\'t have this treasure yet.' }; }
    const k = KEYITEM[id], has = !!k.has(); return { has, icon: k.icon, name: has ? k.name : '？？？', desc: has ? k.desc : 'You don\'t have this treasure yet.' };
  }
  function drawTreasure() {
    const tr = st.pause.treasure, p = st.p, blink = Math.floor(st.t * 3) % 2;
    box(14, 10, 292, 180);
    text('— Treasures —', 160, 16, { size: 10, align: 'center', color: '#ffe066' });
    const step = Math.min(33, Math.floor(246 / Math.max(1, TREASURE[0].length - 1))), sz = Math.min(26, step - 2), hf = sz / 2;
    const slot = (id, i, x, y) => {
      const info = treasureInfo(id), on = tr.sel === i;
      bx.fillStyle = on ? 'rgba(255,210,58,0.25)' : 'rgba(255,255,255,0.06)'; bx.fillRect(x, y, sz, sz);
      bx.strokeStyle = on && blink ? '#ffe066' : 'rgba(200,200,230,0.35)'; bx.lineWidth = 1; bx.strokeRect(x + 0.5, y + 0.5, sz - 1, sz - 1);
      if (info.has) { const im = spr[info.icon]; pxImg(im, x + hf - G.iw(im) / G.K / 2, y + hf - G.ih(im) / G.K / 2); }
      else text('？', x + hf, y + hf - 6, { size: 10, align: 'center', color: '#6a6a88' });
    };
    text('Main Items', 26, 32, { size: 8, color: '#c9c9d8' });
    TREASURE[0].forEach((id, i) => slot(id, i, 26 + i * step, 44));
    text('Key Items', 26, 80, { size: 8, color: '#c9c9d8' });
    TREASURE[1].forEach((id, i) => slot(id, TREASURE[0].length + i, 26 + i * step, 92));

    const peach = Math.max(0, (p.maxHp - 8) / 2), beat = BOSSES.filter(([f]) => st.flags[f]), fish = Object.keys(st.flags.book || {}).length;
    const sx = 26 + TREASURE[1].length * step + 6;
    pxImg(spr.peach, sx, 93); text(`Peaches ${peach}/12`, sx + 13, 94, { size: 8 });
    text(`Bosses ${beat.length}/10`, sx, 103, { size: 8 }); for (let i = 0; i < beat.length; i += 5) text(beat.slice(i, i + 5).map(b => b[1]).join('、'), sx, 113 + i / 5 * 7, { size: 6, color: '#c9c9d8' });
    text(`Fish Log ${fish}/${Object.keys(G.fish).length}`, sx + 66, 94, { size: 8 });
    text(`Cloud Pearl ${shardCount()}/9`, sx + 66, 103, { size: 8, color: '#ffe8a0' });

    const sel = tr.sel < TREASURE[0].length ? TREASURE[0][tr.sel] : TREASURE[1][tr.sel - TREASURE[0].length], info = treasureInfo(sel);
    bx.fillStyle = 'rgba(0,0,0,0.25)'; bx.fillRect(22, 126, 276, 48);
    text(info.name, 30, 130, { size: 10, color: info.has ? '#ffe066' : '#8f8fa8' });
    { const [L, k] = para(info.desc, 30, 3); L.forEach((s, i) => text(s, 30, 142 + i * 10.5 * k, { size: 8.5 * k, color: '#e6e6f0' })); }
    text('Arrows Select  {act}/{esc} Back', 160, 178, { size: 8, align: 'center', color: '#c9c9d8' });
  }



  const WORLD = [
    { name: 'Yunlai', x: 160, y: 91, maps: ['hub', 'shop', 'store', 'inn'] },
    { name: 'Misty Forest', x: 216, y: 91, maps: ['forest'], dun: 'cellar', boss: 'boss_cellar' },
    { name: 'Redsand River', x: 160, y: 134, maps: ['river'], dun: 'palace', boss: 'boss_palace' },
    { name: 'Blazing Valley', x: 104, y: 134, maps: ['valley'], dun: 'lavacave', boss: 'boss_lavacave' }, { name: 'Frost Ridge', x: 48, y: 134, maps: ['frost'], dun: 'icepalace', boss: 'boss_icepalace' }, { name: 'Graveyard Hill', x: 216, y: 134, maps: ['grave'], dun: 'tomb', boss: 'boss_tomb' },
    { name: 'Mirage Desert', x: 104, y: 91, maps: ['desert'], dun: 'sandcity', boss: 'boss_sandcity' }, { name: 'Thunder Mountain', x: 216, y: 48, maps: ['mountain'], dun: 'tower', boss: 'boss_tower' }, { name: 'Shadow Swamp', x: 272, y: 91, maps: ['swamp'], dun: 'bogcave', boss: 'boss_bogcave' },
    { name: 'Clockwork City', x: 48, y: 91, maps: ['gearcity'], dun: 'gearworks', boss: 'boss_gearworks' }, { name: 'Cloud Palace', x: 160, y: 48, maps: ['skyway'], dun: 'cloudpalace', boss: 'boss_cloudpalace' },
    { name: 'Reedbay', x: 160, y: 154, maps: ['reedbay', 'rb_soup', 'rb_boat', 'rb_home'], town: [68, 108.5] },
    { name: 'Thunderstead', x: 272, y: 48, maps: ['drumvil', 'dv_herb', 'dv_mason', 'dv_home'], town: [121.4, 11.5, 1] }, { name: 'Warmspring', x: 48, y: 154, maps: ['hotspring', 'hs_bath', 'hs_hunter', 'hs_home'], town: [9, 108.5] },
    { name: 'Poplar Station', x: 132, y: 112.5, maps: ['poplar', 'pp_inn', 'pp_tea', 'pp_home'], town: [44, 69.6] }, { name: 'Bronzebell', x: 76, y: 112.5, maps: ['bellwork', 'bw_forge', 'bw_shop', 'bw_home'], town: [9, 69.6] }
  ];
  const ROADS = [[0, 1], [0, 2], [0, 6], [0, 10], [1, 7], [1, 8], [2, 3], [2, 5], [6, 3], [3, 4], [4, 9], [6, 9], [10, 7], [2, 11], [7, 12], [4, 13], [6, 14], [9, 15]];
  function drawWorldMap() {
    const blink = Math.floor(st.t * 3) % 2, here = WORLD.findIndex(r => (r.maps || []).includes(st.map) || r.dun === st.map);
    const lit = r => (r.maps || []).some(m => st.flags['vis_' + m]);
    box(14, 10, 292, 180); text('— World Map —', 160, 16, { size: 10, align: 'center', color: '#ffe066' });
    for (const [a, b] of ROADS) { const A = WORLD[a], B = WORLD[b], on = lit(A) && lit(B); bx.strokeStyle = on ? 'rgba(232,200,120,0.8)' : 'rgba(140,140,170,0.25)'; bx.lineWidth = on ? 2 : 1; bx.setLineDash(on ? [] : [3, 3]); bx.beginPath(); bx.moveTo(A.x, A.y); bx.lineTo(B.x, B.y); bx.stroke(); }
    bx.setLineDash([]);
    WORLD.forEach((r, i) => {
      if (r.town) {
        const on = lit(r), w = on ? G.tw(r.name) * 8 + 10 : 20; bx.fillStyle = on ? '#5a3a20' : '#24223a'; bx.fillRect(r.x - w / 2, r.y - 6, w, 12); bx.strokeStyle = i === here && blink ? '#ffe066' : on ? '#c8a860' : '#4a4868'; bx.lineWidth = i === here ? 2 : 1; bx.strokeRect(r.x - w / 2 + 0.5, r.y - 5.5, w - 1, 11);
        text(on ? r.name : '？', r.x, r.y - 4.4, { size: 7.5, align: 'center', color: on ? '#ffe8b0' : '#6a6a88' }); return;
      }
      const on = lit(r), x = r.x - 25, y = r.y - 11;
      bx.fillStyle = on ? (i === 0 ? '#5a3a20' : '#2e4a3a') : '#24223a'; bx.fillRect(x, y, 50, 22);
      bx.strokeStyle = i === here && blink ? '#ffe066' : on ? '#c8a860' : '#4a4868'; bx.lineWidth = i === here ? 2 : 1; bx.strokeRect(x + 0.5, y + 0.5, 49, 21);
      text(on ? r.name : '？？？', r.x, y + (r.dun && on ? 2 : 6), { size: 8, align: 'center', color: on ? '#fff' : '#6a6a88', mw: 47 });
      if (r.dun && on) { const dv = st.flags['vis_' + r.dun]; text((dv ? G.maps[r.dun].name : '？？？') + (st.flags[r.boss] ? '★' : ''), r.x, y + 12, { size: 7, align: 'center', color: dv ? '#9ad0ff' : '#6a6a88', mw: 47 }); }
    });
    if (here >= 0) { const r = WORLD[here]; bx.fillStyle = blink ? '#ff5a3a' : '#ffe066'; bx.beginPath(); bx.arc(r.x + (r.town ? 19 : 22), r.y - (r.town ? 6 : 9), 3, 0, Math.PI * 2); bx.fill(); }
    text('★ Boss beaten  ● You are here', 160, 166, { size: 8, align: 'center', color: '#c9c9d8' });
    text(!dun() && G.quests.areaOk() ? '← → Treasure Map  {act}/{esc} Back' : dun() ? '← → Dungeon Map  {act}/{esc} Back' : '{act}/{esc} Back', 160, 178, { size: 8, align: 'center', color: '#c9c9d8' });
  }


  const BAG = TREASURE[0].concat(TREASURE[1]), BN = TREASURE[0].length, MX = 168, MY = 28, MW = 136, MH = 118;

  const BAGROW = [[4, 31, 30.2, 16.6], [5, 57, 30.2, 16.6], [4, 83, 30.2, 16.6], [TREASURE[1].length, 114, 20.6, 11]].map(([n, y, w, r]) => Array.from({ length: n }, (_, j) => [100 + (j - (n - 1) / 2) * w, y, r])), HEX = BAGROW.flat();

  function bagMove(b, k) {
    const s = b.sel; let r = 0, i0 = 0; while (s >= i0 + BAGROW[r].length) i0 += BAGROW[r++].length; const n = BAGROW[r].length;
    if (k === 'left' || k === 'right') { b.wx = null; return i0 + (s - i0 + (k === 'left' ? n - 1 : 1)) % n; }
    if (b.wx == null) b.wx = HEX[s][0]; const q = (r + (k === 'down' ? 1 : BAGROW.length - 1)) % BAGROW.length, i1 = BAGROW.slice(0, q).reduce((t, L) => t + L.length, 0), d = i => Math.abs(HEX[i1 + i][0] - b.wx);
    return i1 + BAGROW[q].reduce((m, _, i) => d(i) < d(m) - 0.01 ? i : m, 0);
  }
  const hexPath = (x, y, r) => { bx.beginPath(); for (let a = 0; a < 6; a++) bx.lineTo(x + Math.sin(a * Math.PI / 3) * r, y - Math.cos(a * Math.PI / 3) * r); bx.closePath(); };
  function bagSlot(i, sel) {
    const [x, y, r] = HEX[i], id = BAG[i], info = treasureInfo(id), own = info.has, key = i >= BN, g = bx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, key ? own ? '#6a5434' : '#2c2638' : own ? '#4c5aa8' : '#282c56'); g.addColorStop(1, key ? own ? '#3c2c1c' : '#221e30' : own ? '#262c62' : '#1c1f42');
    hexPath(x, y, r + 0.9); bx.fillStyle = own ? key ? '#a8844a' : '#8a7440' : '#2e3058'; bx.fill(); hexPath(x, y, r); bx.fillStyle = g; bx.fill();
    if (!own) { const z = key ? 7 : 9.5; text('？', x, y - z / 2, { size: z, align: 'center', color: '#5c608c' }); return; }
    if (!key) { hexPath(x, y, r - 2.4); bx.strokeStyle = 'rgba(200,214,255,0.16)'; bx.lineWidth = 0.5; bx.stroke(); }
    const k = key ? 0.95 : 1.4, hop = i === sel ? Math.abs(Math.sin(st.t * 4)) * 1.4 : 0; bx.fillStyle = 'rgba(6,4,24,0.35)'; bx.beginPath(); bx.ellipse(x, y + 6 * k, 4.8 * k - hop * 0.5, 1.3 * k, 0, 0, 7); bx.fill(); midImg(spr[info.icon], x, y - hop, k);
    if (id === st.p.item) { const u = x + r * 0.62, v = y - r * 0.68; bx.fillStyle = '#1a1020'; rr(u - 4.4, v - 4.4, 8.8, 8.8, 2); bx.fill(); bx.fillStyle = '#ffd23a'; rr(u - 3.7, v - 3.7, 7.4, 7.4, 1.5); bx.fill(); text('X', u, v - 3.4, { size: 6, align: 'center', color: '#3a2008', outline: false }); }
  }

  function mapAt(x, y, k) {
    const o = ui, z = (o ? o.z : 1) * k, X = x - (MX - 3.5) * k, Y = y - 13 * k; bx.save(); bx.translate(X, Y); bx.scale(k, k); ui = { z, cx: uiX(X) / (1 - z), cy: 0, dy: uiY(Y), a: o ? o.a : 1 };
    try { if (dun()) drawDungeonMap(true); else miniWorld(); } finally { bx.restore(); ui = o; }
  }

  function drawBag() {
    const b = st.pause.items, sel = b.sel, id = BAG[sel], info = treasureInfo(id), it = info.has && ITEMS[id];
    box(8, 7, 304, 186); BAG.forEach((_, i) => bagSlot(i, sel)); mapAt(193, 12, 0.79);
    const [hx, hy, hr] = HEX[sel], x = glide(b, 'x', hx), y = glide(b, 'y', hy), r = glide(b, 'r', hr) + 1 + Math.sin(st.t * 6) * 0.4; hexPath(x, y, r); bx.strokeStyle = '#ffe066'; bx.lineWidth = 1.7; bx.stroke();
    bx.fillStyle = 'rgba(8,8,32,0.5)'; rr(14, 138.5, 292, 49.5, 2); bx.fill(); bx.strokeStyle = 'rgba(232,196,90,0.5)'; bx.lineWidth = 0.7; bx.stroke();
    const g = bx.createRadialGradient(38, 159, 0, 38, 159, 23); g.addColorStop(0, 'rgba(255,214,120,0.36)'); g.addColorStop(1, 'rgba(255,214,120,0)'); bx.fillStyle = g; bx.fillRect(14.5, 139, 48, 48); if (info.has) midImg(spr[info.icon], 38, 158 + Math.sin(st.t * 2.4), 2.1); else text('？', 38, 153, { size: 18, align: 'center', color: '#5c608c' });
    text(info.name, 64, 142.5, { size: 10.5, color: info.has ? '#ffe066' : '#8f8fa8' }); if (it) text(it.mp ? `Magic ${it.mp}` : 'No magic', 38, 176.5, { size: 7.2, align: 'center', mw: 46, color: it.mp ? '#9ad0ff' : '#c9c9d8' });
    let ln, k = 1; if (EN) [ln, k] = para(info.desc, 30, 3); else ln = wrapDlg(keyfy(info.desc), 29); ln.forEach((l, i) => text(l, 64, 156.5 + i * 10.3 * k, { size: 7.8 * k, color: '#e6e6f0' }));
    text((it ? id === st.p.item ? 'Equipped  ' : '{act} Equip to {magic}  ' : '') + '{esc} Back', 301, 144.5, { size: 7.3, align: 'right', color: '#c9c9d8' });
  }
  function mapFrame(title) {
    text(title, 236, 13, { size: G.tw(title) > 9 ? 9 : 10, align: 'center', color: '#ffe066' });
    bx.fillStyle = '#0a0a20'; bx.fillRect(MX - 3.5, MY - 3.5, MW + 7, MH + 7); bx.strokeStyle = '#8a92b8'; bx.lineWidth = 1; bx.strokeRect(MX - 3, MY - 3, MW + 6, MH + 6); bx.strokeStyle = '#4a5080'; bx.lineWidth = 0.6; bx.strokeRect(MX - 1.4, MY - 1.4, MW + 2.8, MH + 2.8);
    const g = bx.createLinearGradient(0, MY, 0, MY + MH); g.addColorStop(0, '#10143c'); g.addColorStop(1, '#0c0e2c'); bx.fillStyle = g; bx.fillRect(MX, MY, MW, MH); bx.fillStyle = 'rgba(120,140,220,0.07)'; for (let x = 8; x < MW; x += 8) bx.fillRect(MX + x, MY, 0.4, MH); for (let y = 8; y < MH; y += 8) bx.fillRect(MX, MY + y, MW, 0.4);
  }
  function mapHead(x, y, s) { const F = G.heroMove(st.p.hero, 0, 'idle', 0), im = F.im, f = im.height / G.ih(im), w = G.iw(im), h = F.chin; s = (s || 1) * 11.3 / h; bx.imageSmoothingEnabled = false; bx.save(); bx.beginPath(); bx.rect(x - w, y - h * s, w * 2, h * s); bx.clip(); bx.drawImage(im, x - w * s / 2, y - h * s, w * s, im.height / f * s); bx.restore(); }

  const VIEW = ['#1c4438 #5e823c #d0c45c #c03a30 #ffc860', '#0e2a30 #1e5a4c #4e8c5a #a8c890 #eef4d0', '#3a1c2c #8a3c34 #d07840 #4a90a0 #f0b468', '#160e1e #46323e #a82410 #f0540c #ffd060', '#28305e #4c6ca8 #8cb8d8 #d8ecf0 #ffe0c8', '#0e1424 #26344e #4a5c74 #3ad8b0 #c8ffe8', '#4a2c30 #a86c3c #e0ac5c #3a9a98 #f8e0a0', '#1a1c3c #3e4470 #7a7cb0 #f0e060 #b8c0e8', '#141e1c #34503a #6a7a40 #a060c0 #b8c89a', '#241c18 #5a4632 #a08050 #e0a03a #e0c89a', '#7a90cc #b8ccf0 #f0f6ff #f0c860 #ffe4d0'], viewIm = {};
  function viewOf(i) {
    if (viewIm[i]) return viewIm[i]; const c = G.mk(46, 32), g = c.getContext('2d'), K = VIEW[i].split(' '), n = (x, s) => G.vnoise(x / 9, s, 3) * 9, sky = g.createLinearGradient(0, 0, 0, 20); sky.addColorStop(0, K[4]); sky.addColorStop(1, K[2]); g.fillStyle = sky; g.fillRect(0, 0, 46, 32);
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; px(33, 5, 5, 5, '#fffae2'); px(34, 4, 3, 7, '#fffae2');
    for (let x = 0; x < 46; x++) { const a = 10 + n(x, 1) | 0, b = 16 + n(x, 5) * 0.7 | 0, d = 23 + n(x, 9) * 0.5 | 0; px(x, a, 1, 32, K[2]); g.globalAlpha = 0.6; px(x, a, 1, 32, K[1]); g.globalAlpha = 1; px(x, b, 1, 32, K[1]); px(x, d, 1, 32, K[0]); for (let y = 26; y < 32; y++) if (G.hash2(x >> 1, y >> 1, 4) > 0.86) px(x, y, 1, 1, K[3]); }
    return viewIm[i] = c;
  }
  function miniWorld() {
    mapFrame('World Map'); const here = WORLD.findIndex(r => r.maps.includes(st.map) || r.dun === st.map), lit = r => r.maps.some(m => st.flags['vis_' + m]), at = r => r.town ? [MX + r.town[0], MY + r.town[1]] : [MX + 14.6 + (r.x - 48) / 56 * 26.7, MY + 14 + (r.y - 48) / 43 * 34.5];
    for (const [a, b] of ROADS) { const on = lit(WORLD[a]) && lit(WORLD[b]); bx.strokeStyle = on ? '#e8c878' : 'rgba(150,154,200,0.28)'; bx.lineWidth = on ? 1.6 : 0.8; bx.setLineDash(on ? [] : [2, 2]); bx.beginPath(); bx.moveTo(...at(WORLD[a])); bx.lineTo(...at(WORLD[b])); bx.stroke(); } bx.setLineDash([]);
    WORLD.forEach((r, i) => {
      const [x, y] = at(r), w = 23, h = 16, me = i === here;
      if (r.town) {
        const on = lit(r); bx.fillStyle = on ? me && Math.sin(st.t * 6) > 0 ? '#fff2a0' : '#e8c878' : '#3e4068'; bx.beginPath(); bx.moveTo(x - 5, y - 0.6); bx.lineTo(x, y - 5); bx.lineTo(x + 5, y - 0.6); bx.fill(); bx.fillRect(x - 3.4, y - 0.6, 6.8, 4); bx.fillStyle = on ? '#6a3a1c' : '#1c1c3c'; bx.fillRect(x - 1, y + 0.6, 2, 2.8); if (on) text(r.name, r.town[2] ? x : x + 7, r.town[2] ? y + 5 : y - 4.6, { size: EN ? 5.4 : 6.2, align: r.town[2] ? 'center' : 'left', color: me ? '#ffe066' : '#fff', mw: r.town[2] ? 2 * (MW - 3.6 - r.town[0]) : Math.min(MW, ...WORLD.filter(q => q.town && q.town[1] === r.town[1] && q.town[0] > r.town[0]).map(q => q.town[0] - 5)) - r.town[0] - 10.5 }); return;
      }
      if (!lit(r)) { bx.fillStyle = '#1c1c3c'; bx.fillRect(x - w / 2, y - h / 2, w, h); bx.strokeStyle = '#3e4068'; bx.lineWidth = 0.7; bx.strokeRect(x - w / 2, y - h / 2, w, h); text('？', x, y - 4.4, { size: 8, align: 'center', color: '#5c608c' }); return; }
      bx.imageSmoothingEnabled = false; bx.drawImage(viewOf(i), x - w / 2, y - h / 2, w, h); bx.strokeStyle = me ? (Math.sin(st.t * 6) > 0 ? '#fff2a0' : '#ffc23a') : '#c8a860'; bx.lineWidth = me ? 1.5 : 0.8; bx.strokeRect(x - w / 2, y - h / 2, w, h);
      if (EN && r.name.includes(' ')) r.name.split(' ').forEach((s, j) => text(s, x, y + 7.8 + j * 4.4, { size: 4.8, align: 'center', color: me ? '#ffe066' : '#fff', mw: 27 }));
      else text(r.name, x, y + 9, { size: 6.2, align: 'center', color: me ? '#ffe066' : '#fff' }); if (st.flags[r.boss]) text('★', x + 8.4, y - 11, { size: 6.5, align: 'center', color: '#ffd23a' });
    });
    if (here >= 0) { const [x, y] = at(WORLD[here]); bx.fillStyle = 'rgba(6,4,24,0.5)'; bx.beginPath(); bx.ellipse(x, y + 5, 4, 1.2, 0, 0, 7); bx.fill(); mapHead(x - (WORLD[here].town ? 12 : 0), y + 5 - Math.abs(Math.sin(st.t * 3.4)) * 2); }
    text('★ Boss beaten', 236, 156, { size: 7.5, align: 'center', color: '#c9c9d8' });
  }

  function drawDungeonMap(mini) {

    const d = G.maps[st.map], fls = d.floors, fi = fls ? Math.max(0, Math.min(fls.length - 1, !mini && st.pause.map.fl != null ? st.pause.map.fl : floorOf(st.room))) : -1, F = fls && fls[fi];
    const X0 = F ? F.x : 0, Y0 = F ? F.y : 0, cols = F ? F.w : d.w / RW, rows = F ? F.h : d.h / RH;
    const top = mini && !st.flags['dmap_' + st.map] ? 25 : 0, side = mini && fls ? 16 : 0;
    const cw = mini ? Math.min(33, (MW - 4 - side) / cols) : cols > 6 ? 40 : cols > 5 ? 46 : 52, ch = mini ? Math.min(27, (MH - 4 - top) / rows) : rows > 4 ? 25 : rows > 3 ? 24 : 30;
    const ox = mini ? MX + side + (MW - side - cw * cols) / 2 : 160 + (fls ? 14 : 0) - cols * cw / 2, oy = mini ? MY + top + (MH - top - ch * rows) / 2 : (rows > 4 ? 92 : rows > 3 ? 96 : 104) - rows * ch / 2, blink = Math.floor(st.t * 3) % 2;
    const pad = mini ? cw < 22 ? 1.6 : 2.4 : ch < 26 ? 3 : 4, tz = mini ? Math.min(1, cw / 26) : 1;
    const hasMap = st.flags['dmap_' + st.map], hasCmp = st.flags['cmp_' + st.map];
    const seen = (rx, ry) => st.flags['rm_' + st.map + '_' + rx + ',' + ry], known = (rx, ry) => seen(rx, ry) || hasMap;
    const isRoom = (rx, ry) => { for (let y = 2; y <= 10; y++) for (let x = 1; x <= 18; x++) if (d.base[ry * RH + y][rx * RW + x] !== 'w') return true; return false; };
    const inRoomAt = (rx, ry) => e => Math.floor(e.x / RW) === rx && Math.floor(e.y / RH) === ry;
    const gearRing = pts => (d.gears || []).findIndex(g => [...(g.on || []), ...(g.off || [])].some(q => pts.some(p => p[0] === q[0] && p[1] === q[1])));
    const doorCol = (cs, pts) => (cs.includes('?') || cs.includes('/')) ? (gearRing(pts || []) ? (cs.includes('/') ? '#5aa8ff' : '#2a4670') : (cs.includes('/') ? '#ff6a50' : '#70302a')) : cs.includes('N') ? '#d8402e' : cs.includes('n') ? '#e8b830' : cs.includes('v') ? '#a89a80' : cs.includes('z') ? '#b8743a' : '#7a8ab0';
    const chestLeft = (rx, ry) => d.ents.some(e => e.type === 'chest' && inRoomAt(rx, ry)(e) && !st.flags[e.id]);
    if (mini) {
      mapFrame(F ? `${d.name}　${F.name}` : d.name);
      if (!hasMap) { bx.fillStyle = 'rgba(10,8,28,0.72)'; bx.fillRect(MX, MY, MW, 24); bx.fillStyle = 'rgba(232,196,90,0.35)'; bx.fillRect(MX, MY + 24, MW, 0.5); bx.save(); bx.globalAlpha *= 0.55; midImg(spr.dmap, MX + 14, MY + 12, 1.5); bx.restore(); text('？', MX + 14, MY + 6.4, { size: 9, align: 'center', color: '#ffe066' }); text('No map of this place yet', MX + 27, MY + 3.4, { size: 8, color: '#ffe8a0' }); text('Showing visited rooms only', MX + 27, MY + 13.6, { size: 7, color: '#a8acc8' }); }
      if (fls) fls.forEach((f, i) => { const y = MY + top + (MH - top) / 2 - fls.length * 6.5 + i * 13, on = i === fi; bx.fillStyle = on ? '#3a5a90' : '#24223a'; bx.fillRect(MX + 2, y, 13, 11); bx.strokeStyle = on ? '#ffe066' : '#4a4868'; bx.lineWidth = 0.7; bx.strokeRect(MX + 2, y, 13, 11); text((f.tag || f.name).slice(0, 3), MX + 8.5, y + 2, { size: (f.tag || f.name).length > 2 ? 4.2 : 5.6, align: 'center', color: on ? '#fff' : '#9a9ab8' }); });
    } else { box(14, 10, 292, 180); text(F ? `— ${d.name}　${F.name} —` : `— ${d.name} —`, 160, 16, { size: 10, align: 'center', color: '#ffe066' }); }
    if (fls && !mini) fls.forEach((f, i) => {
      const y = 96 - fls.length * 8 + i * 16, on = i === fi, here = i === floorOf(st.room);
      let left = false; if (hasCmp) for (let ry = f.y; ry < f.y + f.h; ry++) for (let rx = f.x; rx < f.x + f.w; rx++) if (chestLeft(rx, ry)) left = true;
      bx.fillStyle = on ? '#3a5a90' : '#24223a'; bx.fillRect(22, y, 30, 13); bx.strokeStyle = on ? '#ffe066' : '#4a4868'; bx.lineWidth = 1; bx.strokeRect(22.5, y + 0.5, 29, 12);
      text(f.tag || f.name, 37, y + 2, { size: 8, align: 'center', color: on ? '#fff' : '#9a9ab8' });
      if (here) { bx.fillStyle = blink ? '#ffe066' : '#ff5a3a'; bx.beginPath(); bx.arc(56, y + 6.5, 2.5, 0, Math.PI * 2); bx.fill(); }
      if (left) text('◆', 18, y + 2, { size: 7, align: 'center', color: '#e8b830' });
    });
    for (let ly = 0; ly < rows; ly++) for (let lx = 0; lx < cols; lx++) {
      const rx = X0 + lx, ry = Y0 + ly, x = ox + lx * cw, y = oy + ly * ch;

      if (lx < cols - 1 && (known(rx, ry) || known(rx + 1, ry)) && d.base[ry * RH + 6][rx * RW + 19] !== 'w') { bx.fillStyle = doorCol([st.grid[ry * RH + 6][rx * RW + 19], st.grid[ry * RH + 6][rx * RW + 20]], [[rx * RW + 19, ry * RH + 6], [rx * RW + 20, ry * RH + 6]]); mini ? bx.fillRect(x + cw - pad - 1, y + ch / 2 - 2, pad * 2 + 2, 4) : bx.fillRect(x + cw - pad - 4, y + ch / 2 - 3, pad * 2 + 4, 6); }
      if (ly < rows - 1 && (known(rx, ry) || known(rx, ry + 1)) && d.base[ry * RH + 11][rx * RW + 9] !== 'w') { bx.fillStyle = doorCol([11, 12, 13].map(k => st.grid[ry * RH + k][rx * RW + 9])); mini ? bx.fillRect(x + cw / 2 - 2.6, y + ch - pad - 1, 5.2, pad * 2 + 2) : bx.fillRect(x + cw / 2 - 4, y + ch - pad - 4, 8, pad * 2 + 4); }
    }

    bx.save(); bx.setLineDash([2, 3]); bx.strokeStyle = '#d8e4ff'; bx.lineWidth = mini ? 1 : 1.5;
    for (const e of d.ents) if (e.type === 'cloudpad' && e.warp) {
      const a = [Math.floor(e.x / RW), Math.floor(e.y / RH)], b = [Math.floor(e.warp[0] / RW), Math.floor(e.warp[1] / RH)];
      if (!known(a[0], a[1]) && !known(b[0], b[1])) continue;
      const c = ([rx, ry]) => [ox + (rx - X0) * cw + cw / 2, oy + (ry - Y0) * ch + ch / 2];
      bx.beginPath(); bx.moveTo(...c(a)); bx.lineTo(...c(b)); bx.stroke();
    }
    bx.restore();
    for (let ly = 0; ly < rows; ly++) for (let lx = 0; lx < cols; lx++) {
      const rx = X0 + lx, ry = Y0 + ly; if (!isRoom(rx, ry)) continue;
      const x = ox + lx * cw, y = oy + ly * ch, s = seen(rx, ry), cur = st.room && st.room.rx === rx && st.room.ry === ry;
      const kn = known(rx, ry);
      if (mini) {
        if (!kn && !hasCmp) continue;
        if (kn) { const X = x + pad, Y = y + pad, w = cw - pad * 2, h = ch - pad * 2, q = bx.createLinearGradient(0, Y, 0, Y + h); q.addColorStop(0, cur ? '#7a9ae8' : s ? '#4a70b4' : '#2c3860'); q.addColorStop(1, cur ? '#4a68b8' : s ? '#304e88' : '#222c4e'); bx.fillStyle = q; bx.fillRect(X, Y, w, h); bx.strokeStyle = cur ? (blink ? '#fff2a0' : '#ffc23a') : s ? '#a8c0f0' : '#5a6a9a'; bx.lineWidth = cur ? 1.3 : 0.8; if (!hasMap && !cur) bx.setLineDash([2, 1.4]); bx.strokeRect(X, Y, w, h); bx.setLineDash([]); }
      } else { bx.fillStyle = s ? (cur && blink ? '#6a8ad0' : '#3a5a90') : kn ? '#2a3552' : 'rgba(60,60,90,0.35)'; bx.fillRect(x + pad, y + pad, cw - pad * 2, ch - pad * 2);
      bx.strokeStyle = s ? '#a8c0f0' : kn ? '#6a7aa8' : 'rgba(120,120,160,0.3)'; bx.lineWidth = 1; bx.strokeRect(x + pad + 0.5, y + pad + 0.5, cw - pad * 2 - 1, ch - pad * 2 - 1); }
      const ly9 = y + ch / 2 - 5.5 * tz;
      const inRoom = inRoomAt(rx, ry), bossHere = d.ents.some(e => e.type === 'boss' && !e.guard && inRoom(e));
      if (hasCmp && chestLeft(rx, ry)) { const u = mini ? 2 + 0.6 * tz : 3.2, cx = x + pad + (mini ? u + 0.9 : 6.5), cy = y + ch - pad - (mini ? u + 1 : 6.5); bx.fillStyle = blink ? '#ffe066' : '#e8b830'; bx.beginPath(); bx.moveTo(cx, cy - u - 0.3); bx.lineTo(cx + u, cy); bx.lineTo(cx, cy + u + 0.3); bx.lineTo(cx - u, cy); bx.closePath(); bx.fill(); }
      if (mini && cur) { mapHead(x + cw / 2, y + ch - pad - 0.6 - Math.abs(Math.sin(st.t * 3.4)) * 1.4, Math.min(1, tz + 0.1)); continue; }
      if (!kn) { if (hasCmp && bossHere) text(st.flags['boss_' + st.map] ? '★' : 'Boss', x + cw / 2, ly9, { size: 9 * tz, align: 'center', color: '#ff8a7a' }); continue; }
      if (bossHere) text(st.flags['boss_' + st.map] ? '★' : 'Boss', x + cw / 2, ly9, { size: 9 * tz, align: 'center', color: '#ff8a7a' });
      else if (d.ents.some(e => e.guard && inRoom(e))) { const g = d.ents.find(e => e.guard && inRoom(e)); text(st.flags[g.guard] ? '★' : 'Seal', x + cw / 2, ly9, { size: 9 * tz, align: 'center', color: '#e8a8ff' }); }
      else if (d.exits.some(e => inRoom(e))) text('Exit', x + cw / 2, ly9 + 1.5 * tz, { size: 7 * tz, align: 'center', color: '#e6e6f0' });

      const ups = [], downs = []; for (const sr of d.stairs || []) for (const [sx, sy] of [[sr[0], sr[1]], [sr[2], sr[3]]]) if (inRoom({ x: sx, y: sy })) (d.base[sy][sx] === 'u' ? ups : downs).push(1);
      if (ups.length || downs.length) text((ups.length ? '▲' : '') + (downs.length ? '▼' : ''), x + cw - pad - (mini ? 5 * tz : 8.5), y + ch - pad - (mini ? 7 * tz : 11), { size: mini ? 5.5 * tz : 7, align: 'center', color: '#c8e0ff' });
      if (cur) { bx.fillStyle = blink ? '#ffe066' : '#ff5a3a'; bx.beginPath(); bx.arc(x + cw - pad - 5.5, y + pad + 5.5, 3, 0, Math.PI * 2); bx.fill(); }
    }
    if (mini) {
      const kn = st.flags['keys_' + st.map] || 0; [['key', kn], ['bigkey', st.flags['bk_' + st.map]], ['dmap', hasMap], ['compass', hasCmp]].forEach(([n, on], i) => { const x = 184 + i * 34; bx.save(); bx.globalAlpha *= on ? 1 : 0.28; midImg(spr[n], x, 162, 1.2); bx.restore(); if (!i) text('×' + kn, x + 6, 157, { size: 8 }); });
      return;
    }
    const low = oy + rows * ch - pad > 146;
    if (hasCmp && !low) text('◆ Unopened chest', 160, 152, { size: 7, align: 'center', color: '#e8b830' });
    text((hasCmp && low ? '◆ Unopened chest  ' : '') + `Small Keys ×${st.flags['keys_' + st.map] || 0}  Big Key ${st.flags['bk_' + st.map] ? '✔' : '—'}  Map ${hasMap ? '✔' : '—'}  Compass ${hasCmp ? '✔' : '—'}`, 160, 164, { size: 8, align: 'center', color: '#e6e6f0' });
    text(fls ? '↑ ↓ Floor  ← → World Map  {act}/{esc} Back' : '← → World map  {act}/{esc} Back', 160, 178, { size: 8, align: 'center', color: '#c9c9d8' });
  }
  function drawPause() {
    const pz = st.pause, p = st.p;
    bx.fillStyle = 'rgba(8,6,20,0.6)'; bx.fillRect(0, 0, W, H);
    if (pz.treasure || pz.map || pz.quest) texts.length = 0;
    if (pz.items) texts.length = 0;
    const o = pz.treasure || pz.map || pz.items || pz.quest; if (o) return popUI(since(o, 0.16), 160, 100, 0, () => pz.treasure ? drawTreasure() : pz.items ? drawBag() : pz.quest ? G.quests.pageDraw(bx, QU, pz.quest) : pz.map.area ? G.quests.areaDraw(bx, QU) : pz.map.world ? drawWorldMap() : drawDungeonMap());
    popUI(since(pz, 0.16), 160, 101, 0, () => {
    box(100, 20, 120, 164);
    text('— Paused —', 160, 27, { size: 10, align: 'center', color: '#ffe066' });
    pickBar(105, 41.6 + glide(pz, 'bar', pz.sel) * 13.7, 110, 13.6);
    pauseRows().forEach((s, i) => { const on = pz.sel === i; if (on) text('▶', 120 + Math.sin(st.t * 5) * 0.9, 43 + i * 13.7, { color: '#ffe066' }); text(s, 132, 43 + i * 13.7, { size: 10, color: on ? '#ffe066' : '#fff' }); });
    if (pz.msg) text(pz.msg, 160, 185, { size: 10, align: 'center', color: '#ff9a8a' });
    });
  }




  const menuOpen = () => st.mode === 'title' || st.mode === 'select' || !!(st.pause || st.slots || st.book || st.ebook || st.cfgUI || st.list);
  const PC = window.PC;
  const CFG_ROWS = ['Music', 'Sound', 'Screen Shake', 'Auto-Save', ...(PC ? ['Fullscreen'] : []), 'Frame Rate', 'Change Keys', 'Language', 'Back'], LG = window.LANG || { id: 'tw', IDS: ['tw'], NAMES: { tw: '' } };
  function langAsk(c) {
    const go = () => { st.leaving = true; LG.go(c.lang); }, no = ['Cancel', () => { c.ask = null; snd('back'); }];
    if (!st.p || st.mode !== 'play') return [['Switch to "' + LG.NAMES[c.lang] + '"? The game will restart.'], ['Switch', go], no];
    if (dun() || st.dream) return [['Changing the language restarts the game, but you can\'t save here.', 'If you switch now, you\'ll go back to your last save.'], no, ['Switch without saving', go]];
    return [['Changing the language restarts the game.', 'Save your progress first?'], ['Save, then switch', () => { c.ask = null; openSlots('save'); st.slots.then = go; st.slots.cfg = c; st.cfgUI = null; }], ['Switch without saving', go], no];
  }
  function updateCfg() {
    const c = st.cfgUI;
    if (c.keys) return updateKeyCfg(c.keys);
    if (c.lang == null) c.lang = LG.id;
    if (c.ask) { const Q = langAsk(c).slice(1), m = Q.length; if (pressed.up || pressed.down) { c.ask.sel = (c.ask.sel + (pressed.up ? m - 1 : 1)) % m; snd('move'); } if (pressed.esc) { c.ask = null; snd('back'); } else if (pressed.act) { snd('ok'); Q[c.ask.sel][1](); } return; }
    const n = CFG_ROWS.length;
    if (pressed.up) { c.sel = (c.sel + n - 1) % n; snd('move'); } if (pressed.down) { c.sel = (c.sel + 1) % n; snd('move'); }
    const d = pressed.left ? -1 : pressed.right ? 1 : 0, row = CFG_ROWS[c.sel];
    if (d && row === 'Music') { CFG.bgm = Math.max(0, Math.min(10, CFG.bgm + d)); saveCfg(); }
    if (d && row === 'Sound') { CFG.sfx = Math.max(0, Math.min(10, CFG.sfx + d)); if (G.sound) G.sound.setVol(volOf(sfxVol = CFG.sfx)); saveCfg(); snd('ok'); }
    if ((d || pressed.act) && row === 'Screen Shake') { CFG.shake = !CFG.shake; saveCfg(); snd('move'); if (CFG.shake) st.quake = 0.25; }
    if ((d || pressed.act) && row === 'Auto-Save') { CFG.autosave = !CFG.autosave; saveCfg(); snd('move'); }
    if ((d || pressed.act) && row === 'Fullscreen') { PC.setFull(!PC.isFull()); snd('move'); }
    if ((d || pressed.act) && row === 'Frame Rate') { CFG.fps = CFG.fps ? 0 : 60; saveCfg(); snd('move'); }
    if (pressed.act && row === 'Change Keys') { c.keys = { sel: 0 }; snd('move'); }
    if (row === 'Language') { const L = LG.IDS; if (d) { c.lang = L[(L.indexOf(c.lang) + d + L.length) % L.length]; snd('move'); } if (pressed.act) { if (c.lang === LG.id) snd('no'); else { c.ask = { sel: 0 }; snd('ok'); } } }
    if (pressed.esc || (pressed.act && row === 'Back')) { st.cfgUI = null; snd('back'); }
  }
  function updateKeyCfg(k) {
    if (k.wait) return;
    const n = ACTS.length + 2, col = k.sel < 7 ? 0 : 1;
    if (pressed.up) { k.sel = col * 7 + (k.sel - col * 7 + 6) % 7; k.msg = null; snd('move'); }
    if (pressed.down) { k.sel = col * 7 + (k.sel - col * 7 + 1) % 7; k.msg = null; snd('move'); }
    if (pressed.left || pressed.right) { k.sel = (k.sel + 7) % n; k.msg = null; snd('move'); }
    if (pressed.esc) { st.cfgUI.keys = null; snd('back'); return; }
    if (!pressed.act) return;
    if (k.sel === n - 1) { st.cfgUI.keys = null; snd('back'); return; }
    if (k.sel === n - 2) { CFG.keys = Object.assign({}, DEF_KEYS); buildKeys(); saveCfg(); k.msg = 'Keys are back to the defaults.'; snd('ok'); return; }
    const [a, label] = ACTS[k.sel]; k.wait = true; k.msg = null; snd('move');
    keyWait = code => {
      k.wait = false;
      if (code === 'Escape') { k.msg = 'Canceled. No keys were changed.'; snd('back'); return; }
      if (FIXED[code]) { k.msg = 'Arrow keys, Esc, Enter, and 1 are fixed and can\'t be assigned.'; snd('no'); return; }
      const b = bindKey(a, code), bl = b && ACTS.find(x => x[0] === b)[1];
      k.msg = b ? `"${label}" is now ${keyName(code)}, and "${bl}" is now ${kn(b)}.` : `"${label}" is now ${keyName(code)}.`; snd('ok');
    };
  }
  function drawCfg() {
    const c = st.cfgUI;
    bx.fillStyle = 'rgba(8,6,20,0.78)'; bx.fillRect(0, 0, W, H);
    if (c.keys) return drawKeyCfg(c.keys);
    box(58, 22, 204, 152);
    text('— Settings —', 160, 29, { size: 10, align: 'center', color: '#ffe066' });
    const lh = PC ? 14 : 15.4;
    CFG_ROWS.forEach((r, i) => {
      const y = (PC ? 45 : 48) + i * lh, on = c.sel === i;
      if (on) { bx.fillStyle = 'rgba(255,210,58,0.16)'; bx.fillRect(68, y + 5 - lh / 2, 184, lh); }
      text((on ? '▶ ' : '　') + r, 72, y, { size: 10, color: on ? '#ffe066' : '#fff' });
      if (i < 2) {
        const v = i ? CFG.sfx : CFG.bgm;
        for (let j = 0; j < 10; j++) { bx.fillStyle = j < v ? (on ? '#ffd23a' : '#e8e8f0') : 'rgba(255,255,255,0.18)'; bx.fillRect(154 + j * 7, y + 2, 5, 7); }
        text(v ? String(v) : 'Off', 246, y, { size: 9, align: 'right', color: on ? '#ffe066' : '#c9c9d8' });
      }
      const sw = r === 'Screen Shake' ? CFG.shake : r === 'Auto-Save' ? CFG.autosave : r === 'Fullscreen' ? PC.isFull() : null; if (sw != null) text(sw ? '◀ On ▶' : '◀ Off ▶', 244, y, { size: 10, align: 'right', color: on ? '#ffe066' : '#c9c9d8' });
      if (r === 'Frame Rate') text(CFG.fps ? '◀ 60 ▶' : '◀ Unlimited ▶', 244, y, { size: 10, align: 'right', color: on ? '#ffe066' : '#c9c9d8' });
      if (r === 'Change Keys') text('▶', 244, y, { size: 10, align: 'right', color: on ? '#ffe066' : '#c9c9d8' });
      if (r === 'Language') text('◀ ' + LG.NAMES[c.lang || LG.id] + ' ▶', 244, y, { size: 10, align: 'right', color: (c.lang || LG.id) !== LG.id ? '#8dff9a' : on ? '#ffe066' : '#c9c9d8' });
    });
    if (c.ask) { const [say, ...Q] = langAsk(c), h = 22 + (say.length + Q.length) * 15, y0 = 100 - h / 2; bx.fillStyle = 'rgba(8,6,20,0.5)'; bx.fillRect(0, 0, W, H); box(48, y0, 224, h); say.forEach((s, i) => text(s, 160, y0 + 9 + i * 14, { size: 9.5, align: 'center' })); Q.forEach(([s], i) => { const y = y0 + 15 + (say.length + i) * 15, on = c.ask.sel === i; if (on) pickBar(98, y - 2, 124, 14); text((on ? '▶ ' : '　') + s, 104, y, { size: 10, color: on ? '#ffe066' : '#c9c9d8' }); }); return; }
    text(CFG_ROWS[c.sel] === 'Language' ? (c.lang || LG.id) === LG.id ? '←→ Pick a language  {esc} Back' : 'Press {act} to switch (the game will restart)' : CFG_ROWS[c.sel] === 'Auto-Save' ? 'Saves to your current slot when you enter a new area (not in dungeons)' : CFG_ROWS[c.sel] === 'Frame Rate' ? '60 saves power and heat. Unlimited looks smoother on fast screens.' : '↑↓ Select  ←→ Adjust  {act} OK  {esc} Back', 160, 180, { size: 8, align: 'center', color: '#c9c9d8' });
  }
  function drawKeyCfg(k) {
    box(12, 10, 296, 182);
    text('— Change Keys —', 160, 16, { size: 10, align: 'center', color: '#ffe066' });
    const rows = ACTS.map(([a, l]) => [l, a]).concat([['Reset to Default', null], ['Back', null]]);
    rows.forEach(([l, a], i) => {
      const x0 = i < 7 ? 22 : 166, y = 34 + (i % 7) * 16, on = k.sel === i;
      if (on) { bx.fillStyle = 'rgba(255,210,58,0.16)'; bx.fillRect(x0 - 4, y - 3, 136, 15); }
      text((on ? '▶ ' : '　') + l, x0, y, { size: 9, color: on ? '#ffe066' : '#fff' });
      if (!a) return;
      const fx = a === 'esc' ? 'Esc／Enter／1' : keyName(Object.keys(FIXED).find(c => FIXED[c] === a)), cur = CFG.keys[a], has = a === 'esc' || Object.values(FIXED).includes(a);
      const v = on && k.wait ? (Math.floor(st.t * 3) % 2 ? 'Press a key...' : '') : !has ? keyName(cur) : FIXED[cur] || !cur ? fx : keyName(cur) + '／' + fx;
      text(v, x0 + 128, y, { size: 9, align: 'right', color: on && k.wait ? '#8dff9a' : cur ? '#c9e8ff' : '#ff9a8a' });
    });
    text('Pad: A Attack  B Item (Back in menus)  X Dash  Y Fish  LB/RB Red/Blue Water  Start Pause', 160, 152, { size: 7, align: 'center', color: '#a8a8c0' });
    text(k.wait ? 'Press a new key (Esc to cancel)' : k.msg || 'Arrows Select  {act} Change  {esc} Back', 160, 166, { size: 8, align: 'center', color: k.wait ? '#8dff9a' : k.msg ? '#ffe066' : '#c9c9d8' });
    text('Arrow keys, Esc, Enter, and 1 are fixed. They always work.', 160, 178, { size: 7, align: 'center', color: '#8f8fa8' });
  }


  const MENU = ['New Game', 'Load Game', 'Settings', 'How to Play', ...(PC ? ['Quit Game'] : [])];
  function updateTitle() {
    if (st.help) { if (pressed.act || pressed.esc) st.help = false; return; }
    const n = MENU.length; if (pressed.up) { st.menu = (st.menu + n - 1) % n; snd('move'); } if (pressed.down) { st.menu = (st.menu + 1) % n; snd('move'); }
    if (pressed.act) { snd('ok'); if (st.menu === 0) st.mode = 'select'; else if (st.menu === 1) openSlots('load'); else if (st.menu === 2) st.cfgUI = { sel: 0 }; else if (st.menu === 3) st.help = true; else PC.quit(); }
  }

  let endL = null;
  function sceneState(cx, cy, end) {
    const d = G.maps.hub, fest = end && st.flags.s_festival === 2; if (!end) endL = null; else if (!endL) endL = G.quests.endEnts();
    if (end) for (const e of endL) e.t = st.t + e.x;
    return { map: 'hub', grid: d.base, mw: d.w, mh: d.h, ents: end ? endL.concat(G.fixEnts.filter(e => e.type === 'prop' && e.when(st.flags)).map(e => Object.assign({}, e, { x: e.x * T + 8, y: e.y * T + 14 }))) : [], fest, flags: end ? st.flags : undefined, cam: { x: cx, y: cy }, t: st.t, p: null };
  }

  function bigHero(h, dir, go, x, y, k) { bx.imageSmoothingEnabled = false; const F = go ? G.heroMove(h, dir, 'walk', Math.floor(st.t * 24) % 12) : G.heroMove(h, dir, 'idle', Math.floor(st.t * 8) % 32), im = F.im, [ax, ay] = F.at, s = k / G.K; bx.drawImage(im, x - ax * s, y - ay * s, G.iw(im) * s, G.ih(im) * s); }

  let backT = -1;
  function backdrop(x, y) {
    if (!G.world.prep('hub', 9)) { bx.fillStyle = '#141230'; bx.fillRect(0, 0, W, H); return; }
    if (backT < 0) backT = st.t; present(G.world.draw(sceneState(x, y)));
    const a = 1 - (st.t - backT) / 0.6; if (a > 0) { bx.fillStyle = `rgba(20,18,48,${a})`; bx.fillRect(0, 0, W, H); }
  }
  function drawTitle() {
    backdrop(170 + Math.sin(st.t * 0.15) * 30, 120 + Math.cos(st.t * 0.11) * 12);
    const g = bx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,6,30,0.62)'); g.addColorStop(0.45, 'rgba(8,6,30,0.12)'); g.addColorStop(1, 'rgba(8,6,30,0.5)');
    bx.fillStyle = g; bx.fillRect(0, 0, W, H);
    bigHero(0, 3, true, 62, 150, 2.5); bigHero(1, 2, true, 258, 150, 2.5);
    const lg = G.logo;
    if (lg && lg.complete && lg.naturalWidth) { const k = st.help ? 0.75 : 1, w = lg.naturalWidth / 3 * k, h = lg.naturalHeight / 3 * k; bx.imageSmoothingEnabled = !!st.help; bx.drawImage(lg, 160 - w / 2, st.help ? 2 : 3, w, h); bx.imageSmoothingEnabled = false; }
    else text('Wonders of Yunlai', 160, 22, { size: 30, align: 'center', color: '#ffe066' });
    if (st.help) {
      box(40, 68, 240, 118);
      [`Arrow keys${(m => m === '↑←↓→' ? '' : '／' + m)(['up', 'left', 'down', 'right'].map(kn).join(''))}: Move (diagonals too)`, '{act}: Attack, talk (hold to charge, let go to spin)', '{magic}: Use the item in the top-right frame (may cost magic)', '{dash}: Dash (once you have the Wind-Fire Wheels)', '{red}/{green}: Red/Blue Spring Water (refill health/magic)', '{bgm}: Music on/off  {fish}: Fish (facing water)', (m => m === 'Esc' ? '' : m + '／')(kn('esc')) + 'Esc/Enter/1: Menu (items, map, settings, save)', 'Pad: A Attack  B Item  X Dash  Y Fish  LB/RB Red/Blue Water'].forEach((s, i) => text(s, 50, 72 + i * 12, { size: i === 7 ? 8 : 10 }));
      text('{act} Back  You can change keys in Settings', 160, 172, { size: 9, align: 'center', color: '#c9c9d8' });
    } else {
      box(104, 90, 112, 84);
      MENU.forEach((s, i) => text((st.menu === i ? '▶ ' : '　') + s, 116, (PC ? 95.5 : 99) + i * (PC ? 15.4 : 18), { size: 11, color: st.menu === i ? '#ffe066' : '#fff' }));
      text('Arrows Select  {act} OK', 160, 182, { size: 9, align: 'center', color: '#c9c9d8' });
    }
    text('v' + VERSION, 314, 188, { size: 7, align: 'right', color: '#a8a8bc' });
  }
  function updateSelect() {
    if (pressed.left || pressed.right) { st.heroSel ^= 1; snd('move'); }
    if (pressed.esc) st.mode = 'title';
    if (pressed.act) { snd('ok'); startFade(() => { st.flags = { qv: 3 }; st.slotI = null; st.arrive = null; st.asFull = false; st.p = newPlayer(st.heroSel); st.mode = 'intro'; st.intro = { t: 0 }; }); }
  }
  function drawSelect() {
    backdrop(160, 150);
    bx.fillStyle = 'rgba(10,8,30,0.6)'; bx.fillRect(0, 0, W, H);
    text('Choose Your Hero', 160, 16, { size: 14, align: 'center', color: '#ffe066' });
    for (let i = 0; i < 2; i++) {
      const on = st.heroSel === i, x = 44 + i * 136; box(x, 42, 96, 106);
      if (on) { bx.fillStyle = 'rgba(255,210,58,0.16)'; bx.fillRect(x + 3, 45, 90, 100); }
      bx.fillStyle = 'rgba(10,8,30,0.45)'; bx.fillRect(x + 30, 113, 36, 5); bx.fillRect(x + 26, 114, 44, 3);
      bigHero(i, 0, on, x + 48, 116, 3);
      text((on ? '▶ ' : '') + HERO[i].name + (on ? ' ◀' : ''), x + 48, 126, { size: 12, align: 'center', color: on ? '#ffe066' : '#9a9ab8' });
    }
    box(36, 160, 248, 18); text(HERO[st.heroSel].desc, 160, 164, { size: 9, align: 'center' });
    text('← → Select  {act} OK  {esc} Back', 160, 184, { size: 9, align: 'center', color: '#c9c9d8' });
  }
  function drawHud() {
    const p = st.p;
    { const g = bx.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, 'rgba(10,8,30,0.58)'); g.addColorStop(1, 'rgba(10,8,30,0)'); bx.fillStyle = g; bx.fillRect(0, 0, W, 40); }
    G.drawFaceIn(bx, 'hero' + p.hero, 4, 4, 26, S);
    const hn = p.maxHp / 2, rowsH = Math.ceil(hn / 8), dy = (rowsH - 1) * 9;
    for (let h = 0; h < hn; h++) {
      const im = (warded() ? spr.heartGold : spr.heart)[p.hp >= (h + 1) * 2 ? 2 : p.hp === h * 2 + 1 ? 1 : 0], b = h === Math.ceil(p.hp / 2) - 1 ? Math.max(0, Math.sin(st.t * (p.hp <= 2 ? 9 : 5))) ** 3 * 0.13 : 0, x = 34 + (h % 8) * 10, y = 4 + Math.floor(h / 8) * 9;
      bx.fillStyle = 'rgba(8,4,20,0.4)'; bx.beginPath(); bx.ellipse(x + 4.3, y + 7.7, 3.4, 0.9, 0, 0, 7); bx.fill(); midImg(im, x + G.iw(im) / G.K / 2, y + G.ih(im) / G.K / 2, 1 + b);
    }
    text('Magic', 34, 14 + dy, { size: 8, mw: 20 }); bx.fillStyle = '#1a1020'; rr(55, 16 + dy, 58, 7, 1.6); bx.fill(); bx.fillStyle = '#1c2a5a'; bx.fillRect(56, 17 + dy, 56, 5);
    { const w = Math.round(p.mp * 0.56), y = 17 + dy; let g = bx.createLinearGradient(0, y, 0, y + 5); g.addColorStop(0, '#8cc6ff'); g.addColorStop(0.35, '#3a8af0'); g.addColorStop(1, '#2058c0'); bx.fillStyle = g; bx.fillRect(56, y, w, 5); bx.fillStyle = '#b4dcff'; bx.fillRect(56, y, w, 0.7);
      const x = 46 + (st.t * 22) % 110, a = Math.max(56, x), b = Math.min(56 + w, x + 10); if (b > a) { g = bx.createLinearGradient(x, 0, x + 10, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); bx.fillStyle = g; bx.fillRect(a, y, b - a, 5); } }
    for (let k = 0; k < 2; k++) if (lampHas(p, k)) {
      const on = lampOn(p, k), L = st.lampFx = st.lampFx || [[on, -9], [on, -9]], Q = L[k] || (L[k] = [on, -9]); if (Q[0] !== on) { Q[0] = on; Q[1] = st.t; }
      const X = 10.5 + k * 14, Y = 38.5, u = Math.max(0, 1 - (st.t - Q[1]) / 0.45), c = !on ? '255,80,70' : k ? '130,200,255' : '255,130,60';
      if (u > 0) { const r = 7 + (1 - u) * 9; bx.strokeStyle = `rgba(${c},${u})`; bx.lineWidth = 1.2; bx.beginPath(); bx.arc(X, Y, r, 0, 7); bx.stroke(); }
      midImg(spr[k ? 'markCloud' : 'markFire'][(lampStage(p) >= 3 ? 2 : 0) + (on ? 1 : 0)], X, Y, 1 + (on ? u * 0.3 : 0));
      if (on) { const q = (st.t * 0.45 + k * 0.5) % 1 * 3; if (q < 1) { bx.save(); bx.beginPath(); bx.arc(X, Y, 5.4, 0, 7); bx.clip(); bx.globalCompositeOperation = 'lighter'; bx.fillStyle = 'rgba(255,255,255,0.28)'; bx.beginPath(); const x = X - 9 + q * 18; bx.moveTo(x - 1, Y + 7); bx.lineTo(x + 1.6, Y + 7); bx.lineTo(x + 4.6, Y - 7); bx.lineTo(x + 2, Y - 7); bx.fill(); bx.restore(); } }
    }
    box(294, 4, 22, 22);
    { const mid = im => pxImg(im, 305 - G.iw(im) / G.K / 2, 15 - G.ih(im) / G.K / 2); if (st.quaff && st.t < st.quaff.until) mid(spr[st.quaff.c === 'r' ? 'gourdR' : 'gourdG']); else if (ITEMS[p.item] && p.items.includes(p.item)) mid(spr[ITEMS[p.item].icon]); else if (st.flags.token) mid(spr.token); }
    if (dun()) {
      let x = 291; if (st.flags['cmp_' + st.map]) icon('compass', x -= 14, 17); if (st.flags['dmap_' + st.map]) icon('dmap', x -= 15, 17); if (st.flags['bk_' + st.map]) icon('bigkey', x -= 12, 15);
      const s = '×' + (st.flags['keys_' + st.map] || 0), w = s.length * 5.4; text(s, x - 3, 17, { size: 9, align: 'right' }); icon('key', x - w - 13, 17);
    }
    p.gourds.forEach((c, i) => icon('gourdS', 307 - (p.gourds.length - 1 - i) * 9, 29, c === 'r' ? 1 : c === 'g' ? 2 : 0));
    if (st.coinShow == null || st.coinP !== p || Math.abs(p.money - st.coinShow) > 400) { st.coinShow = p.money; st.coinP = p; st.coinT = -9; }
    const cd = p.money - st.coinShow, dts = Math.min(0.05, Math.max(0, st.t - (st.coinAt || 0))); st.coinAt = st.t; if (cd) { st.coinShow += Math.sign(cd) * Math.min(Math.abs(cd), Math.max(24, Math.abs(cd) * 3) * dts); if (cd > 0) st.coinT = st.t; }
    const pop = Math.max(0, 1 - (st.t - st.coinT) * 4), ci = spr.coin, ck = 1 + pop * 0.25, ms = '×' + Math.round(st.coinShow), mx = 290 - ms.length * 5.6; bx.imageSmoothingEnabled = false; bx.drawImage(ci, mx - 6 - pop * 4 - G.iw(ci) / G.K / 2 * ck, 10 - G.ih(ci) / G.K / 2 * ck, G.iw(ci) / G.K * ck, G.ih(ci) / G.K * ck);
    text(ms, 290, 5 - pop, { align: 'right', size: 9 + pop * 1.6, color: pop > 0.05 ? '#ffe066' : '#fff' });
    let fishN = 0; for (const k in p.basket) fishN += p.basket[k];
    if (fishN) { const s = '×' + fishN, x = mx - 17; text(s, x, 5, { size: 9, align: 'right' }); fishIcon('crucian', x - s.length * 5.6 - 14, 3, 13); }
    const boss = st.ents.find(e => e.boss && !e.dead);
    if (boss) { text(boss.name, 167, 5, { size: 9, mw: 92, align: 'center', color: '#ffd0a0' }); bar(122, 18, 90, 5, boss.hp / boss.max, boss.phase >= 3 ? '#ff5a3a' : boss.phase === 2 ? '#ffa23a' : '#7cd050'); }
    if (EN && st.toast && !st.pause && !st.list && G.tw(half(keyfy(st.toast.s))) > 30) { const [L, k] = para(st.toast.s, 30, 2); L.forEach((s, i) => text(s, 160, 32 + dy + i * 12 * k, { size: 10 * k, align: 'center', color: '#ffe066' })); }
    else if (st.toast && !st.pause && !st.list) text(st.toast.s, 160, 32 + dy, { size: Math.min(11, 308 / G.tw(st.toast.s)), align: 'center', color: '#ffe066' });
    if (st.asNote && !st.pause && !st.dialog) text(st.asNote.s, 314, 186, { size: 8, align: 'right', color: '#c9e8ff' });
    if (st.banner && !st.pause) { const b = st.banner, a = Math.min(1, b.t / 0.5, (2.6 - b.t) / 0.4); const g = bx.createLinearGradient(0, 0, W, 0), w = 160 * ease(Math.min(1, Math.max(0, (2.6 - b.t) / 0.5))); g.addColorStop(0, `rgba(10,6,20,${0.2 * a})`); g.addColorStop(0.5, `rgba(10,6,20,${0.62 * a})`); g.addColorStop(1, `rgba(10,6,20,${0.2 * a})`); bx.fillStyle = g; bx.fillRect(0, 74, W, 34); bx.fillStyle = `rgba(232,196,90,${0.55 * a})`; bx.fillRect(160 - w, 74, w * 2, 0.5); bx.fillRect(160 - w, 107.5, w * 2, 0.5); text(b.s, 160, 80, { size: 20, align: 'center', color: `rgba(255,214,120,${a})` }); }
  }
  function bar(x, y, w, h, v, col) {
    bx.fillStyle = '#1a1020'; bx.fillRect(x - 1, y - 1, w + 2, h + 2); bx.fillStyle = '#3a2a4a'; bx.fillRect(x, y, w, h);
    bx.fillStyle = col; bx.fillRect(x, y, Math.max(0, Math.min(1, v)) * w, h); bx.fillStyle = 'rgba(255,255,255,0.35)'; bx.fillRect(x, y, Math.max(0, Math.min(1, v)) * w, 1);
  }
  function drawFishUI() {
    const f = st.fishing, p = st.p;
    if (f.phase === 'cast' || f.phase === 'wait') text('Wait for the float to sink... ({act} to quit)', 160, 184, { size: 9, align: 'center', color: '#c9e8ff' });
    else if (f.phase === 'bite') {
      const s = toScreen(p.x, p.y, 30), big = 16 + Math.abs(Math.sin(st.t * 20)) * 4;
      text('！', s.x, s.y - big, { size: big, align: 'center', color: '#ff5a3a' });
      text('A bite! Press {act} to pull!', 160, 176, { size: 12, align: 'center', color: '#ffe066' });
    } else if (f.phase === 'reel') {
      box(70, 150, 180, 44);
      const tc = f.ten < 0.6 ? '#6ad86a' : f.ten < 0.85 ? '#ffd23a' : (Math.floor(st.t * 12) % 2 ? '#ff4a3a' : '#ff9a8a');
      const gx = EN ? 112 : 106, gw = 238 - gx;
      text('Strain', 80, 156, { size: 9 }); bar(gx, 159, gw, 6, f.ten, tc);
      text('Reel', 80, 172, { size: 9 }); bar(gx, 175, gw, 6, f.prog, '#5ad0ff');
      text(f.strug ? 'It\'s fighting! Let go of {act}!' : 'Hold {act} to reel in', 160, 132, { size: 11, align: 'center', color: f.strug ? '#ff6a5a' : '#ffffff' });
    } else if (f.phase === 'caught') {
      const F = G.fish[f.fish];
      box(56, 130, 208, 62);
      fishIcon(f.fish, 64, 137, 46);
      text(`You caught: ${F.name}!`, 118, 137, { size: 11, color: '#ffe066' });
      text(`Length: ${G.cun(f.size)} in.  ` + `Sells for ${F.val} silver`, 118, 153, { size: 9 });
      if (f.first || f.newRec) text(f.first ? '★ New! Added to the Fish Log' : '★ New size record!', 118, 167, { size: 9, color: '#8dff9a' });
      if (f.t > 0.4) text('{act} Continue', 254, 179, { size: 8, align: 'right', color: '#c9c9d8' });
    }
  }
  const bookPages = () => Math.ceil(Object.keys(G.fish).length / 8);
  function drawBook() {
    const book = st.flags.book || {}, kinds = Object.keys(G.fish), n = kinds.filter(k => book[k]).length;
    bx.fillStyle = 'rgba(8,6,20,0.85)'; bx.fillRect(0, 0, W, H);
    text(`Fish Log  ${n}/${kinds.length}`, 160, 8, { size: 12, align: 'center', color: '#ffe066' });
    text('{act}/{esc} Back', 312, 10, { size: 8, align: 'right', color: '#c9c9d8' });
    const pg = st.bookPg || 0; text(`◀ ${pg + 1}／${bookPages()} ▶`, 8, 10, { size: 8, color: '#c9c9d8' });
    kinds.slice(pg * 8, pg * 8 + 8).forEach((k, i) => {
      const F = G.fish[k], x = 10 + (i % 4) * 76, y = 28 + Math.floor(i / 4) * 76, cx = x + 36, got = !!book[k];
      box(x, y, 72, 72);
      fishIcon(k, cx - 18, y + 5, 36, got);
      text(got ? F.name : '？？？', cx, y + 42, { size: 9, align: 'center', color: got ? (F.rare ? '#ffd23a' : '#ffffff') : '#8f8fa8' });
      const where = G.fishSpots[F.spot].replace('\'s', '') + (F.cond === 'rain' ? ' (rain)' : F.cond ? '（？）' : '');
      text(got ? `Best: ${G.cun(book[k])} in.` : where, cx, y + 56, { size: F.cond ? 7.5 : 8, align: 'center', color: '#c9c9d8' });
    });
    const status = !st.flags.rod ? 'No rod yet: see the Old Fisherman in Yunlai' : st.flags.fishMaster ? (n >= kinds.length ? `Master angler! You caught all ${kinds.length} kinds` : 'Master angler! But some fish remain...') : pg > 0 && n < kinds.length && kinds.slice(pg * 8, pg * 8 + 8).every(k => book[k]) ? 'You caught every fish on this page!' : st.flags.goldHook ? (n >= kinds.length ? 'All caught! Go see the Old Fisherman' : 'You have the Golden Hook') : pg === 0 ? 'Fill this page, then see the Old Fisherman' : 'These live farther off or need the right time';
    text(status, 160, 184, { size: 9, align: 'center', color: '#c9e8ff' });
  }
  function drawMini() {
    const m = st.mini, cy = Math.round(st.cam.y);
    for (const t of m.targets) pxImg(t.hit > 0 || t.lit ? spr.lanternHit : spr.lantern, Math.round(t.x) - 6, 32 - cy);
    { const A = G.powers.arrow(), cx = Math.round(st.cam.x); for (const s of m.stones) pxImg(A.im, s.x - cx - A.at[0] / G.K, s.y - cy - A.at[1] / G.K); }
    text(`[${m.L.name}] Arrows ×` + m.shots + '  Press {act} at the right time to shoot', 160, 184, { size: 10, align: 'center', color: '#ffe066' });
  }


  function update(dt) {
    if (st.mode === 'play') st.flags.playT = (st.flags.playT || 0) + dt;
    if (sfxVol !== CFG.sfx && G.sound) G.sound.setVol(volOf(sfxVol = CFG.sfx));
    if (G.music) {
      if (G.music.vol() !== volOf(CFG.bgm)) G.music.setVol(volOf(CFG.bgm));
      G.music.follow(st, dt);
      if (pressed.bgm && !keyWait) { if (CFG.bgm > 0) { CFG.lastBgm = CFG.bgm; CFG.bgm = 0; } else CFG.bgm = CFG.lastBgm || 5; saveCfg(); toast(CFG.bgm ? 'Music: On' : 'Music: Off', 1.2); }
    }
    st.t += dt; updateWeather(dt); if (st.toast) { st.toast.t -= dt; if (st.toast.t <= 0) st.toast = null; } if (st.asNote) { st.asNote.t -= dt; if (st.asNote.t <= 0) st.asNote = null; }
    if (st.banner && !st.dialog && !st.pause) { st.banner.t -= dt; if (st.banner.t <= 0) st.banner = null; } st.quake = Math.max(0, (st.quake || 0) - dt); st.hurtFx = Math.max(0, (st.hurtFx || 0) - dt);
    if (st.fade) { const f = st.fade; f.t += dt; if (f.phase === 0 && f.t >= 0.3) { f.phase = 1; f.t = 0; f.cb(); } if (f.phase === 1) { const m = st.mode === 'play' && st.map || 'hub'; f.w0 = f.w0 || performance.now(); f.wait = !G.world.prep(m, 28) || (st.mode === 'play' && performance.now() - f.w0 < 1500 && !G.beasts.ready(m)); if (f.wait) f.t = 0; else if (f.t >= 0.3) st.fade = null; } return; }
    if (st.mode === 'play') faceNpcs(dt);
    if (st.leaving) return;
    if (st.cfgUI) return updateCfg();
    if (st.slots) return updateSlots();
    if (st.book) { if (pressed.left || pressed.right) { const n = bookPages(); st.bookPg = ((st.bookPg || 0) + (pressed.left ? n - 1 : 1)) % n; snd('move'); } if (pressed.act || pressed.esc) { st.book = false; snd('back'); } return; }
    if (st.ebook) return updateEBook();
    if (st.mode === 'title') return updateTitle();
    if (st.mode === 'select') return updateSelect();
    if (st.mode === 'ending') return updateEnding(dt);
    if (st.mode === 'intro') return updateIntro(dt);
    if (st.dialog) { if (st.beam) G.quests.tick(dt); return updateDialog(dt); }
    if (st.list) return updateList();
    if (st.pause) return updatePause();
    if (away && (st.mini || G.quests.busy())) return;
    if (st.mini) return updateMini(dt);
    if (G.quests.busy()) return G.quests.gameStep(dt, pressed);
    if (st.hitstop > 0) { st.hitstop -= dt; froze = true; return; }
    updatePlay(dt);
  }
  function draw() {
    texts.length = 0;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = '#0a0818'; sx.fillRect(0, 0, cv.width, cv.height);
    if (st.fade && st.fade.wait) { sx.fillStyle = '#000'; sx.fillRect(0, 0, cv.width, cv.height); return; }
    sx.setTransform(S, 0, 0, S, 0, 0); sx.imageSmoothingEnabled = false;
    if (st.mode === 'title') drawTitle();
    else if (st.mode === 'select') drawSelect();
    else if (st.mode === 'ending') drawEnding();
    else if (st.mode === 'intro') drawIntro();
    else {
      { const c = st.cam, ox = c.x, oy = c.y; if (st.quake > 0 && CFG.shake) { const a = Math.min(3, 1 + st.quake * 8); c.x += Math.round((Math.random() - 0.5) * 2 * a); c.y += Math.round((Math.random() - 0.5) * 2 * a); } present(G.world.draw(st)); c.x = ox; c.y = oy; }
      if (st.mini) drawMini(); G.quests.overlay(bx, QU); G.games.overlay(bx, QU); G.folk.overlay(bx, QU); if (!st.fest && !G.noHud) drawHud(); if (G.quests.busy()) G.quests.gameDraw(bx, QU); if (st.fishing) drawFishUI(); if (st.dialog) drawDialog(); else if (st.list) drawList(); if (st.pause) drawPause(); if (st.book) { texts.length = 0; drawBook(); } if (st.ebook) { texts.length = 0; drawEBook(); }
    }
    if (st.slots) { texts.length = 0; drawSlots(); }
    if (st.cfgUI) { texts.length = 0; drawCfg(); }
    sx.setTransform(1, 0, 0, 1, 0, 0);
    flushText();
    if (st.fade) { const f = st.fade, a = f.phase === 0 ? f.t / 0.3 : 1 - f.t / 0.3; sx.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`; sx.fillRect(0, 0, cv.width, cv.height); }
  }

  let ahead = null;
  function bakeAhead(ms) {
    G.beasts.pump(ms / 2);
    if (G.world.pending()) { ahead = null; G.world.prep(st.map, Math.max(ms, 5)); return; }
    if (st.mode !== 'play' || !st.p || st.fade) { ahead = null; return; }
    if (!ahead) { const x = st.p.x / T, y = st.p.y / T; let best = 1e9; for (const e of G.maps[st.map].exits || []) { const d = Math.max(Math.abs(x - e.x - (e.w || 1) / 2), Math.abs(y - e.y - (e.h || 1) / 2)); if (d < best && G.maps[e.to]) { best = d; ahead = e.to; } } }
    if (ahead && G.world.prep(ahead, ms)) ahead = null;
  }
  let froze = false;
  let next = 0;
  let last = 0, gap = 16;
  function frame(ts) {
    if (CFG.fps) { if (next - ts > 50) next = ts; if (ts < next - 2) return requestAnimationFrame(frame); next = Math.max(next + 1000 / 60, ts); }
    const t0 = performance.now(), d = ts - last; if (d > 3 && d < 40) gap += (d - gap) * (d < gap ? 0.3 : 0.02);
    const dt = Math.max(0, Math.min(0.05, (ts - last) / 1000 || 0.016)); last = ts;
    pollPad(); froze = false; update(dt); if (!G.noDraw) draw(); if (!froze) for (const k in pressed) pressed[k] = false;
    if (!G.noAhead) bakeAhead(Math.max(1.2, Math.min(6, gap - 2 - (performance.now() - t0))));
    requestAnimationFrame(frame);
  }


  Object.assign(G.dev, { para, half }); const QU = { box, text, wrap, para, bar: pickBar, head: mapHead };
  G.quests.init({ beat: bossesBeaten, byHero, say, snd, toast, talk: talkTo, fade: startFade, sync: syncEnts, heal: healAll, openHerb, mid: midImg, fx: fx_,
    ask: (pages, cb, choices, o) => ask(pages, choices && choices.length < 3 ? c => cb(c === 0) : cb, choices, o),
    kinds: () => BESTIARY.filter(([k]) => (st.flags.kills || {})[k]).length, kindsAll: () => BESTIARY.length,
    dropPup() { st.ents = st.ents.filter(e => e.type !== 'pupf'); },
    place(x, y, dir) { const p = st.p; p.x = x * T + 8; p.y = y * T + 14; if (dir != null) p.dir = dir; p.walk = 0; p.kt = 0; stopCharge(p); camTarget(true); },
    reload() { const p = st.p, x = p.x, y = p.y; loadMap(st.map, Math.floor(x / T), Math.floor((y - 14) / T), p.dir); p.x = x; p.y = y; unstick(); camTarget(true); st.toast = null; },
    go(map, x, y, dir) { loadMap(map, x, y, dir); unstick(); autoSave(); } });

  G.games.init({ say, snd, toast, fx: fx_, tileAt, fade: startFade, pay: v => { st.p.money += v; }, ask: (pages, cb, choices, o) => ask(pages, c => cb(c === 0), choices, o),
    place(x, y, dir) { const p = st.p; p.x = x * T + 8; p.y = y * T + 14; p.dir = dir; p.walk = 0; p.kt = 0; p.ivx = 0; p.ivy = 0; stopCharge(p); camTarget(true); }, go(map, x, y, dir) { loadMap(map, x, y, dir); unstick(); autoSave(); } });
  G.foes.init({ snd, toast, fx: fx_, move, moveB, canStand, tileAt, aimTile, isSw, hitSwitch, shotBlocked, reach, damage, drop, countKill, fall_, hitStop, explode, hurt: (n, x, y) => hurt(mobHurt(n), x, y),
    moving: () => { const p = st.p; return down.left || down.right || down.up || down.down || p.atk > 0 || p.whirl > 0 || !!p.dash || !!p.leap || !!p.pole; } });
  G.folk.init({ beat: bossesBeaten, byHero, say, snd, toast, fx: fx_, tile: tileAt, stand: canStand, dream: dreamStart, list: L => { st.list = L; }, boss: m => (G.maps[m].ents.find(e => e.type === 'boss' && !e.guard) || {}).name,
    ask: (pages, cb, choices, o) => ask(pages, choices && choices.length < 3 ? c => cb(c === 0) : cb, choices, o) });


  const q = new URLSearchParams(location.search);
  if (q.get('map') && G.maps[q.get('map')]) {
    const d = G.maps[q.get('map')], ex = Object.values(G.maps).flatMap(m => m.exits).find(e => e.to === q.get('map'));
    st.p = newPlayer(+q.get('hero') || 0); st.p.mp = 100; if (q.get('flags')) q.get('flags').split(',').forEach(f => st.flags[f] = true); if (q.get('rain')) st.wx = { on: true, k: 1, t: 999 };
    loadMap(q.get('map'), +(q.get('x') || (ex ? ex.tx : 2)), +(q.get('y') || (ex ? ex.ty : 2)), 0); st.mode = 'play';
    if (q.get('atk')) { st.p.dir = +q.get('atk') - 1; st.p.atk = 0.3; }
    if (q.get('hp')) st.p.hp = st.p.maxHp = +q.get('hp');
    if (q.get('item')) q.get('item').split(',').forEach(giveItem);
    if (q.get('skey')) st.flags['keys_' + st.map] = +q.get('skey');
    if (q.get('bk')) st.flags['bk_' + st.map] = true;
    if (q.get('mini')) startMini(Math.max(0, Math.min(2, +q.get('mini') - 1)));
    if (q.get('intro')) { st.mode = 'intro'; st.intro = { t: +q.get('intro') || 0 }; }
    if (q.get('end')) { st.mode = 'ending'; st.end = { t: +q.get('end') || 0 }; }
    if (q.get('ebook')) { st.flags.kills = {}; BESTIARY.forEach(([t], i) => { if (i % 3 !== 2) st.flags.kills[t] = 1 + (i * 7) % 23; }); st.ebook = { sel: +q.get('ebook') - 1 || 0 }; }
    if (q.get('book')) { st.flags.book = { crucian: 12, koi: 48, catfish: 80, sandal: 24, icetrout: 33, gearfish: 26 }; st.book = true; st.bookPg = +q.get('book') - 1 || 0; }
  } else if (q.get('mode')) st.mode = q.get('mode');
  requestAnimationFrame(frame);
})();
