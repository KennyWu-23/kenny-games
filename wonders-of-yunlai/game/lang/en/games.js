/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';


(function () {
  let K = null, g = null;
  const S = () => G.st, F = () => S().flags, T = 16, R = G.R || 2, sin = Math.sin, cos = Math.cos, C = (x, y) => [x * T + 8, y * T + 11];
  const sec = t => (Math.round(t * 10) / 10).toFixed(1) + ' sec';



  const FLAGS = [[14, 14.4], [13.6, 10.4], [18.4, 11], [24.4, 10], [24.4, 14.4], [21.4, 17], [17, 17]].map(q => C(...q)), LAPS = 2;
  const RIVAL = [{ v: 60, say: 'I\'ll go slow this time and give you a chance!' }, { v: 68, say: 'I\'m getting serious this time!' }, { v: 76, say: 'This is my fastest fastest speed!' }];
  const TWO = q => q % FLAGS.length;
  function skateAsk() {
    const w = F().skateWin || 0, L = Math.min(2, w), first = !F().s_skate;
    K.ask(first ? ['Can you skate? That big lake on Frost Ridge is frozen solid. I\'m so fast on it, nobody can catch me!', 'I put up seven flags. Touch them in order, two laps, and the first one done wins. Dare to race me?'] : [w >= 3 ? `Wanna race again? ${F().skateBest ? `Your best is ${sec(F().skateBest)}!` : ''}` : 'Come race me again!' + RIVAL[L].say], y => {
      if (!y) { if (first) F().skateNo = 1; return K.say(['Okay. Come find me when you wanna race!'], null, { who: 'snowball' }); }
      if (first) F().s_skate = 1; K.fade(() => { K.go('frost', 17, 19, 1); skateStart(L); });
    }, ['Race!', 'Maybe later'], { who: 'snowball' });
  }
  function skateStart(L) {
    const st = S(), p = st.p; st.ents = st.ents.filter(e => !e.enemy && e.type !== 'shot'); st.toast = null; const [x, y] = C(17.4, 17.6);
    K.place(16, 17.4, 2); g = { kind: 'skate', map: st.map, L, t: -3, k: 0, rk: 0, cd: 4, rival: { type: 'npc', id: 'skater', spr: 'snowball', x: x + 10, y: y + 5, t: 0, face: 2, want: 2, vx: 0, vy: 0 } };
    FLAGS.forEach(([fx, fy], i) => st.ents.push({ type: 'gflag', i, x: fx, y: fy, t: i })); st.ents.push(g.rival); p.ivx = p.ivy = 0;
  }
  function skateStep(dt, press) {
    const st = S(), p = st.p, n = FLAGS.length * LAPS, r = g.rival; press.dash = press.magic = false;
    g.t += dt; if (g.t < 0) { const c = Math.ceil(-g.t); if (c !== g.cd) { g.cd = c; K.snd('tap', 1.2); } p.walk = 0; return true; }
    if (g.cd) { g.cd = 0; K.snd('drum3', 1.2); }
    if (g.over) { if ((g.over -= dt) <= 0) skateEnd(); return true; }
    const [fx, fy] = FLAGS[TWO(g.k)]; if (Math.hypot(p.x - fx, (p.y - 3 - fy) * 1.1) < 17) { g.k++; K.snd('coin', g.k % FLAGS.length ? 1 + (g.k % FLAGS.length) * 0.06 : 0.8); K.fx(fx, fy - 10, 'spark'); if (g.k >= n) { g.win = true; g.over = 0.7; g.time = g.t; } }

    const [rx, ry] = FLAGS[TWO(g.rk)], dx = rx - r.x, dy = ry + 3 - r.y, d = Math.hypot(dx, dy) || 1, V = RIVAL[g.L].v, a = Math.min(1, dt * 3.4); r.vx += (dx / d * V - r.vx) * a; r.vy += (dy / d * V - r.vy) * a; r.x += r.vx * dt; r.y += r.vy * dt;
    r.face = r.want = Math.abs(r.vx) > Math.abs(r.vy) ? (r.vx > 0 ? 3 : 2) : r.vy > 0 ? 0 : 1; if (Math.random() < dt * 9) K.fx(r.x - r.vx * 0.08, r.y, 'puff', 0.3);
    if (d < 13) { g.rk++; if (g.rk >= n && !g.win) { g.over = 0.9; K.snd('no'); } }
    return false;
  }
  function skateEnd() {
    const win = g.win, L = g.L, t = g.time, f = F(); g = null; K.fade(() => {
      K.go('hotspring', 30, 18, 3); const p = S().p; p.ivx = p.ivy = 0; const old = f.skateBest; if (win && (!old || t < old)) f.skateBest = Math.round(t * 10) / 10;
      if (!win) return K.say(['I got here first! Yay!', 'You swung too wide on the turns. When you get near a flag, start pushing toward the next one!'], null, { who: 'snowball' });
      const up = (f.skateWin || 0) === L; if (up) { f.skateWin = L + 1; K.pay(20); if (L === 2) f.s_skate = 2; }
      K.say([`Wow, you won! Your time was ${sec(t)}` + (old && t < old ? ', even faster than before!' : '！'), up ? L === 2 ? 'I really can\'t beat you... Here\'s the last of my pocket money. You\'re the best skater on all of Frost Ridge!' : 'Here, it\'s my pocket money! I\'ll skate even faster next time!' : 'I\'ll win it back next time!'], up ? () => { K.snd('coin'); K.toast('Received 20 silver!', 2.2); } : null, { who: 'snowball' });
    });
  }



  const HOME = C(23.4, 26.4), LV = [{ v: 47, life: 2, n: 4 }, { v: 54, life: 1.7, n: 5 }, { v: 60, life: 1.45, n: 6 }], PAD = 15;
  const SPOT = [[28, 27], [31, 21], [34, 26], [37, 21], [35, 27.4], [30, 24], [36, 24], [28, 21], [33, 19.6]];
  function lambPath(n) {
    const L = [[25, 26.4]], pool = SPOT.slice(); let c = L[0]; for (let i = 0; i <= n; i++) { let q = i === n ? [24, 24.4] : null; if (!q) { const far = pool.filter(a => Math.hypot(a[0] - c[0], a[1] - c[1]) > 3.4), list = far.length ? far : pool; q = list[Math.random() * list.length | 0]; pool.splice(pool.indexOf(q), 1); } const mid = i === n || Math.random() < 0.5 ? [c[0], q[1]] : [q[0], c[1]]; if (i === n && c[1] !== q[1]) L.push([c[0], q[1]]); else if (i < n) L.push(mid); L.push(q); c = q; }
    return L.map(q => C(...q));
  }
  const lamb = () => S().ents.find(e => e.type === 'lamb');
  function lambTalk() {
    const w = F().lambWin || 0, L = Math.min(2, w), first = !F().s_lamb; K.snd('baa', 1.4);
    K.ask(first ? ['(A tiny, tiny cloud sheep tilts its head at you.)', '(It steps out over the sea of clouds, and a cloud puffs up under its feet!)', '(It looks back and bleats, as if to say: follow me.)\nIts clouds fade quickly. Follow it?'] : [w >= 3 ? '(The little sheep hops around happily. It seems to want to play more.)\nGo around with it?' : w ? '(The little sheep kicks its legs. It seems ready to go faster this time.)\nFollow it?' : '(The little sheep bleats and steps out over the sea of clouds again.)\nFollow it?'], y => { if (y) { if (first) F().s_lamb = 1; K.fade(() => lambStart(L)); } }, ['Follow it', 'Not yet'], { who: null });
  }
  function lambStart(L) {
    const st = S(), p = st.p, e = lamb(); if (!e) return; const away = st.ents.filter(o => o.enemy || o.type === 'shot'); st.ents = st.ents.filter(o => !away.includes(o)); K.place(22, 26, 3); p.safe = [p.x, p.y]; p.inv = 0;
    g = { kind: 'lamb', map: st.map, L, t: -1.6, e, P: lambPath(LV[L].n), k: 0, pads: [], away: away.filter(o => o.enemy), gap: 0, rest: 0 }; e.solid = false; K.toast('Follow the little sheep!', 1.8);
  }
  function lambStep(dt, press) {
    const st = S(), p = st.p, q = LV[g.L], e = g.e; press.dash = press.magic = false; g.t += dt; for (const a of g.pads) a.t += dt; const life = q.life; g.pads = g.pads.filter(a => a.t < life);
    if (g.fell) { if (!p.hole) lambEnd(false); return false; }
    if (g.t < 0) { p.walk = 0; return true; }
    if (g.k < g.P.length) { const [tx, ty] = g.P[g.k], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), v = q.v * dt; if (d > 0.5) e.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; e.go = true; if (d <= v) { e.x = tx; e.y = ty; g.k++; K.snd('hop', 1.3, 0.5); } else { e.x += dx / d * v; e.y += dy / d * v; } if ((g.gap -= v) <= 0) { g.gap = 9; g.pads.push({ x: e.x, y: e.y - 2, t: 0 }); } }
    else { e.go = false; e.face = 3; if (p.x < 25 * T - 3 && ground(p.x, p.y - 3)) return lambEnd(true); }
    return false;
  }
  const ground = (x, y) => { const c = G.tiles[K.tileAt(Math.floor(x / T), Math.floor(y / T))]; return c && !c.fall; };
  function lambEnd(win) {
    const st = S(), L = g.L, f = F(), e = g.e; st.ents.push(...g.away); e.solid = true; e.go = false; e.face = 0; [e.x, e.y] = HOME; if (Math.abs(st.p.x - e.x) < 14 && Math.abs(st.p.y - e.y) < 12) K.place(21, 26, 3); g = null; K.fx(e.x, e.y - 6, 'puff'); K.snd('baa', win ? 1.5 : 1.2);
    if (!win) { K.say(['(The little sheep runs back and nudges you, as if to say: it\'s okay.)', '(When it turns, step where it stepped. Don\'t cut corners.)'], null, { who: null }); return true; }
    const up = (f.lambWin || 0) === L; if (up) { f.lambWin = L + 1; K.pay(20); if (L === 2) f.s_lamb = 2; }
    K.say(['(A full lap! The little sheep bounces up and down beside you.)', up ? `(It burps up a small puff of cloud with 20 silver inside!${L === 2 ? ' It must not have had a playmate in a long time.' : ''})` : '(It rolls over, perfectly content.)'], up ? () => { K.snd('coin'); K.toast('Received 20 silver!', 2.2); } : null, { who: null }); return true;
  }


  function flag(c, x, y, t, col, big) {
    const h = big ? 30 : 22, r = (a, b, w, z, f) => { c.fillStyle = f; c.fillRect(Math.round((x + a) * R) / R, Math.round((y + b) * R) / R, w, z); }; r(-5, -1.5, 10, 3, 'rgba(40,60,110,0.35)'); r(-1.5, -h, 3, h, '#3a2430'); r(-0.5, -h + 1, 1, h - 1, '#d8b080');
    const L = big ? 18 : 13, W = big ? 12 : 9; for (let i = 0; i < L; i += 0.5) { const q = i / L, z = W * (1 - q), o = sin(t * 7 - i * 0.45) * 1.6 * q; r(1.5 + i, -h + 1 + o + (W - z) / 2 - 0.5, 0.5, z + 1, '#3a1424'); if (i < L - 1) r(1.5 + i, -h + 1 + o + (W - z) / 2, 0.5, z, sin(t * 7 - i * 0.45) > 0.2 ? col[0] : col[1]); }
  }

  const LAMB = {};
  function lambImg(d, k) {
    const id = d + '_' + k; if (LAMB[id]) return LAMB[id]; const { Px, ramp, pick } = G.paint, Q = new Px(58, 56), side = d === 3;
    const WOOL = ramp(['#5c5a8c', '#a8a6d0', '#e4e4f6', '#ffffff'], 7), FACE = ramp(['#1c1830', '#3a3252', '#5e5478', '#8a80a0'], 6), GOLD = ramp(['#7a4410', '#e0a02c', '#ffe488'], 5), RED = ramp(['#7a1424', '#d83848', '#ff8a80'], 5);
    const ball = (cx, cy, rx, ry, R, v) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, w = y / ry; if (u * u + w * w <= 1) Q.set(cx + x, cy + y, pick(R, v - u * 0.2 - w * 0.36)); } };
    const leg = (x, up) => { for (let y = 40; y < 51 - up; y++) for (let i = 0; i < 5; i++) Q.set(x + i, y, pick(FACE, y > 47 - up ? 0.15 : 0.5 - i * 0.07)); };
    const wool = (cx, cy, rx, ry) => { ball(cx, cy, rx, ry, WOOL, 0.62); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, x = Math.round(cx + cos(a) * rx * 0.84), y = Math.round(cy + sin(a) * ry * 0.84); ball(x, y, 5, 5, WOOL, 0.68 - sin(a) * 0.22 - cos(a) * 0.1); } for (const [x, y] of [[-6, -3], [3, -6], [6, 3], [-3, 5]]) for (let q = 0; q < 5; q++) Q.set(cx + x + q, cy + y + (q === 0 || q === 4 ? -1 : 0), WOOL[3]); };
    const eye = (x, y) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) Q.set(x + i, y + j, i === 0 && j === 0 ? [255, 255, 255] : i === 1 && j === 1 ? [30, 20, 40] : [255, 236, 170]); };
    const bell = (x, y) => { ball(x, y, 4, 4, GOLD, 0.62); Q.set(x, y + 1, [70, 30, 10]); Q.set(x, y + 2, [70, 30, 10]); };
    if (side) {
      leg(13, k ? 3 : 0); leg(20, k ? 0 : 3); leg(30, k ? 3 : 0); leg(36, k ? 0 : 3); ball(6, 26, 4, 4, WOOL, 0.7); wool(24, 31, 16, 11);
      ball(43, 24, 8, 8, FACE, 0.62); ball(48, 27, 5, 5, FACE, 0.66); ball(35, 25, 5, 3, FACE, 0.5); ball(41, 15, 7, 5, WOOL, 0.76); ball(36, 18, 4, 4, WOOL, 0.7); eye(44, 21); Q.set(52, 26, [20, 14, 30]); for (let i = 0; i < 10; i++) { Q.set(35 + i, 33 + (i >> 2), pick(RED, 0.7)); Q.set(35 + i, 34 + (i >> 2), pick(RED, 0.4)); } bell(43, 39);
    } else {
      leg(18, k ? 3 : 0); leg(35, k ? 0 : 3); wool(29, 32, 15, 11);
      if (d === 0) { ball(29, 25, 9, 9, FACE, 0.62); ball(29, 30, 6, 5, FACE, 0.72); ball(17, 23, 5, 3, FACE, 0.52); ball(41, 23, 5, 3, FACE, 0.46); ball(29, 14, 8, 5, WOOL, 0.76); ball(22, 17, 4, 4, WOOL, 0.72); ball(36, 17, 4, 4, WOOL, 0.66); eye(23, 22); eye(32, 22); for (const x of [27, 30]) Q.set(x, 31, [20, 14, 30]); for (let i = 0; i < 17; i++) { const y = 36 + (Math.abs(i - 8) < 5 ? 1 : 0); Q.set(21 + i, y, pick(RED, 0.72)); Q.set(21 + i, y + 1, pick(RED, 0.42)); } bell(29, 41); }
      else { ball(29, 18, 9, 8, WOOL, 0.72); ball(18, 20, 4, 3, FACE, 0.5); ball(40, 20, 4, 3, FACE, 0.46); ball(29, 37, 4, 4, WOOL, 0.86); }
    }
    Q.edge(); const c = document.createElement('canvas'); c.width = Q.w; c.height = Q.h; c.getContext('2d').putImageData(new ImageData(Q.d, Q.w, Q.h), 0, 0); return LAMB[id] = c;
  }
  function drawEnt(c, st, e, x, y) {
    const t = st.t || 0;
    if (e.type === 'gflag') { if (!g || g.kind !== 'skate') return; const on = TWO(g.k) === e.i && !g.win, nx = TWO(g.k + 1) === e.i; if (on) { const k = 0.5 + 0.5 * sin(t * 6), z = 20 + k * 3; c.strokeStyle = `rgba(255,224,102,${0.5 + k * 0.4})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, z, z * 0.62, 0, 0, 7); c.stroke(); } flag(c, x, y, t + e.i, on ? ['#ff7a5a', '#d83a34'] : nx ? ['#ffd860', '#e0a030'] : ['#9ab4e0', '#6a88c4'], on); return; }
    if (e.type === 'lamb') {
      const hop = g && g.kind === 'lamb' && e.go ? Math.abs(sin(t * 9)) * 3 : Math.max(0, sin(t * 2.2)) > 0.96 ? 1 : 0, d = e.face || 0, im = lambImg(d === 2 ? 3 : d, e.go ? Math.floor(t * 8) % 2 : 0), w = im.width / 3, h = im.height / 3;
      c.fillStyle = 'rgba(40,40,90,0.3)'; c.beginPath(); c.ellipse(x, y, 7 - hop * 0.6, 2.4, 0, 0, 7); c.fill(); c.save(); c.translate(x, y - hop); if (d === 2) c.scale(-1, 1); c.imageSmoothingEnabled = false; c.drawImage(im, -w / 2, -h + 2, w, h); c.restore();
    }
  }
  function under(c, puff, K1, camX, camY) {
    if (!g || g.kind !== 'lamb') return; const life = LV[g.L].life; for (const a of g.pads) { const k = a.t < 0.14 ? a.t / 0.14 : 1, left = life - a.t, al = left < 0.5 ? (Math.floor(a.t * 16) % 2 ? 0.45 : 0.9) * Math.min(1, left / 0.2) : 1, im = puff[(Math.round(a.x) >> 3) & 1], w = G.iw(im) * 1.5 * (0.6 + k * 0.4), h = G.ih(im) * 1.3 * (0.6 + k * 0.4); c.globalAlpha = Math.max(0, al); c.drawImage(im, Math.round(a.x * K1 - camX - w / 2), Math.round(a.y * K1 - camY - h / 2), w, h); } c.globalAlpha = 1;
  }
  function overlay(b, U) {
    const st = S(); if (!g || st.pause || st.dialog) return;
    if (g.kind === 'skate') {
      const n = FLAGS.length, lap = q => Math.min(LAPS, Math.floor(q / n) + 1), me = Math.min(g.k, n * LAPS), ri = Math.min(g.rk, n * LAPS); U.box(38, 180, 244, 17); U.text(g.t < 0 ? 'Ready...' : `Lap ${lap(g.k)}/${LAPS}`, 46, 183, { size: 8, color: '#ffe066' }); U.text((g.time || Math.max(0, g.t)).toFixed(1) + ' sec', 276, 183, { size: 8, align: 'right', color: '#ffe066' });
      const X0 = 92, XW = 144, N = n * LAPS; b.fillStyle = '#1a1020'; b.fillRect(X0, 187, XW, 3); b.fillStyle = '#ffe066'; b.fillRect(X0 + XW / 2 - 0.5, 185.5, 1, 6);
      for (const [v, col] of [[ri, '#8ac8ff'], [me, '#ff7a5a']]) { const x = X0 + XW * v / N; b.fillStyle = '#1a1020'; b.beginPath(); b.arc(x, 188.5, 4.4, 0, 7); b.fill(); b.fillStyle = col; b.beginPath(); b.arc(x, 188.5, 3.2, 0, 7); b.fill(); }
      if (g.t < 0) U.text(String(Math.ceil(-g.t)), 160, 34, { size: 34, align: 'center', color: '#ffe066' }); else if (g.t < 0.8) U.text('Start!', 160, 42, { size: 24, align: 'center', color: '#ffe066' }); else if (g.over) U.text(g.win ? 'You won!' : 'Snowball got there first!', 160, 42, { size: 20, align: 'center', color: g.win ? '#8dff9a' : '#ff9a8a' });
      const [fx, fy] = FLAGS[TWO(g.k)], x = fx - st.cam.x, y = fy - 8 - st.cam.y; if (g.t >= 0 && !g.over && (x < 6 || x > 314 || y < 26 || y > 180)) { const X = Math.max(14, Math.min(306, x)), Y = Math.max(34, Math.min(172, y)), a = Math.atan2(y - Y, x - X); b.save(); b.translate(X, Y); b.rotate(a); b.fillStyle = '#3a1424'; b.beginPath(); b.moveTo(9, 0); b.lineTo(-6, -7); b.lineTo(-6, 7); b.fill(); b.fillStyle = '#ff7a5a'; b.beginPath(); b.moveTo(7, 0); b.lineTo(-4.5, -5); b.lineTo(-4.5, 5); b.fill(); b.restore(); }
    }
  }
  G.games = {
    init(k) { K = k; }, on: () => !!g, state: () => g, skateAsk, lambTalk, skateStart, lambStart, FLAGS, drawEnt, under, overlay,
    stop() { g = null; },

    tick(dt, press) { const st = S(); if (!g) return false; if (st.map !== g.map) { g = null; return false; } return g.kind === 'skate' ? skateStep(dt, press) : lambStep(dt, press); },
    pad: (x, y) => !!g && g.kind === 'lamb' && !g.fell && g.pads.some(a => Math.abs(a.x - x) < PAD && Math.abs(a.y - y) < PAD - 2),
    fell() { if (g && g.kind === 'lamb') { g.fell = true; return true; } return false; }
  };
})();
