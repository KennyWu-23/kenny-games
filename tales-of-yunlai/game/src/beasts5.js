'use strict';
// 妖怪畫法第五批：有自己一套玩法的新妖怪（行為在 foes.js）
(G.drawSrc[8] = function () {
  const { Pen, TAU, R, lerp, clamp, ik, sin, cos, out, foot, X2, dim, o_, c_, h_, y_, s_, ln, flat, up1, glowEye, def } = G.beasts.kit;
  const GOLD = R('#8a5410 #c88c20 #f0c040 #ffe478 #fffac0'), IRON = R('#2c3440 #4c5868 #74808e #a0acb8 #d8e0e8'), WOOD = R('#5c3418 #8c5628 #c08848 #e4b474 #fce0b0'), WD = R('#34180c #54301a #7c4a2a #a87448 #d4a878'), BZ = R('#14343a #245a5c #3f8a80 #74bca4 #c0ecd0'), 
    RD = R('#64101a #a42024 #dc3c34 #f87c60 #ffc0a4'), GL = R('#5c1c08 #b04414 #f08c28 #ffd060 #fff4b0');

  // ───── 拼裝兵：銅綠鐵皮的頭、木桶身體、兩隻大靴子，三塊各自會跑，湊起來才是一隻 ─────
  const rivet = (p, x, y) => { p.px(x, y, GOLD[3]); p.px(x + 1, y + 1, GOLD[0]); };
  function head(p, x, y, e, d) { // 方方的鐵皮頭，頂上一撮紅纓
    x = Math.round(x); y = Math.round(y); s_(p, [[x - 1, y - 12], [x + 1, y - 12], [x + 5.4, y - 7], [x + 3, y - 6], [x - 3, y - 6], [x - 5.4, y - 7]], RD, { r: 2.6 }); o_(p, x, y - 12, 2.3, 2.3, GOLD, { r: 2 });
    s_(p, [[x - 9.4, y - 5], [x - 6, y - 9], [x + 6, y - 9], [x + 9.4, y - 5], [x + 9.8, y + 5], [x + 6.6, y + 8], [x - 6.6, y + 8], [x - 9.8, y + 5]], BZ, { r: 5 }); h_(p, [[x - 9, y - 4.6], [x + 9, y - 4.6]], 1.3, 1.3, GOLD, { r: 1.3 }); if (d < 2) for (const q of [-1, 1]) o_(p, x + q * 9.8, y + 2, 1.7, 2.4, GOLD, { r: 1.8 });
    if (d === 1) { for (let v = -2; v < 6; v += 2) ln(p, x - 4, y + v, x + 4, y + v, BZ[1]); return; }
    const s = d > 1 ? 3 : 0; o_(p, x + s + 0.5, y + 1, 7.4, 3.8, flat('#0e1c24'), { r: 1, edge: 0 }); for (const q of d > 1 ? [-0.5, 1] : [-1, 1]) glowEye(p, x + s + q * 3.6, y + 1, e, q > 0 ? -1 : 1, ['#8c3408', '#ffb02c', '#fff6c0'], 1.9, 1.9); for (const v of [-4, 0, 4]) p.px(x + s + v, y + 6, BZ[0]);
    if (d > 1) o_(p, x - 5, y + 2, 2, 2.4, GOLD, { r: 1.8 });
  }
  function barrel(p, x, y, d, lay) { // 木桶身體，中間一塊方孔的銅輪
    if (!lay) c_(p, x, y - 11, 3, x, y - 8, 3, IRON, { r: 2.4 }); s_(p, [[x - 8, y - 9], [x + 8, y - 9], [x + 11, y], [x + 8.4, y + 9], [x - 8.4, y + 9], [x - 11, y]], WOOD, { r: 6 }); for (const v of [-5, 0.4, 5.6]) if (v < 0 || d === 1) ln(p, x + v, y - 8, x + v * 1.2, y + 8, WOOD[1]);
    for (const v of [-6, 6]) h_(p, [[x - 9.4, y + v], [x, y + v + 1], [x + 9.4, y + v]], 1.3, 1.3, IRON, { r: 1.3 }); if (d === 1) { rivet(p, x, y - 1); return; } const s = d > 1 ? 3 : 0; o_(p, x + s, y + 0.4, 4.8, 4.8, GOLD, { r: 2.4 }); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) p.px(x + s + u, y + v, '#3a2408');
  }
  const mallet = (p, a, b, far) => { const C = far ? dim(WD, 0.85) : WD, I = far ? dim(BZ, 0.85) : BZ; c_(p, a[0], a[1], 2.1, b[0], b[1], 1.9, C, { r: 2 }); s_(p, [[b[0] - 4.8, b[1] - 3.6], [b[0] + 4.8, b[1] - 3.6], [b[0] + 5.2, b[1] + 3.8], [b[0] - 5.2, b[1] + 3.8]], I, { r: 3 }); p.px(b[0] - 2, b[1] - 1, I[4]); };
  function boots(p, x, y, near, far, d) { // 兩隻靴子腿（y＝腰）
    const leg = (q, f, C, I) => { const hx = x + (d > 1 ? 0 : q * 4.4), fx = hx + (d > 1 ? f[0] : 0), fy = -3.2 + f[1], [k, z] = ik(hx, y, fx, fy, 6, 6, d > 1 ? 1 : q); c_(p, hx, y, 2.4, k[0], k[1], 2.2, I, { r: 2 }); c_(p, k[0], k[1], 2.2, z[0], z[1], 2.2, I, { r: 2 }); const g = d > 1 ? 2.4 : 0; s_(p, [[z[0] - 4, z[1] - 2], [z[0] + 4 + g * 0.4, z[1] - 2], [z[0] + 4.8 + g, z[1] + 3], [z[0] - 4.6, z[1] + 3]], C, { r: 2.6 }); h_(p, [[z[0] - 3.8, z[1] - 1.8], [z[0] + 3.8, z[1] - 1.8]], 1, 1, GOLD, { r: 1 }); };
    leg(1, far, dim(WD, d > 1 ? 0.85 : 1), dim(IRON, d > 1 ? 0.85 : 1)); leg(-1, near, WD, IRON); h_(p, [[x - 6, y], [x + 6, y]], 3, 3, IRON, { r: 2.6 }); rivet(p, x - 3, y); rivet(p, x + 3, y);
  }
  const bot = (H, B, G_) => (act, i, d) => { // 有哪幾塊：頭、身體、腳
    const p = new Pen(), side = d > 1, a = i / (act === 'walk' ? 12 : 16) * TAU, hurt = act === 'hurt' ? 1 - i / 5 : 0; let near = [-1, 0], far = [1, 0], up = 0, j = 0, r = 0.12 + sin(a) * 0.05, e = i === 9 && act === 'idle' ? 'shut' : '', hd = 0, tilt = 0, sq = 0;
    if (act === 'walk') { const t = i / 12, f = foot(t), g = foot(t + 0.5); near = [f[0] * 5, f[1] * 4]; far = [g[0] * 5, g[1] * 4]; up = Math.abs(sin(a)) * 1.4; tilt = sin(a) * 1.4; hd = sin(a - 0.6) * 1.1; r = 0.2 + sin(a) * 0.3; }
    if (act === 'raise') { const k = out(up1(i, 5)); r = 0.12 + 2.7 * k; e = 'mad'; j = i > 3 ? (i % 2 ? 0.7 : -0.7) : 0; up = k * 1.6; } if (act === 'slam') { const k = up1(i, 2); r = 2.82 - 2.5 * k; e = i > 3 ? 'shut' : 'mad'; sq = k * 3; j = 0; } if (hurt) { e = 'ouch'; j = -3 * hurt * cos(i * 2); r = 0.9 * hurt; hd = 3 * hurt * cos(i * 1.4); }
    const legH = G_ ? 14 : 0, y1 = -legH - up + sq * 0.6, by = y1 - (B ? 9 : 0) + (G_ ? 0 : 0), hy = (B ? by - 18 : y1 - (G_ ? 9.4 : 8)) + sq * 0.4;
    const arm = (q, far2) => { const s = side ? [j + (far2 ? 3 : -2) , by - 5] : [j + q * 9.4, by - 5], L = 11, x = side ? s[0] + sin(r) * L * 1.1 : s[0] + q * (r > 1.4 ? 2 : 4 + sin(Math.min(r, 1.4)) * 3), y = s[1] + cos(r) * L * (r > 1.4 ? 1.35 : 1); mallet(p, s, [x, y], far2); };
    if (G_) boots(p, j * 0.4, y1 + 1, near, far, d); if (B) { if (side) arm(1, 1); else if (d === 1 || r > 1.4) { arm(-1); arm(1); } barrel(p, j + tilt * 0.4, by, d); if (side) arm(-1, 0); else if (d !== 1 && r <= 1.4) { arm(-1); arm(1); } }
    if (H) head(p, j + tilt + hd, hy, e, d); else if (B) { const s = sin(a * 2) > 0 ? 0 : 1; for (const [x, y, c] of [[-2, -14, 3], [2, -16 - s, 4], [0, -18 + s, 2]]) p.px(j + x, by + y + 2, GL[c]); } // 沒有頭：脖子冒火花
    return p;
  };
  const kb = { acts: ['idle', 'walk', 'raise', 'slam', 'hurt', 'die'], n: { walk: [12, 13], raise: [8, 14], slam: [6, 14] }, once: ['raise', 'slam'], dirs: 4, die: 'break', g: 8, col: [190, 240, 214] };
  def('kitbot', Object.assign({ draw: bot(1, 1, 1), skin: e => { const q = e.ids || [0, 1, 2]; return q.length > 2 ? 'kitbot' : !q.includes(0) ? 'kitbotH' : !q.includes(1) ? 'kitbotB' : 'kitbotL'; }, act: e => e.state === 'raise' ? 'raise' : e.state === 'slam' ? 'slam' : '', at: e => ({ hide: e.under }) }, kb));
  def('kitbotH', Object.assign({ draw: bot(0, 1, 1) }, kb)); def('kitbotB', Object.assign({ draw: bot(1, 0, 1) }, kb)); def('kitbotL', Object.assign({ draw: bot(1, 1, 0) }, kb));
  // 散開的零件：頭一跳一跳、身體用滾的、兩隻腳自己跑
  const pn = { acts: ['idle', 'walk', 'hurt', 'die'], n: { idle: [12, 14], walk: [12, 16] }, die: 'break', g: 6, col: [190, 240, 214], at: e => ({ dy: -(e.air || 0) * 1.5, dx: e.hold ? (Math.floor(e.t * 40) % 2 ? 0.6 : -0.6) : 0 }) };
  def('kitpart', Object.assign({ dirs: 1, skin: e => 'kitpart' + e.part, draw: (act, i) => { const p = new Pen(); head(p, 0, -8, '', 0); return p; } }, pn));
  def('kitpart0', Object.assign({ draw: (act, i) => { const p = new Pen(), k = act === 'walk' ? Math.abs(sin(i / 12 * TAU)) : act === 'idle' ? Math.abs(sin(i / 12 * TAU)) * 0.25 : 0; head(p, act === 'hurt' ? (i % 2 ? 2 : -2) : 0, -9 - k * 8, act === 'hurt' ? 'ouch' : '', 0); return p; } }, pn));
  def('kitpart1', Object.assign({ draw: (act, i) => { const p = new Pen(), w = act === 'walk' ? i / 12 * TAU / 2 : 0, y = -11; if (act !== 'walk') { barrel(p, act === 'hurt' ? (i % 2 ? 2 : -2) : 0, -10 - (act === 'idle' ? Math.abs(sin(i / 12 * TAU)) * 1 : 0), 0, 1); return p; } // 橫躺著滾：木板條和鐵箍往下轉
    s_(p, [[-11, y - 8], [11, y - 8], [13, y], [11, y + 9.6], [-11, y + 9.6], [-13, y]], WOOD, { r: 7 }); for (let k = 0; k < 4; k++) { const v = (w / (TAU / 2) + k / 4) % 1, yy = y - 7.4 + v * 15.6; ln(p, -11 - sin(v * Math.PI) * 1.6, yy, 11 + sin(v * Math.PI) * 1.6, yy, WOOD[1]); } for (const x of [-7.4, 7.4]) h_(p, [[x, y - 8], [x + (x > 0 ? 1 : -1), y], [x, y + 9]], 1.4, 1.4, IRON, { r: 1.4 }); const v = (w / (TAU / 2)) % 1, yy = y - 6 + v * 13; o_(p, 0, yy, 4.4, 4.4 * Math.max(0.3, sin(v * Math.PI)), GOLD, { r: 2 }); for (let u = -1; u < 2; u++) p.px(u, yy, '#3a2408'); return p; } }, pn));
  def('kitpart2', Object.assign({ draw: (act, i) => { const p = new Pen(), t = i / 12; let n = [0, 0], f = [0, 0]; if (act === 'walk') { n = [0, -Math.max(0, sin(t * TAU)) * 6]; f = [0, -Math.max(0, -sin(t * TAU)) * 6]; } if (act === 'hurt') { n = [0, -4]; f = [0, 0]; } boots(p, act === 'hurt' ? 1 : sin(t * TAU) * 0.8, -13.6 - (act === 'walk' ? Math.abs(cos(t * TAU)) * 1.4 : 0), n, f, 0); return p; } }, pn));

  // ───── 銅哨兵：站在轉盤上的銅像，左手提鑼、右手拿槌；背對人敲鑼，回頭時眼睛發紅光 ─────
  const BR = R('#40200a #7c4418 #b87430 #e4ac58 #ffe2a0'), GG = R('#6c3c08 #b07818 #e4b030 #ffdc64 #fff6b4'), VD = R('#1c4438 #2f7058 #54a080 #90d0ac');
  function gongman(act, i, d) {
    const p = new Pen(), side = d > 1, back = d === 1, hurt = act === 'hurt' ? 1 - i / 5 : 0, a = i / 16 * TAU, j = hurt * -2.4 * cos(i * 2); let m = 0, sw = act === 'idle' ? sin(a) * 0.4 : 0, eye = act === 'watch' || act === 'shoot' ? 1 : 0; if (act === 'beat') m = [1, 1, 0.2, 0, 0.3, 0.6][i]; if (act === 'beat' && i > 1) sw = [0, 0, 2.4, -1.8, 1.2, -0.6][i];
    o_(p, 0, -2.4, 14, 3.6, IRON, { r: 3 }); o_(p, 0, -5.4, 11.4, 3.2, GOLD, { r: 2.6 }); for (let k = -2; k < 3; k++) p.px(k * 5, -1.4, IRON[4]);
    const gong = () => { const x = side ? 11 + j : (back ? 1 : -1) * -13.4 + j, y = -21 + Math.abs(sw) * 0.2; ln(p, x, y - 9, x + sw * 0.6, y - 5, RD[1]); ln(p, x + 1, y - 9, x + 1 + sw * 0.6, y - 5, RD[2]); o_(p, x + sw, y + 1, side ? 4.4 : 6.6, 7, GG, { r: 3.4 }); o_(p, x + sw, y + 1, side ? 1.6 : 2.6, 2.8, GG, { r: 1.6, b: 0.16 }); }, armL = () => { const s = side ? [j + 2, -28] : [j + (back ? 1 : -1) * -7.4, -28], h = side ? [11 + j, -30] : [(back ? 1 : -1) * -13.2 + j, -30]; c_(p, s[0], s[1], 3, (s[0] + h[0]) / 2, -25.4, 2.6, BR, { r: 2.4 }); c_(p, (s[0] + h[0]) / 2, -25.4, 2.6, h[0], h[1], 2.3, BR, { r: 2.4 }); };
    const armR = () => { const q = back ? 1 : -1, s = side ? [j - 2, -28] : [j + q * 7.4, -28], tx = side ? 7 + j : j + (q > 0 ? 1 : -1) * lerp(2, 11, m), ty = lerp(-21, -33, m), k = [(s[0] + tx) / 2 + (side ? -1 : q * 2), (s[1] + ty) / 2 + 3]; c_(p, s[0], s[1], 3, k[0], k[1], 2.6, BR, { r: 2.4 }); c_(p, k[0], k[1], 2.6, tx, ty, 2.3, BR, { r: 2.4 }); const ex = tx + (side ? 4 : -q * 6 * (1 - m) + q * 2 * m), ey = ty - 5 * m - 2; c_(p, tx, ty, 1.1, ex, ey, 1.1, WD, { r: 1.1 }); o_(p, ex, ey, 2.8, 2.8, RD, { r: 2 }); };
    if (side) { gong(); armL(); } else if (back) { gong(); armL(); armR(); }
    const w = side ? 0.82 : 1; s_(p, [[j - 7.4 * w, -30], [j + 7.4 * w, -30], [j + 8.6 * w, -20], [11.4 * w, -6.6], [-11.4 * w, -6.6], [j - 8.6 * w, -20]], BR, { r: 7 }); for (const x of side ? [-3, 3] : [-5, 0, 5]) ln(p, x * 0.8 + j * 0.5, -17, x * 1.3, -8, BR[1]); h_(p, [[j - 8.4 * w, -19.4], [j, -18.4], [j + 8.4 * w, -19.4]], 1.8, 1.8, VD, { r: 1.6 });
    if (back) { s_(p, [[j - 7, -31], [j + 7, -31], [j + 9.4, -10], [j, -8], [j - 9.4, -10]], VD, { r: 6 }); for (const x of [-4, 0, 4]) ln(p, j + x * 0.7, -26, j + x * 1.2, -11, VD[1]); } else { const s = side ? 3 : 0; o_(p, j + s, -25, 3.4, 3.4, GG, { r: 2.2 }); o_(p, j + s, -25, 1.4, 1.4, VD, { r: 1 }); } for (const q of side ? [0] : [-1, 1]) o_(p, j + q * 8.4, -29.4, 4.2, 3.4, VD, { r: 2.8 });
    const hx = Math.round(j), hy = -39; o_(p, hx, hy, 8, 7.8, BR, { r: 5.4 }); c_(p, hx, hy - 10, 1.4, hx, hy - 13, 1.2, GOLD, { r: 1.2 }); s_(p, [[hx - 1.4, hy - 13], [hx + 1.4, hy - 13], [hx + 4.4 + sw * 0.4, hy - 19], [hx, hy - 21], [hx - 4.4 + sw * 0.4, hy - 19]], RD, { r: 2.6 }); s_(p, [[hx - 9, hy - 1.6], [hx - 7.6, hy - 7], [hx, hy - 10.6], [hx + 7.6, hy - 7], [hx + 9, hy - 1.6], [hx, hy - 3.4]], GG, { r: 5 }); h_(p, [[hx - 9.2, hy - 1.8], [hx, hy - 3.6], [hx + 9.2, hy - 1.8]], 1.4, 1.4, VD, { r: 1.4 });
    if (back) { for (const q of [-1, 0, 1]) ln(p, hx + q * 4, hy + 1, hx + q * 4.6, hy + 6.4, BR[1]); } else {
      const s = side ? 3 : 0; for (const q of side ? [0.6] : [-1, 1]) { const x = hx + s + q * 3.4 - (q > 0 ? 0 : 1); if (hurt) X2(p, Math.round(x), hy + 1, q > 0 ? -1 : 1); else if (eye) { o_(p, Math.round(x) + 0.5, hy + 1, 2.6, 2.2, flat('#ff3820'), { r: 1, edge: 0 }); p.px(x, hy + 1, '#fff0c0'); p.px(x + 1, hy + 1, '#ffc060'); for (let k = -3; k < 4; k++) p.px(x + k, hy - 2 + Math.round((q > 0 ? 1 : -1) * -k * 0.35), BR[0]); } else for (let k = -2; k < 3; k++) p.px(x + k, hy + 1, BR[0]); }
      for (const q of side ? [1] : [-1, 1]) h_(p, [[hx + s + q * 0.6, hy + 4.4], [hx + s + q * 4.6, hy + 5.6]], 0.9, 0.7, VD, { r: 0.8 });
    }
    if (side) armR(); else if (!back) { armL(); gong(); armR(); }
    return p;
  }
  const line = (c, e, x, y, t) => { // 回頭的時候：眼睛發紅光；看得到人就有一條細細的紅線指過去
    if (e.state === 'beat' && e.beats < 3 && e.st < 0.4) { const k = e.st / 0.4; c.strokeStyle = 'rgba(255,236,170,' + (0.55 * (1 - k)) + ')'; c.lineWidth = 1; for (const r of [6 + k * 12, 1 + k * 12]) { c.beginPath(); c.arc(x + [-6, 6, -2, 5][e.face || 0], y - 11, r, 0, 6.3); c.stroke(); } } // 敲鑼：一圈淡淡的聲音
    if (e.state !== 'watch' && e.state !== 'shoot') return; const s = G.st, p = s && s.p, k = 0.5 + 0.5 * sin(t * 16); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - 19, 1, x, y - 19, 13); g.addColorStop(0, 'rgba(255,70,40,' + (0.5 + 0.2 * k) + ')'); g.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = g; c.fillRect(x - 14, y - 33, 28, 28); c.restore();
    if (!e.see || !p) return; const dx = (p.x - e.x) * G.K, dy = (p.y - 7 - e.y) * G.K + 19, d = Math.hypot(dx, dy) || 1; c.fillStyle = 'rgba(255,80,50,' + (0.35 + 0.35 * k) + ')'; for (let q = 14; q < d - 8; q += 6) c.fillRect(Math.round(x + dx * q / d), Math.round(y - 19 + dy * q / d), 1.5, 1.5);
  };
  def('gongman', { draw: gongman, acts: ['idle', 'beat', 'watch', 'shoot', 'hurt', 'die'], n: { beat: [6, 16], watch: [2, 4], shoot: [2, 8] }, once: ['beat'], dirs: 4, die: 'break', g: 8, col: [255, 220, 150], post: line, dir: e => e.face || 0, act: (e, t, s) => { if (e.beats < s.bt) s.bg = t; s.bt = e.beats; return e.state === 'watch' ? 'watch' : e.state === 'shoot' ? 'shoot' : t - (s.bg || -9) < 0.36 ? 'beat' : 'idle'; } });
})();
