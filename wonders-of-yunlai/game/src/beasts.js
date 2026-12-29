// 妖怪的畫法：用主角的骨架畫筆（monkey.js 的 G.rig）畫，手腳、尾巴、耳朵各自會動。這一支是共用工具，加上河童、弓箭手、雪狼崽、鬼魂；其他的在 beasts1～4.js，魔王在 bosses1、2.js
// 圖由 beastload.js 在背景先畫好；G.drawSrc 是每一支畫法的程式，背景執行緒跑的就是同一份，所以這幾支裡畫圖的部分不能用到畫面或遊戲狀態
// G.beasts.get(誰, 動作, 第幾格, 方向 0下 1上 2左 3右) 回傳 { im 圖, at 腳底在圖上的位置 }；圖自己打好光
(G.drawSrc[1] = function () {
  const { Pen, TAU, R, lerp, clamp, dim, ik, spike } = G.rig, sin = Math.sin, cos = Math.cos, DK = '#1e1220';
  const ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) * (1 - k), h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  // 一隻腳走一輪：踩地往後 → 抬起往前。x 以步幅、y 以抬腳高度為單位
  const foot = t => { t = ((t % 1) + 1) % 1; if (t < 0.55) return [1 - 2 * t / 0.55, 0, 0]; const u = (t - 0.55) / 0.45; return [-cos(u * Math.PI), -sin(u * Math.PI), (0.5 - u) * 1.1]; };
  const EY = { K: DK, W: '#ffffff', M: '#8a2c34', R: '#e2706a', T: '#fffaf0', Y: '#ffe24a', B: '#3aa0ea', C: '#9ce0ff' };
  // 倒下以後：從下往上碎成亮點飄散（k＝0～1）
  function crumble(p, k, col) { if (k <= 0) return p; const W = p.W, H = p.H, c = p.c, n = c.slice(); for (let i = 0; i < c.length; i++) if (c[i]) { const x = i % W, y = (i - x) / W, r = h2(x >> 1, y >> 1); if (r < k * 1.25 - 0.05) { n[i] = null; if (r > k * 1.25 - 0.22 && h2(x, y) < 0.3) { const yy = y - Math.round(4 + k * 14 * h2(y, x)); if (yy > 0) { const j = yy * W + x; if (!c[j]) { n[j] = col.slice(); p.grow(x, yy); } } } } } p.c = n; return p; }
  const puff = (p, x, y, r, k) => { if (k <= 0 || k >= 1) return; const q = r * (0.5 + k * 0.7); p.begin().ell(x, y - k * 5, q, q * 0.86); if (k > 0.45) { p.L = p.L.filter(i => { const on = h2(i % p.W >> 1, i / p.W >> 1) > (k - 0.45) * 1.7; if (!on) p.m[i] = 0; return on; }); } p.fill(SMOKE, { r: q, b: 0.05 }); };
  const SMOKE = R('#8c88a4 #b4b2c8 #d8d8e6 #f0f0f8 #ffffff');
  const X2 = (p, x, y, q) => [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0], [1, 3], [0, 4], [3, 3], [4, 4]].filter(v => q > 0 ? v[0] >= v[1] - 1 && v[1] !== 0 || v[1] === 0 && v[0] === 0 || v[1] >= 3 && v[0] <= 1 : 1).length && [['K....', '.KK..', '...KK', '.KK..', 'K....']].forEach(r => p.stamp(x - 2, y - 2, r, EY, q < 0)); // 閉緊的眼睛 > <

  // ═════ 河童：綠皮膚、頭頂水盤、龜殼、鳥嘴 ═════
  const K = { skin: R('#1e5030 #357c38 #5aac4c #8cd068 #c0f094'), hair: R('#0e2c26 #1a463a #2c6852 #44907a #70b8a0'), dish: R('#8a96a8 #b8c4d0 #e0e8ee #f6fafc #ffffff'), beak: R('#8a4a10 #c87c1c #f0b430 #ffd860 #fff2a8'), belly: R('#b09050 #d8bc7c #f2e2ac #fcf4d0 #ffffff'), shell: R('#4a3018 #6e4c26 #94703c #bc9858 #dcc080'), web: R('#8a4c10 #c47820 #eca434 #fcc85c #ffe49c'), wat: ['#5cc4ec', '#a4e8fc', '#ffffff'] };
  function kPose(act, i) {
    const P = { up: 0, lean: 0, hx: 0, hdx: 0, hdy: 0, near: [-1.6, 0, 0], far: [1.6, 0, 0], aN: 0.15, aF: -0.15, spread: 0, sway: 0, slosh: 0, eye: '' };
    if (act === 'idle') { const a = i / 16 * TAU; P.up = sin(a) * 0.7; P.hdy = -sin(a - 0.7) * 0.5; P.aN += sin(a - 0.5) * 0.08; P.aF += sin(a - 0.5) * 0.08; P.slosh = sin(a); P.eye = i === 11 ? 'shut' : ''; }
    else if (act === 'walk') { const t = i / 12, f = foot(t), g = foot(t + 0.5); P.near = [f[0] * 5, f[1] * 3.4, f[2]]; P.far = [g[0] * 5, g[1] * 3.4, g[2]]; P.up = Math.abs(sin(t * TAU)) * 1.3 - 0.4; P.hdy = -Math.abs(sin(t * TAU - 0.5)) * 0.7; P.sway = sin(t * TAU) * 1.5; P.aN = sin(t * TAU + 1.4) * 0.6; P.aF = -P.aN; P.lean = 0.7; P.slosh = sin(t * TAU * 2 - 1); }
    else if (act === 'wind') { const k = out(Math.min(1, i / 4)), j = i > 3 ? (i % 2 ? 0.6 : -0.6) : 0; P.up = -2.6 * k; P.hdy = 2.8 * k; P.hdx = 2.6 * k + j; P.lean = -2 * k; P.hx = -1.6 * k + j; P.aN = -1.1 * k; P.aF = -0.9 * k; P.near = [-2, 0, 0]; P.far = [3.4, 0, 0]; P.spread = 1.6 * k; P.slosh = j * 2; P.eye = 'mad'; }
    else if (act === 'dash') { const t = i / 8, f = foot(t), g = foot(t + 0.5); P.near = [f[0] * 7.4 - 2, f[1] * 4.6, f[2] * 1.3]; P.far = [g[0] * 7.4 - 2, g[1] * 4.6, g[2] * 1.3]; P.up = -1.4 + Math.abs(sin(t * TAU)) * 1.4; P.lean = 5; P.hdx = 5; P.hdy = 4.6; P.aN = -1.5 + sin(t * TAU) * 0.16; P.aF = -1.3 - sin(t * TAU) * 0.16; P.slosh = -2.4; P.eye = 'mad'; P.fast = t; }
    else if (act === 'hurt') { const k = 1 - i / 5; P.lean = -3.4 * k; P.hdx = -3 * k; P.hdy = -1 * k; P.up = 1.6 * k; P.aN = 1.7 * k; P.aF = 2.1 * k; P.near = [3.6 * k, -2.4 * k, -0.4 * k]; P.far = [-2, 0, 0]; P.spread = 1.6 * k; P.slosh = 3 * k; P.splash = i; P.eye = 'ouch'; }
    return P;
  }
  const kEye = (p, x, y, e, q, side) => { x = Math.round(x); y = Math.round(y); if (e === 'ouch') return X2(p, x, y, q); if (e === 'shut') { for (let k = -2; k < 3; k++) p.px(x + k, y + 1, DK); return; } p.begin().ell(x + 0.5, y + 0.5, side ? 2.2 : 2.7, 3.3).fill([[30, 18, 32]], { r: 2, edge: 0 }); p.px(x - 1, y - 2, '#ffffff'); p.px(x, y - 2, '#ffffff'); p.px(x - 1, y - 1, '#ffffff'); p.px(x + 1, y + 2, '#8a9ab0'); if (e === 'mad') for (let k = -3; k < 4; k++) for (const v of [0, 1]) p.px(x + k, y - 4 + v + (q > 0 ? (k > 0 ? 1 : 0) : (k < 0 ? 1 : 0)) + (q * k > 2 ? 1 : 0), DK); };
  const kDish = (p, cx, y, P, w) => { p.begin().ell(cx, y, w, 2.9).fill(K.dish, { r: 2.4 }); p.begin().ell(cx + 0.3, y - 0.3, w - 2.6, 1.5).fill(K.wat.map(G.rgb), { r: 1.6, edge: 0 }); const s = P.slosh; for (let k = -1; k < 2; k++) p.px(cx + s * 1.3 + k, y - 1 - (Math.abs(s) > 1.4 ? 1 : 0), '#ffffff'); if (P.splash != null) for (let n = 0; n < 6; n++) { const u = P.splash / 5, a = -1.57 + (n - 2.5) * 0.5; p.px(cx + cos(a) * (4 + u * 12), y - 3 + sin(a) * (4 + u * 11) + u * u * 12, n % 2 ? '#a4e8fc' : '#5cc4ec'); p.px(cx + cos(a) * (4 + u * 12), y - 4 + sin(a) * (4 + u * 11) + u * u * 12, '#ffffff'); } };
  function kappa(act, i, d) {
    const p = new Pen(); if (act === 'die') return kappaDie(p, i, d);
    const P = kPose(act, i), side = d > 1, hy = -8.6 - P.up, F = C => dim(C, 0.82);
    if (side) {
      const bx = P.hx + P.lean * 0.4, by = hy - 6, hx = bx + 1.6 + P.hdx, hyy = hy - 21.6 + P.hdy, sh = by - 3.2;
      const leg = (f, C, o) => { const [k, a] = ik(P.hx + o, hy, f[0] + o, -2.6 + f[1], 4.6, 4.4, 1), c = cos(f[2]), s = sin(f[2]); p.begin().cap(P.hx + o, hy, 3.4, k[0], k[1], 3).cap(k[0], k[1], 3, a[0], a[1], 2.5).fill(C(K.skin), { r: 3 }); p.begin().cap(a[0] - c, a[1] + 1.4 - s, 1.5, a[0] + c * 5, a[1] + 1.5 + s * 5, 1.5).fill(C(K.web), { r: 1.7, b: 0.06 }); };
      const arm = (g, C, o) => { const ex = bx + o + sin(g) * 5.4, ey = sh + cos(g) * 5.4, f = g + 0.5, ax = ex + sin(f) * 4.8, ay = ey + cos(f) * 4.8; p.begin().cap(bx + o, sh, 2.7, ex, ey, 2.4).cap(ex, ey, 2.4, ax, ay, 2.2).ell(ax, ay, 2.7, 2.5).fill(C(K.skin), { r: 2.6, b: 0.03 }); for (const v of [-1, 0.4]) p.px(ax + 1.4 + v, ay + 1.6, C(K.skin)[1]); };
      if (P.fast != null) for (let n = 0; n < 3; n++) { const u = (P.fast + n / 3) % 1; puff(p, -11 - u * 9, -2 - n, 3.2, 0.1 + u * 0.8); }
      arm(P.aF, F, 2.4); leg(P.far, F, 1.2);
      p.begin().ell(bx - 5.2, by - 0.6, 7.4, 10, 0.12).fill(K.shell, { r: 6 }); for (const v of [-5, 0.4, 5.4]) for (let k = 0; k < 7; k++) p.px(bx - 12 + k + Math.abs(v) * 0.24, by - 0.6 + v, K.shell[1]);
      p.begin().ell(bx + 0.6, by, 8.2, 9.2, P.lean * 0.05).fill(K.skin, { r: 7 }); p.begin().ell(bx + 5, by + 0.8, 4.2, 7, P.lean * 0.04).fill(K.belly, { r: 4, edge: 0.75 }); for (const v of [-2.4, 1, 4.4]) for (let k = 0; k < 6; k++) p.px(bx + 3 + k, by + v, K.belly[1]);
      leg(P.near, C => C, -0.8);
      const cx = Math.round(hx), cy = Math.round(hyy); p.begin().ell(cx, cy, 12.2, 11.4).fill(K.skin, { r: 7.4 });
      p.begin().poly([[cx + 7.6, cy + 2], [cx + 12, cy + 2.4], [cx + 16.4, cy + 5.2], [cx + 15.4, cy + 6.6], [cx + 11, cy + (act === 'dash' || act === 'hurt' ? 9.6 : 8)], [cx + 7, cy + 8]], true).fill(K.beak, { r: 3 }); for (let k = 0; k < 8; k++) p.px(cx + 8 + k, cy + 5.6 + (k < 3 ? 0.6 : 0), K.beak[0]); p.px(cx + 12, cy + 3.6, K.beak[0]);
      const e = P.eye; kEye(p, cx + 5, cy + 0.6, e, 1, 1); for (let k = 0; k < 3; k++) p.px(cx + 1 + k, cy + 5, '#f0988c');
      const wb = P.slosh * 0.3; p.begin().ell(cx - 0.6, cy - 6.6, 12, 4.4); for (let k = -3; k < 4; k++) p.poly([[cx + k * 3.6 - 2.2, cy - 4], [cx + k * 3.6 + 2.2, cy - 4], [cx + k * 3.6 - 0.6 + wb, cy + (k < 0 ? 2.6 : -2.4)]]); p.fill(K.hair, { r: 4 }); kDish(p, cx - 0.4, cy - 9, P, 9);
      arm(P.aN, C => C, -1.6); return p;
    }
    // 正面、背面
    const back = d === 1, sx = P.sway, bx = sx * 0.5 + (act === 'wind' ? P.hx * 0.3 : 0), by = hy - 5.8, dep = act === 'dash' ? 1 : 0;
    const leg = (q, f) => { const lx = q * (5 + P.spread), y = -2.6 + f[1] * 0.9 + (back ? -1 : 1) * f[0] * 0.24; p.begin().cap(bx + lx * 0.9, hy, 3.6, lx, y, 2.9).fill(K.skin, { r: 3 }); p.begin().ell(lx + q * 0.8, y + 1.7, 4.4, 1.9).fill(K.web, { r: 1.8, b: 0.06 }); for (const v of [-1.6, 1.4]) p.px(lx + q * 0.8 + v, y + 2.8, K.web[1]); };
    const arm = (q, g) => { const s = by - 3.6, w = act === 'hurt' ? 1.5 : act === 'wind' ? -0.1 : 0, r = act === 'hurt' ? clamp(g, 0, 2.2) : 0, ex = bx + q * (9 + 3.6 + w), ey = s + (r ? 4 - r * 4.6 : 4) - Math.abs(g) * 0.5, ax = ex + q * (r ? 2.4 : -0.6 - g * 0.4), ay = ey + (r ? 3 - r * 4 : 5) - g * (back ? -1 : 1) * 1.4; p.begin().cap(bx + q * 8, s, 2.8, ex, ey, 2.6).cap(ex, ey, 2.6, ax, ay, 2.3).ell(ax, ay, 2.9, 2.7).fill(K.skin, { r: 2.7, b: 0.03 }); };
    const shell = big => { p.begin().ell(bx, by - 0.4, big ? 12.4 : 14, big ? 11 : 10).fill(K.shell, { r: 8 }); if (big) { for (const [a, b] of [[0, 0]]) for (let n = 0; n < 6; n++) { const u = n / 6 * TAU + 0.52, v = (n + 1) / 6 * TAU + 0.52, X = t => bx + cos(t) * 5.6, Y = t => by - 0.4 + sin(t) * 4.8; for (let k = 0; k <= 8; k++) p.px(lerp(X(u), X(v), k / 8), lerp(Y(u), Y(v), k / 8), K.shell[1]); for (let k = 0; k < 5; k++) p.px(X(u) + cos(u) * k, Y(u) + sin(u) * k * 0.9, K.shell[1]); } } };
    const HY = Math.round(hy - 21 + P.hdy + dep * 2.6), cx = Math.round(bx + sx * 0.45 + (act === 'wind' ? P.hx * 0.5 : 0)), head = () => {
      p.begin().ell(cx, HY, 13, 11.6).fill(K.skin, { r: 7.6 });
      if (back) { p.begin().ell(cx, HY - 3.4, 13, 8.4); for (let k = -3; k < 4; k++) p.poly([[cx + k * 3.7 - 2.4, HY + 2], [cx + k * 3.7 + 2.4, HY + 2], [cx + k * 3.7 + sx * 0.3, HY + 8 - Math.abs(k) * 0.9]]); p.fill(K.hair, { r: 5 }); kDish(p, cx, HY - 9.2, P, 9.2); return; }
      const m = act === 'hurt' || act === 'dash'; p.begin().ell(cx, HY + 5.6, 5.8, m ? 3.9 : 3.1).fill(K.beak, { r: 3 }); if (m) p.begin().ell(cx, HY + 6.6, 3.6, 1.7).fill([[122, 40, 44]], { r: 2, edge: 0 }); else for (let k = -4; k < 5; k++) p.px(cx + k, HY + 5.8 + (Math.abs(k) > 2 ? -0.6 : 0), K.beak[0]); p.px(cx - 1, HY + 3.6, K.beak[1]); p.px(cx + 1, HY + 3.6, K.beak[1]);
      for (const q of [-1, 1]) { kEye(p, cx + q * 6 - (q > 0 ? 0 : 1) + 0.5, HY, P.eye, -q); for (let k = 0; k < 3; k++) p.px(cx + q * 9 - q * k, HY + 5, '#f0988c'); }
      p.begin().ell(cx, HY - 6.8, 12.6, 4.4); for (let k = -3; k < 4; k++) p.poly([[cx + k * 3.6 - 2.2, HY - 4], [cx + k * 3.6 + 2.2, HY - 4], [cx + k * 3.6 + sx * 0.2, HY + (Math.abs(k) > 2 ? 1.6 : -2.4)]]); p.fill(K.hair, { r: 4 }); kDish(p, cx, HY - 9.2, P, 9.2);
    };
    if (!back) shell(false); leg(-1, P.near); leg(1, P.far); if (back) { arm(-1, P.aN); arm(1, P.aF); }
    p.begin().ell(bx, by, 10.4, 9).fill(K.skin, { r: 7.4 }); if (back) shell(true); else { p.begin().ell(bx, by + 0.8, 6.6, 7).fill(K.belly, { r: 5, edge: 0.75 }); for (const v of [-2.6, 1, 4.6]) for (let k = -4; k < 5; k++) p.px(bx + k, by + v + (Math.abs(k) > 2 ? -0.5 : 0), K.belly[1]); arm(-1, P.aN); arm(1, P.aF); } head(); return p;
  }
  function kappaDie(p, i, d) { // 翻過去四腳朝天，殼在下面晃兩下，再碎成亮點
    if (i < 3) { const P = kappa('hurt', 0, d); return P; }
    const t = i - 3, r = sin(t * 1.5) * Math.max(0, 1 - t / 7) * 2.4, y = -7 - (t < 2 ? (2 - t) * 4 : 0), leg = (q, l) => { const a = -1.57 + q * 0.5 + sin(t * 1.9 + q * 2) * 0.28, x0 = 4 * q + 5 + r, y0 = y - 4, x1 = x0 + cos(a) * l, y1 = y0 + sin(a) * l; p.begin().cap(x0, y0, 3, x1, y1, 2.4).fill(K.skin, { r: 3 }); p.begin().ell(x1 + 1, y1 - 1.6, 2, 3.6, 0.3).fill(K.web, { r: 1.8 }); };
    p.begin().ell(r * 0.4, y + 1.4, 13, 7).fill(K.shell, { r: 6 }); for (const v of [-7, 0, 7]) for (let k = 0; k < 5; k++) p.px(v + r * 0.4, y + 3 + k, K.shell[1]); p.begin().ell(r, y - 3, 11.4, 5.4).fill(K.skin, { r: 5 }); p.begin().ell(r + 0.6, y - 5, 7.4, 3.6).fill(K.belly, { r: 3.4, edge: 0.75 }); leg(-1, 7); leg(1, 7);
    const hx = Math.round(-14 + r), hy = Math.round(y - 4); p.begin().ell(hx, hy, 11, 10.4).fill(K.skin, { r: 7 }); p.begin().ell(hx - 7, hy - 2, 5, 9, 0.2).fill(K.hair, { r: 4 }); p.begin().ell(hx - 11, hy - 2, 2.4, 7, 0.2).fill(K.dish, { r: 2.2 }); p.begin().ell(hx + 6, hy + 0.6, 4, 4.4).fill(K.beak, { r: 3 }); for (const q of [-1, 1]) X2(p, hx, hy - 1 + q * 5, 1);
    return crumble(p, (t - 5) / 6, [220, 250, 200]);
  }

  // ═════ 弓箭手（紅鬼）：紅皮膚、兩支角、黑亂髮、藍短衣金腰帶、弓在左手、右手拉弦 ═════
  const A = { skin: R('#6a1a1e #a03028 #d45040 #f07c60 #ffb090'), hair: R('#120a12 #261822 #40303a #64505c #8c7884'), horn: R('#8a6c3c #c4a468 #f0dca8 #fff2d0 #ffffff'), tunic: R('#1a2a60 #2c4690 #4668c0 #7094e4 #a8c8ff'), belt: R('#8a5410 #c48820 #f0bc3c #ffe070 #fff6b8'), pants: R('#1c1420 #30242e #4a3a44 #6c5a62 #90808a'), wood: R('#44240e #6c3e1c #986030 #c48c50 #e4b880'), quiver: R('#3a1c14 #5c3020 #824c30 #a87048 #cc9868') };
  function aPose(act, i) { // hB＝拿弓的手、hS＝拉弦的手（對肩膀的位置）、draw＝弦拉開多少、aim＝弓立起來多少
    const P = { up: 0, lean: 0, hdx: 0, hdy: 0, near: [-2.2, 0, 0], far: [2.2, 0, 0], hB: [6, 9], hS: [-1, 9.6], draw: 0, aim: 0, arrow: 0, sway: 0, wind: 0, eye: '' };
    if (act === 'idle') { const a = i / 16 * TAU; P.up = sin(a) * 0.6; P.hdy = -sin(a - 0.7) * 0.5; P.hB[1] += sin(a - 0.5) * 0.4; P.hS[1] += sin(a - 0.6) * 0.4; P.wind = sin(a) * 0.5; P.eye = i === 9 ? 'shut' : ''; }
    else if (act === 'walk') { const t = i / 12, f = foot(t), g = foot(t + 0.5), s = sin(t * TAU + 1.4); P.near = [f[0] * 5.4, f[1] * 3.6, f[2]]; P.far = [g[0] * 5.4, g[1] * 3.6, g[2]]; P.up = Math.abs(sin(t * TAU)) * 1.2 - 0.3; P.hdy = -Math.abs(sin(t * TAU - 0.5)) * 0.6; P.sway = sin(t * TAU) * 1; P.hS = [s * 4.4, 9 - Math.abs(s)]; P.hB = [6 - s * 1.4, 8.6]; P.lean = 0.6; P.wind = -1 + sin(t * TAU * 2) * 0.6; }
    else if (act === 'wind') { const k = ease(Math.min(1, i / 3)), q = out(clamp((i - 2) / 4, 0, 1)), j = i > 5 ? (i % 2 ? 0.3 : -0.3) : 0; P.aim = k; P.draw = q; P.arrow = i > 1 ? 1 : 0; P.hB = [lerp(6, 14.4, k), lerp(9, 0.6, k)]; P.hS = [lerp(lerp(-1, 8, k), -3.4, q) + j, lerp(9.6, 0.8, k)]; P.lean = -1.2 * q; P.hdx = 0.8 * k; P.near = [-4.6 * k - 1, 0, 0]; P.far = [4 * k + 1, 0, 0]; P.up = -1 * q; P.eye = 'aim'; }
    else if (act === 'atk') { const k = i / 6; P.aim = 1 - ease(clamp((k - 0.55) / 0.45, 0, 1)); P.twang = Math.max(0, 1 - i / 3) * (i % 2 ? -1 : 1); P.hB = [lerp(15, 6, 1 - P.aim), lerp(0.4, 9, 1 - P.aim)]; P.hS = [lerp(-7.4, -1, out(k)), lerp(1.2, 9.6, k * k)]; P.lean = 1.2 * (1 - k); P.near = [lerp(-5.6, -2.2, k), 0, 0]; P.far = [lerp(5, 2.2, k), 0, 0]; P.wind = 1.4 * (1 - k); P.eye = 'aim'; }
    else if (act === 'hurt') { const k = 1 - i / 5; P.lean = -3 * k; P.hdx = -2.6 * k; P.up = 1.4 * k; P.hB = [lerp(6, 10, k), lerp(9, -3, k)]; P.hS = [lerp(-1, 7, k), lerp(9.6, -5, k)]; P.near = [3.4 * k, -2.4 * k, -0.3]; P.far = [-2, 0, 0]; P.aim = k * 0.4; P.wind = 2 * k; P.eye = 'ouch'; }
    return P;
  }
  const aEye = (p, x, y, e, q) => { x = Math.round(x); y = Math.round(y); if (e === 'ouch') return X2(p, x, y, q); if (e === 'shut') { for (let k = -2; k < 3; k++) p.px(x + k, y + 1, DK); return; } p.stamp(x - 2, y - 2, e === 'aim' ? ['.....', 'KKK..', 'YYKKK', 'YKKYY', '.YYY.'] : ['KKK..', 'YYKKK', 'YWKYY', 'YYKYY', '.YYY.'], EY, q < 0); };
  function bow(p, x, y, a, P, sx, sy, front) { // 弓：中心 (x,y)、朝 a 方向；弦拉到手 (sx,sy)
    const L = 17, dr = P.draw, bend = 4.6 + dr * 2, u = [cos(a), sin(a)], v = [-sin(a), cos(a)], pt = (k, b) => [x + v[0] * k * (L - dr * 2) - u[0] * b, y + v[1] * k * (L - dr * 2) - u[1] * b], Q = [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map(k => pt(k, bend * k * k)); const T = [Q[0], Q[6]], M = dr > 0.05 ? [sx, sy] : [lerp(T[0][0], T[1][0], 0.5) + (P.twang || 0) * u[0] * 3, lerp(T[0][1], T[1][1], 0.5) + (P.twang || 0) * u[1] * 3];
    for (const t of T) for (let k = 0; k <= 22; k++) p.px(lerp(t[0], M[0], k / 22), lerp(t[1], M[1], k / 22), '#f4f0e4'); p.begin().chain(Q.slice(0, 4), 1, 1.7).chain(Q.slice(3), 1.7, 1).fill(A.wood, { r: 1.8, b: 0.1 }); for (const t of T) p.begin().ell(t[0], t[1], 1.4, 1.4).fill(A.belt, { r: 1.4 });
    if (P.arrow) { const e = [x + u[0] * 6, y + u[1] * 6]; for (let k = 0; k <= 24; k++) p.px(lerp(M[0], e[0], k / 24), lerp(M[1], e[1], k / 24), '#caa070'); p.begin().poly([[e[0] + u[0] * 4.6, e[1] + u[1] * 4.6], [e[0] + v[0] * 2.2, e[1] + v[1] * 2.2], [e[0] - v[0] * 2.2, e[1] - v[1] * 2.2]]).fill(K.dish, { r: 2 }); for (const q of [-1, 1]) for (let k = 0; k < 4; k++) p.px(M[0] + u[0] * k + v[0] * q, M[1] + u[1] * k + v[1] * q, '#ffffff'); }
  }
  function aHead(p, cx, cy, P, d) { // 頭：半徑約 12
    const w = P.wind, tuft = L => L.forEach(q => spike(p, cx + q[0], cy + q[1], q[2], cx + q[3] + w * (q[5] || 1) * (d > 1 ? -1 : 1), cy + q[4], A.hair, { b: 0.04 })), horn = (x, y, a, b) => p.begin().chain([[cx + x, cy + y], [cx + lerp(x, a, 0.5), cy + lerp(y, b, 0.5) - 0.6], [cx + a, cy + b]], 2.1, 0.8).fill(A.horn, { r: 2, b: 0.04 });
    if (d > 1) {
      tuft([[-7, 2, 4.4, -16, 7.4], [-9, -3, 4.6, -18, 0], [-7, -7, 4.8, -15, -9.6], [-3, -9, 4.4, -8, -15]]); p.begin().ell(cx - 2.2, cy - 1.4, 10.6, 10.8).fill(A.hair, { r: 7 });
      p.begin().poly([[cx - 1, cy - 7], [cx + 8, cy - 6.4], [cx + 10.6, cy - 1.4], [cx + 10.4, cy + 1.2], [cx + 13, cy + 3], [cx + 10.6, cy + 4.6], [cx + 10, cy + 7.6], [cx + 6.6, cy + 10.4], [cx + 1, cy + 10], [cx - 4, cy + 6], [cx - 3, cy - 4]], true).fill(A.skin, { r: 5, b: 0.06 });
      aEye(p, cx + 6, cy - 0.4, P.eye, 1); for (let k = 0; k < 6; k++) for (const v of [0, 1]) p.px(cx + 3 + k, cy - 4.6 + k * 0.4 + v, A.hair[1]); for (let k = 0; k < 6; k++) p.px(cx + 5 + k, cy + 6.6, DK); for (const v of [0, 1, 2]) p.px(cx + 8, cy + 6 - v, '#fffaf0'); p.px(cx + 9, cy + 5.6, '#fffaf0'); p.begin().ell(cx - 2.4, cy + 2.4, 2, 2.6).fill(A.skin, { r: 2, b: 0.06 });
      p.begin().poly([[cx - 9, cy - 5], [cx - 4, cy - 11.4], [cx + 5, cy - 11], [cx + 9.6, cy - 6], [cx + 7, cy - 6.6], [cx + 5, cy - 3.6], [cx + 3, cy - 6.4], [cx, cy - 2.4], [cx - 2, cy - 4.4], [cx - 5, cy + 1]]).fill(A.hair, { r: 4 }); horn(1.4, -9.6, 4, -18.4); horn(-4, -9.6, -5.6, -18); return;
    }
    tuft([[-8, -2, 4.4, -16.4, -3], [8, -2, 4.4, 16.4, -3], [-8, 3, 4, -14.4, 7], [8, 3, 4, 14.4, 7], [-6, -8, 4.6, -12.4, -13], [6, -8, 4.6, 12.4, -13], [0, -9, 4.8, 1, -16.4]]);
    if (d === 1) { p.begin().ell(cx, cy - 1, 11.8, 11.4).fill(A.hair, { r: 7 }); tuft([[-5, 5, 4, -6.4, 12], [0, 6, 4, 0.4, 13], [5, 5, 4, 6.4, 12]]); for (const q of [-6, -2, 2, 6]) for (let k = 0; k < 10; k++) p.px(cx + q, cy - 3 + k, A.hair[0]); horn(-5, -9.6, -7, -18.4); horn(5, -9.6, 7, -18.4); return; }
    p.begin().ell(cx, cy - 1.4, 11.4, 11).fill(A.hair, { r: 6 }); p.begin().poly([[cx - 10, cy - 5], [cx - 10.4, cy + 2], [cx - 7.6, cy + 8], [cx, cy + 10.8], [cx + 7.6, cy + 8], [cx + 10.4, cy + 2], [cx + 10, cy - 5]], true).fill(A.skin, { r: 5, b: 0.06 });
    for (const q of [-1, 1]) { aEye(p, cx + q * 5 + (q > 0 ? 0 : -1) + 0.5, cy - 0.4, P.eye, -q); for (let k = 0; k < 6; k++) for (const v of [0, 1]) p.px(cx + q * (2.4 + k), cy - 3.4 - k * 0.4 + v, A.hair[1]); for (const v of [0, 1, 2]) p.px(cx + q * 4, cy + 6.4 - v, '#fffaf0'); p.px(cx + q * 3, cy + 6, '#fffaf0'); p.px(cx + q, cy + 3, A.skin[1]); } for (let k = -4; k < 5; k++) p.px(cx + k, cy + 7, DK);
    p.begin().poly([[cx - 10.8, cy + 1], [cx - 10.6, cy - 6], [cx - 5, cy - 12], [cx + 5, cy - 12], [cx + 10.6, cy - 6], [cx + 10.8, cy + 1], [cx + 8, cy - 5], [cx + 5, cy - 3.4], [cx + 2.4, cy - 6.6], [cx, cy - 3.6], [cx - 2.4, cy - 6.6], [cx - 5, cy - 3.4], [cx - 8, cy - 5]]).fill(A.hair, { r: 4 }); horn(-4.6, -9, -6.6, -18); horn(4.6, -9, 6.6, -18);
  }
  function archer(act, i, d) {
    const p = new Pen(), F = C => dim(C, 0.82), side = d > 1, die = act === 'die'; if (die && i < 3) act = 'hurt', i = 0;
    if (die && act === 'die') { // 往後坐倒、弓掉在旁邊，再碎掉
      const t = i - 3, y = -(t < 2 ? (2 - t) * 3 : 0), r = sin(t * 1.6) * Math.max(0, 1 - t / 6); p.begin().ell(-2, -6 + y, 9.6, 7).fill(A.tunic, { r: 6 }); for (const [x, C] of [[5, F(A.pants)], [3, A.pants]]) p.begin().cap(0, -4 + y, 3.4, x + 8, -3 + y, 2.8).ell(x + 10, -4.4 + y, 2.4, 3.6).fill(C, { r: 3 }); p.begin().chain([[-10, -5 + y], [7, -5 + y]], 1.6, 1.6).fill(A.belt, { r: 1.6 });
      aHead(p, Math.round(-4 + r), Math.round(-20 + y + r * 0.6), { wind: r * 2, eye: 'ouch' }, 3); p.begin().cap(-6, -11 + y, 2.8, -11, -3 + y, 2.4).ell(-11.4, -2.6 + y, 2.8, 2.6).fill(A.skin, { r: 2.6 }); p.begin().chain([[14, -2], [20, -4], [26, -4], [32, -2]], 1, 1).fill(A.wood, { r: 1.4 }); for (let k = 14; k < 33; k++) p.px(k, -1, '#f4f0e4'); return crumble(p, (t - 4) / 6, [255, 190, 150]);
    }
    const P = aPose(act, i), nl = d === 2, hy = -9 - P.up;
    if (side) {
      const bx = P.lean * 0.4, ty = hy - 13, sx = bx + P.lean * 0.4, sh = ty + 3.4, r = 8;
      const leg = (f, C, o) => { const [k, a] = ik(o, hy, f[0] + o * 0.4, -2.8 + f[1], 4.8, 4.6, 1), c = cos(f[2]), s = sin(f[2]); p.begin().cap(o, hy, 3.6, k[0], k[1], 3.1).cap(k[0], k[1], 3.1, a[0], a[1], 2.6).fill(C(A.pants), { r: 3 }); p.begin().cap(a[0] - c * 0.6, a[1] + 1.2 - s, 1.7, a[0] + c * 4, a[1] + 1.4 + s * 4, 1.6).fill(C(A.hair), { r: 1.8, b: 0.16 }); };
      const arm = (h, C, o) => { const [e, a] = ik(sx + o, sh, sx + o + h[0], sh + h[1], 7.6, 7.4, 1); p.begin().cap(e[0], e[1], 2.6, a[0], a[1], 2.3).ell(a[0], a[1], 2.8, 2.7).fill(C(A.skin), { r: 2.6, b: 0.04 }); p.begin().cap(sx + o, sh, 3.4, lerp(sx + o, e[0], 0.75), lerp(sh, e[1], 0.75), 3.1).fill(C(A.tunic), { r: 3, edge: 0.7 }); return a; };
      const S = [sx + (nl ? -0.6 : 0.6) + P.hS[0] + 0, sh + P.hS[1]], doBow = o => { const B = ik(sx + o, sh, sx + o + P.hB[0], sh + P.hB[1], 7.6, 7.4, 1)[1], a = lerp(0.95, 0, P.aim); bow(p, B[0] + 0.6, B[1], a, P, S[0], S[1]); };
      // 箭筒背在背後
      p.begin().cap(bx - 8, hy - 1, 2.8, bx - 10.6, ty - 1, 3).fill(A.quiver, { r: 2.8 }); for (const k of [-1.8, 0.2, 2]) { for (let v = 0; v < 5; v++) p.px(bx - 11.2 + k - v * 0.2, ty - 4 - v, v > 1 ? '#ffffff' : '#caa070'); }
      if (nl) arm(P.hS, F, 0.8); else { doBow(1.2); arm(P.hB, F, 1.2); } leg(P.far, F, 1.6);
      p.begin().poly([[sx - 5, ty + 0.6], [sx + 4, ty + 0.4], [sx + 7.6, ty + 4.6], [bx + 7.6, hy - 3], [bx + 8.8, hy + 2.6], [bx - 8.4, hy + 2.6], [bx - 7.6, hy - 3], [sx - 7.8, ty + 5]], true).fill(A.tunic, { r, b: 0.02 }); leg(P.near, C => C, -1.4); p.begin().poly([[bx - 7.8, hy - 2.4], [bx + 7.8, hy - 2.4], [bx + 9, hy + 3], [bx + 3, hy + 1.8], [bx - 2, hy + 3.2], [bx - 8.6, hy + 2]]).fill(A.tunic, { r: 4, b: 0.02, edge: 0 }); p.begin().chain([[bx - 7.6, hy - 2.6], [bx + 7.8, hy - 2.6]], 1.6, 1.6).fill(A.belt, { r: 1.7, b: 0.04 });
      aHead(p, Math.round(sx + 0.6 + P.hdx), Math.round(ty - 9.2 + P.hdy), P, 3); if (nl) { doBow(-1); arm(P.hB, C => C, -1); } else arm(P.hS, C => C, -1); return p;
    }
    const back = d === 1, bx = P.sway * 0.5, ty = hy - 13, m = back ? -1 : 1; // 正面：畫面右邊是左手（拿弓）
    const leg = (q, f) => { const lx = q * 4.6, y = -2.8 + f[1] * 0.9 + (back ? -1 : 1) * f[0] * 0.24; p.begin().cap(bx + lx, hy, 3.6, lx, y, 3).fill(A.pants, { r: 3 }); p.begin().ell(lx + q * 0.6, y + 1.4, 3.8, 2.2).fill(A.hair, { r: 2, b: 0.16 }); };
    const aim = P.aim, HB = [bx + m * lerp(12.4, 8.4, aim), ty + lerp(12.6, 6.6, aim)], HS = [bx - m * lerp(11 + P.hS[0] * 0.1, lerp(-3, 6.6, P.draw), aim), ty + lerp(12.4 - P.hS[0] * 0.3, 6.4, aim)]; if (act === 'hurt') { HB[1] -= 11 * (1 - i / 5); HS[1] -= 12 * (1 - i / 5); }
    const arm = (q, h) => { const s = [bx + q * 7.6, ty + 3.8], [e, a] = ik(s[0], s[1], h[0], h[1], 6.2, 6, h[1] < s[1] ? -q : q); p.begin().cap(e[0], e[1], 2.6, a[0], a[1], 2.3).ell(a[0], a[1], 2.8, 2.7).fill(A.skin, { r: 2.6, b: 0.04 }); p.begin().cap(s[0], s[1], 3.4, lerp(s[0], e[0], 0.75), lerp(s[1], e[1], 0.75), 3.1).fill(A.tunic, { r: 3, edge: 0.7 }); };
    const bw = () => { const a = back ? -1.57 : 1.57, tilt = lerp(m > 0 ? 0.25 : Math.PI - 0.25, a, 0); if (aim < 0.5) bow(p, HB[0] + m * 1, HB[1], tilt, P, HS[0], HS[1]); else { const x = HB[0] - m * 4, y = HB[1] + (back ? -1 : 1); p.begin().chain([[x - 13, y - 3], [x - 7, y], [x, y + 1], [x + 7, y], [x + 13, y - 3]], 1.2, 1.2).fill(A.wood, { r: 1.7, b: 0.1 }); for (const q of [-1, 1]) for (let k = 0; k <= 14; k++) p.px(lerp(x + q * 13, x, k / 14), lerp(y - 3, y - 3 - P.draw * 3, k / 14), '#f4f0e4'); if (P.arrow && !back) { p.begin().cap(x, y - 4, 1, x, y + 4, 1).fill(A.wood, { r: 1.2 }); p.begin().poly([[x, y + 8.4], [x - 2.6, y + 3], [x + 2.6, y + 3]]).fill(K.dish, { r: 2 }); } } };
    const quiver = () => { p.begin().cap(bx - m * 5, hy - 1, 2.8, bx + m * 7, ty - 0.6, 3).fill(A.quiver, { r: 2.8 }); for (const k of [-1.8, 0.2, 2]) for (let v = 0; v < 5; v++) p.px(bx + m * 8 + k + m * v * 0.4, ty - 3.6 - v, v > 1 ? '#ffffff' : '#caa070'); };
    if (!back) quiver(); else { bw(); arm(m, HB); arm(-m, HS); } leg(-1, back ? P.far : P.near); leg(1, back ? P.near : P.far);
    p.begin().poly([[bx - 6, ty + 0.6], [bx + 6, ty + 0.6], [bx + 9.6, ty + 4.4], [bx + 8.6, hy - 3], [bx + 10.6, hy + 2.6], [bx, hy + 3.4], [bx - 10.6, hy + 2.6], [bx - 8.6, hy - 3], [bx - 9.6, ty + 4.4]], true).fill(A.tunic, { r: 8, b: 0.02 }); if (!back) { p.begin().poly([[bx - 3.4, ty + 0.6], [bx + 3.4, ty + 0.6], [bx, ty + 6]]).fill(A.skin, { r: 3 }); } p.begin().chain([[bx - 8.6, hy - 2.6], [bx + 8.6, hy - 2.6]], 1.6, 1.6).fill(A.belt, { r: 1.7, b: 0.04 }); if (!back) p.begin().ell(bx, hy - 2.6, 2, 2).fill(A.belt, { r: 2, b: 0.2 });
    if (back) quiver(); const hd = () => aHead(p, Math.round(bx + P.sway * 0.4), Math.round(ty - 9.4 + P.hdy), P, d); if (back) hd(); else { if (act === 'hurt') { hd(); bw(); arm(-m, HS); arm(m, HB); } else { hd(); arm(-m, HS); bw(); arm(m, HB); } } return p;
  }

  // ═════ 雪狼崽：白毛、灰藍背、冰藍眼、尖耳、毛尾巴 ═════
  const F0 = { fur: R('#7c8cb4 #b0bedc #dce4f4 #f4f7fd #ffffff'), mask: R('#3c4c7c #586ca0 #7e94c4 #a4b8de #ccdcf4'), inner: R('#7090c8 #98b8e8 #bcd8f8 #dceefc #ffffff') };
  function wPose(act, i) { // legs＝四隻腳：近前、近後、遠前、遠後；bk＝前後身體高低差（正的＝前面低）
    const P = { up: 0, bk: 0, st: 0, hdx: 0, hdy: 0, legs: [[1, 0, 0], [-1, 0, 0], [2.6, 0, 0], [0.8, 0, 0]], tail: 0.9, tw: 0, ear: 0, eye: '', mouth: 0 };
    if (act === 'idle') { const a = i / 16 * TAU; P.up = sin(a) * 0.5; P.hdy = -sin(a - 0.8) * 0.7; P.tw = sin(a * 2) * 2.2; P.ear = i === 6 || i === 7 ? 1 : 0; P.eye = i === 12 ? 'shut' : ''; }
    else if (act === 'walk') { const t = i / 12, L = o => { const f = foot(t + o); return [f[0] * 4.6, f[1] * 3.4, f[2]]; }; P.legs = [L(0), L(0.5), L(0.5), L(0)]; P.up = Math.abs(sin(t * TAU)) * 1.1 - 0.3; P.bk = sin(t * TAU * 2) * 0.5; P.hdy = Math.sin(t * TAU * 2 - 0.8) * 0.7; P.tw = sin(t * TAU) * 2.4; P.tail = 0.7; }
    else if (act === 'wind') { const k = out(Math.min(1, i / 4)), j = i > 3 ? (i % 2 ? 0.5 : -0.5) : 0; P.up = -2.4 * k; P.bk = 3.6 * k; P.hdx = -0.6 * k + j; P.hdy = 3 * k; P.legs = [[4.6 * k, 0, 0], [-1 - k, 0, 0], [6 * k, 0, 0], [0.6, 0, 0]]; P.tail = 1.35; P.tw = j * 5; P.ear = 2 * k; P.eye = 'mad'; P.mouth = 1; P.jx = j; }
    else if (act === 'dash') { const t = i / 8, a = t * TAU, g = sin(a); P.st = g * 3; P.up = 1.6 + cos(a) * 2; P.bk = -cos(a - 0.6) * 1.6; P.legs = [[g * 8 + 1, -1.4 + cos(a) * -1.6, -g * 0.6], [-g * 8 - 1, -1.4 - cos(a) * 1.4, g * 0.5], [g * 8 + 3, -2.2 + cos(a) * -1.4, -g * 0.6], [-g * 8 + 1, -2.2 - cos(a) * 1.4, g * 0.5]]; P.hdx = 2 + g; P.hdy = 1.6; P.tail = 0.1; P.tw = g * 2; P.ear = 2; P.eye = 'mad'; P.mouth = 1; P.fast = t; }
    else if (act === 'hurt') { const k = 1 - i / 5; P.up = 2.4 * k; P.bk = -4 * k; P.hdx = -3 * k; P.hdy = -1.6 * k; P.legs = [[4 * k + 1, -4 * k, -0.5 * k], [-1, 0, 0], [5 * k + 2, -3 * k, -0.5 * k], [1, 0, 0]]; P.tail = -0.5 * k + 0.7; P.ear = 2 * k; P.eye = 'ouch'; P.mouth = 1; }
    return P;
  }
  const wEye = (p, x, y, e, q) => { x = Math.round(x); y = Math.round(y); if (e === 'ouch') return X2(p, x, y, q); if (e === 'shut') { for (let k = -2; k < 3; k++) p.px(x + k, y + 1, DK); return; } p.stamp(x - 2, y - 2, ['.KKK.', 'KWWKK', 'KWKBK', 'KBCBK', '.KKK.'], EY); if (e === 'mad') for (let k = -3; k < 3; k++) p.px(x + (q > 0 ? k : -k), y - 3 + (k > 0 ? 1 : 0), F0.mask[0]); };
  const wEar = (p, x, y, tx, ty, w) => { spike(p, x, y, w, tx, ty, F0.mask, { r: 2.8 }); spike(p, lerp(x, tx, 0.2), lerp(y, ty, 0.2), w * 0.45, lerp(x, tx, 0.72), lerp(y, ty, 0.72), F0.inner, { r: 2, edge: 0 }); };
  const tail = (p, x, y, a, tw, dir) => { const Q = []; for (let k = 0; k <= 4; k++) { const u = k / 4; Q.push([x + dir * (cos(a) * u * 13 - sin(a * 1.3) * u * u * 3) + tw * u * u * 0.4, y - sin(a) * u * 13 - (a > 0.3 ? u * u * 4 : 0) + tw * u * u * 0.5]); } p.begin().chain(Q.slice(0, 4), 2.6, 4.4).chain(Q.slice(3), 4.4, 2).fill(F0.mask, { r: 4, b: 0.04 }); p.begin().chain(Q.slice(3), 3.4, 1.6).fill(F0.fur, { r: 3, edge: 0 }); };
  function wHead(p, cx, cy, P, d) {
    const e = P.ear;
    if (d > 1) {
      wEar(p, cx + 2, cy - 6, cx + 3 - e * 3.4, cy - 17 + e * 2.6, 3.6); p.begin().ell(cx, cy, 11, 9.8); for (const [x, y, tx, ty] of [[-7, 3, -14, 7], [-5, 6, -10, 12], [-8, -1, -14, 1]]) p.poly([[cx + x, cy + y - 3.4], [cx + x + 3, cy + y + 3], [cx + tx, cy + ty]]); p.fill(F0.fur, { r: 6 });
      p.begin().poly([[cx - 10, cy - 2], [cx - 7, cy - 8], [cx, cy - 9.8], [cx + 6, cy - 8], [cx + 8, cy - 4.6], [cx + 3, cy - 5], [cx - 2, cy - 1.6], [cx - 6, cy + 1]]).fill(F0.mask, { r: 4, edge: 0 }); wEar(p, cx - 4, cy - 6, cx - 5.4 - e * 3.6, cy - 17.4 + e * 3, 4);
      p.begin().poly([[cx + 6, cy + 0.6], [cx + 10.6, cy + 1.6], [cx + 13.4, cy + 3], [cx + 12.8, cy + 5.2], [cx + 9, cy + 6.6], [cx + 5, cy + 6.6]], true).fill(F0.fur, { r: 3, b: 0.1, edge: 0.8 }); if (P.mouth) { p.begin().poly([[cx + 6, cy + 6], [cx + 11.8, cy + 5.6], [cx + 10, cy + 8.8], [cx + 6.6, cy + 8.6]]).fill([[138, 44, 60], [200, 84, 92]], { r: 2 }); p.px(cx + 10, cy + 6.4, '#ffffff'); p.px(cx + 10, cy + 7.2, '#ffffff'); p.px(cx + 7.6, cy + 6.6, '#ffffff'); } else for (let k = 0; k < 5; k++) p.px(cx + 7 + k, cy + 6 - (k > 2 ? 1 : 0), '#4a4460'); p.begin().ell(cx + 12.8, cy + 2.2, 1.9, 1.5).fill([[36, 28, 44], [74, 62, 86]], { r: 1.6 });
      wEye(p, cx + 4, cy - 0.6, P.eye, 1); return;
    }
    for (const q of [-1, 1]) wEar(p, cx + q * 7, cy - 6, cx + q * (9.4 + e * 2.4), cy - 17.4 + e * 3.4, 4.2); p.begin().ell(cx, cy, 12.4, 10); for (const q of [-1, 1]) for (const [x, y, tx, ty] of [[9, 1, 15.4, 5], [7, 5, 12, 10.4]]) p.poly([[cx + q * x, cy + y - 3], [cx + q * (x - 3), cy + y + 3], [cx + q * tx, cy + ty]]); p.fill(F0.fur, { r: 6.4 });
    if (d === 1) { p.begin().ell(cx, cy - 2.4, 11.4, 7.6).fill(F0.mask, { r: 5, edge: 0 }); return; }
    p.begin().poly([[cx - 11.4, cy - 2], [cx - 7, cy - 8.4], [cx, cy - 10], [cx + 7, cy - 8.4], [cx + 11.4, cy - 2], [cx + 6, cy - 4.6], [cx + 1.6, cy - 2], [cx, cy + 0.6], [cx - 1.6, cy - 2], [cx - 6, cy - 4.6]]).fill(F0.mask, { r: 4, edge: 0 }); p.begin().ell(cx, cy + 5, 5.8, 4.2).fill(F0.fur, { r: 3.4, b: 0.1, edge: 0.85 }); if (P.mouth) { p.begin().ell(cx, cy + 7, 3.4, 2.2).fill([[138, 44, 60], [200, 84, 92]], { r: 2 }); p.px(cx - 2, cy + 6, '#ffffff'); p.px(cx + 2, cy + 6, '#ffffff'); } else p.stamp(cx - 3, cy + 5, ['...K...', 'K..K..K', '.KK.KK.'], { K: '#4a4460' }); p.begin().ell(cx + 0.5, cy + 2.8, 2.1, 1.6).fill([[36, 28, 44], [74, 62, 86]], { r: 1.6 });
    for (const q of [-1, 1]) wEye(p, cx + q * 6.4 + (q > 0 ? 0 : 0), cy - 0.2, P.eye, -q);
  }
  function wolf(act, i, d) {
    const p = new Pen(), F = C => dim(C, 0.84); if (act === 'die') { if (i < 3) return wolf('hurt', 0, d);
      const t = i - 3, y = t < 2 ? -(2 - t) * 4 : 0, k = Math.max(0, 1 - t / 6), w = sin(t * 1.7) * k; tail(p, -12, -4 + y, 0.1 + w * 0.2, w * 3, -1); for (const [x, a] of [[-6, -0.5], [6, -0.3]]) p.begin().cap(x, -4 + y, 2.6, x + 8, -3 + y - 2 * k + a * w * 3, 2).ell(x + 9, -3 + y - 2 * k + a * w * 3, 2.6, 2.2).fill(F(F0.fur), { r: 2.4 }); p.begin().ell(-1, -6.4 + y, 12.4, 6.6).fill(F0.fur, { r: 6 }); p.begin().poly([[-13, -7 + y], [-8, -12.6 + y], [4, -13 + y], [9, -9 + y], [2, -8.6 + y], [-6, -7 + y]], true).fill(F0.mask, { r: 4, edge: 0 }); for (const x of [-7, 4]) p.begin().cap(x, -4 + y, 2.7, x + 7, -2 + y, 2.1).ell(x + 8, -2 + y, 2.6, 2.1).fill(F0.fur, { r: 2.4 }); wHead(p, 11, Math.round(-10 + y + w), { ear: 2, eye: 'ouch', mouth: 1 }, 3); return crumble(p, (t - 4) / 6, [210, 235, 255]); }
    const P = wPose(act, i), side = d > 1;
    if (side) {
      const y0 = -13 - P.up, fr = [7.4 + P.st * 0.6, y0 + P.bk], bkp = [-7.4 - P.st * 0.6, y0 - P.bk], j = P.jx || 0;
      const leg = (f, C, b, o, hind) => { const hx = b[0] + o + j * 0.5, hy = b[1] + 2, fx = b[0] + o + f[0], fy = -2 + f[1], [k, a] = ik(hx, hy, fx, fy, 6, 5.8, hind ? -1 : 1); if (hind) p.begin().ell(hx, hy, 4.4, 4.8).cap(hx, hy, 3.6, k[0], k[1], 2.6).cap(k[0], k[1], 2.5, a[0], a[1], 2).fill(C(F0.fur), { r: 3 }); else p.begin().cap(hx, hy, 3.4, k[0], k[1], 2.6).cap(k[0], k[1], 2.5, a[0], a[1], 2).fill(C(F0.fur), { r: 2.8 }); p.begin().ell(a[0] + 1.2, a[1] + 0.4, 3, 2).fill(C(F0.fur), { r: 2, b: 0.06 }); p.px(a[0] + 2, a[1] + 1, F0.fur[0]); };
      if (P.fast != null) for (let n = 0; n < 3; n++) { const u = (P.fast + n / 3) % 1; puff(p, -16 - u * 10, -2 - n, 3.2, 0.1 + u * 0.8); }
      tail(p, bkp[0] - 5, bkp[1] - 1, P.tail, P.tw, -1); leg(P.legs[3], F, bkp, 2, 1); leg(P.legs[2], F, fr, 1.6);
      const B = [[bkp[0] - 6, bkp[1] - 1], [bkp[0] - 2, bkp[1] - 7], [0, (fr[1] + bkp[1]) / 2 - 6.4], [fr[0] + 1, fr[1] - 7.6], [fr[0] + 6, fr[1] - 2], [fr[0] + 3, fr[1] + 6], [0, (fr[1] + bkp[1]) / 2 + 4.6], [bkp[0] - 1, bkp[1] + 5]]; p.begin().poly(B, true).fill(F0.fur, { r: 7 });
      p.begin().poly([[bkp[0] - 6, bkp[1] - 1], [bkp[0] - 2, bkp[1] - 7], [0, (fr[1] + bkp[1]) / 2 - 6.4], [fr[0] + 1, fr[1] - 7.6], [fr[0] + 3, fr[1] - 3], [4, fr[1] - 1.6], [1, bkp[1] - 3], [-3, bkp[1] - 0.6], [-6, bkp[1] - 2]], true).fill(F0.mask, { r: 4.4, edge: 0 });
      leg(P.legs[1], C => C, bkp, 0, 1); leg(P.legs[0], C => C, fr, -0.6); for (const [x, y, tx, ty] of [[4, 0, 9.4, 7], [1, 1, 5, 9], [6, -2, 12, 4]]) spike(p, fr[0] + x - 1, fr[1] + y - 1, 3, fr[0] + tx - 2, fr[1] + ty, F0.fur, { b: 0.04, edge: 0.85 });
      wHead(p, Math.round(fr[0] + 6 + P.hdx), Math.round(fr[1] - 9.6 + P.hdy), P, 3); return p;
    }
    const back = d === 1, by = -12.6 - P.up, L = P.legs, f = (l, q, front) => { const y = -2 + l[1] * 0.9 + (back ? -1 : 1) * l[0] * 0.2 + (front === back ? -1.4 : 0), x = q * (front ? 5 : 6.8), C = front === back ? F(F0.fur) : F0.fur; p.begin().cap(x * 0.94, by + 3, 3.2, x, y, 2.4).ell(x + q * 0.2, y + 0.4, 3.2, 2.2).fill(C, { r: 2.8 }); for (const v of [-1, 1]) p.px(x + v, y + 1.6, F0.fur[1]); }, sq = act === 'wind' ? out(Math.min(1, i / 4)) : 0, j = P.jx || 0;
    const cy = Math.round(by - 11 + P.hdy + (act === 'dash' ? 1.4 : 0)), rump = () => { p.begin().ell(j * 0.4, by, 9.4 + sq * 1.4, 8.4 - sq).fill(F0.fur, { r: 6.4 }); };
    if (!back) { tail(p, 4, by - 2, clamp(P.tail, 0.75, 1.3), P.tw, 1); f(L[1], -1, false); f(L[3], 1, false); rump(); f(L[0], -1, true); f(L[2], 1, true); for (const [x, tx, ty] of [[-4, -4.6, 6], [0, 0, 8.4], [4, 4.6, 6]]) spike(p, x, by - 3, 3.4, tx, by + ty - 2, F0.fur, { b: 0.05, edge: 0.88 }); wHead(p, Math.round(j + (act === 'walk' ? P.tw * 0.24 : 0)), cy, P, 0); }
    else { f(L[0], -1, true); f(L[2], 1, true); wHead(p, Math.round(j), cy + 1, P, 1); rump(); p.begin().ell(j * 0.4, by - 3, 7.6, 5.6).fill(F0.mask, { r: 5, edge: 0 }); f(L[1], -1, false); f(L[3], 1, false); tail(p, 0, by + 1, 1.35, P.tw * 1.8, 0.2); } return p;
  }

  // ═════ 鬼魂：圓頂白布鬼、大眼睛、腮紅；布的下襬一波一波飄 ═════
  const GH = { body: R('#7078b4 #a0a8dc #ccd2f6 #ecf0ff #ffffff'), arm: R('#8088c0 #b0b8e4 #d8dcfa #f2f4ff #ffffff') };
  function ghost(act, i, d) {
    const p = new Pen(), n = { idle: 16, walk: 16, wind: 8, atk: 8, hurt: 6, die: 14 }[act], t = i / n, a = t * TAU, side = d > 1, back = d === 1;
    let up = 8 + sin(a) * 1.8, sy = 1, sx = 1, lean = 0, aL = 0, aR = 0, mouth = 1, eye = '', lag = cos(a) * 1.2, k = 0;
    if (act === 'walk') { lean = side ? 4.4 : 0; aL = aR = 0.85 + sin(a) * 0.14; mouth = 2; } // 追人：兩手往前伸
    if (act === 'wind') { k = out(Math.min(1, i / 4)); sy = 1 - 0.16 * k; sx = 1 + 0.12 * k; aL = aR = -0.2; lean = side ? -2.6 * k : 0; up = 8 - 3 * k; eye = 'mad'; mouth = 0; }
    if (act === 'atk') { k = 1 - i / 8; sy = 1 + 0.2 * k; sx = 1 - 0.08 * k; aL = aR = 1.5; mouth = 3; lean = side ? 7 * k : 0; up = 7 + 4 * k; eye = 'mad'; }
    if (act === 'hurt') { k = 1 - i / 5; sy = 1 - 0.26 * k * cos(i * 1.5); sx = 1 + 0.2 * k * cos(i * 1.5); eye = 'ouch'; mouth = 2; aL = aR = 1.6 * k; lean = side ? -5 * k : 0; up = 9; lag = 3 * k; }
    if (act === 'die') { k = clamp((i - 3) / 10, 0, 1); eye = 'ouch'; mouth = 2; sy = i < 3 ? 0.8 + i * 0.1 : 1 + 0.4 * k; sx = i < 3 ? 1.18 - i * 0.06 : 1 - 0.36 * k; up = 8 + k * 12; aL = aR = 1.3; }
    const H = 33 * sy, W = 15 * sx, yB = -up, yT = yB - H - 6, cy = yT + 14.6, dir = side ? -1 : 0, wv = act === 'walk' || act === 'atk' ? 1.5 : 1;
    const hem = x => sin(x * 0.62 + a * (side ? 1 : 1) * 1) * 1.7 * wv + (Math.abs(x) > W * 0.7 ? -1.6 : 0), X = (x, v) => x + lean * (1 - v) * 0.9 - (side ? lean * v * 0.7 + v * v * 3.6 : 0) + sin(a - v * 2.4) * v * 1.7 * wv + (dir ? 0 : lag * v * 0.5);
    const Q = []; for (let q = 0; q <= 14; q++) { const u = Math.PI + q / 14 * Math.PI; Q.push([X(cos(u) * W * 0.98, 0.1), cy + sin(u) * 14.6]); } for (let q = 1; q <= 4; q++) { const v = q / 5; Q.push([X(W * (1 + v * 0.06), v), lerp(cy, yB, v)]); }
    const N = 16; for (let q = 0; q <= N; q++) { const x = lerp(W * 1.08, -W * 1.08, q / N), z = Math.abs(sin((q / N) * Math.PI * 4 + a)) * 4.4 * wv; Q.push([X(x, 1), yB + z - 1 + (Math.abs(x) > W * 0.9 ? -2 : 0)]); } for (let q = 4; q >= 1; q--) { const v = q / 5; Q.push([X(-W * (1 + v * 0.06), v), lerp(cy, yB, v)]); }
    const arm = (q, r, far) => { const s = side ? [lean * 0.6 + (far ? 4 : -1), cy + 13.4] : [q * (W - 1.6), cy + 9], L = 8.6, an = side ? 0.5 + r * 1.05 : 0, e = side ? [s[0] + sin(an) * L, s[1] + cos(an) * L * (r > 1.3 ? 0.4 : 1)] : [s[0] + q * (r > 0.5 && act !== 'hurt' && act !== 'die' ? 1.4 : 4.4), s[1] + (act === 'hurt' || act === 'die' ? -r * 5 : r > 0.5 ? 1.6 : 3.4) + sin(a + q) * 0.8]; p.begin().cap(s[0], s[1], 3.8, e[0], e[1], 3).fill(far ? dim(GH.arm, 0.9) : GH.arm, { r: 3.4, edge: 0.8 }); };
    if (side) arm(1, aL, 1); else if (back || (aL < 0.5)) { arm(-1, aL); arm(1, aR); }
    p.begin().poly(Q).fill(GH.body, { r: 10, k: 0.95 }); for (const q of [-0.5, 0.05, 0.55]) for (let y = 0; y < H * 0.3; y++) { const v = 0.68 + y / H; p.px(X(W * q * 1.1, v), lerp(cy, yB, v), GH.body[1]); }
    if (!back) {
      const fx = side ? 6 + lean * 0.86 : 0, ey = Math.round(cy + 1.6), E = side ? [[fx - 2.6, 1], [fx + 5, -1]] : [[-6, 1], [6, -1]];
      E.forEach(([x, q], m) => { x = Math.round(x); if (eye === 'ouch') return X2(p, x, ey, q); if (act === 'idle' && i === 12) { for (let v = -2; v < 3; v++) p.px(x + v, ey + 1, DK); return; } p.begin().ell(x + 0.5, ey + 0.5, side && m ? 2.2 : 2.8, 3.9).fill([[30, 18, 40]], { r: 2, edge: 0 }); p.px(x - 1, ey - 2, '#ffffff'); p.px(x, ey - 2, '#ffffff'); p.px(x - 1, ey - 1, '#ffffff'); p.px(x + 1, ey + 2, '#8c90c8'); if (eye === 'mad') for (let v = -3; v < 4; v++) p.px(x + v, ey - 5 + (q > 0 ? (v + 3) * 0.4 : (3 - v) * 0.4), DK); });
      const mx = Math.round(side ? fx + 1.4 : 0), my = ey + 6.4; if (mouth === 0) for (let v = -2; v < 3; v++) p.px(mx + v, my + (Math.abs(v) > 1 ? 1 : 0), '#5a3a6a'); else p.begin().ell(mx + 0.5, my + mouth * 0.5, 1.2 + mouth * 0.8, 0.9 + mouth * 1.1).fill([[84, 44, 96], [122, 62, 120]], { r: 2, edge: 0 }); if (mouth > 1) p.begin().ell(mx + 0.5, my + mouth * 1.3, mouth * 0.7, mouth * 0.42).fill([[240, 130, 150]], { r: 1, edge: 0 });
      E.forEach(([x, q], m) => { if (side && m) return; for (let v = 0; v < 4; v++) p.px(x + (side ? -5 + v : -q * 4.6 - q * v + (q > 0 ? 0 : 1)), ey + 5, '#f8a4c4'); });
    }
    if (side) arm(1, aL * 0.94, 0); else if (!back && aL >= 0.5) { arm(-1, aL); arm(1, aR); }
    return act === 'die' ? crumble(p, (i - 6) / 8, [230, 236, 255]) : p;
  }

  // ═════ 共用工具（其他妖怪在 mob_b1～b4.js、魔王在 mob_boss.js，都用這一套）═════
  const o_ = (p, x, y, rx, ry, C, o, a) => p.begin().ell(x, y, rx, ry, a).fill(C, o), c_ = (p, x0, y0, r0, x1, y1, r1, C, o) => p.begin().cap(x0, y0, r0, x1, y1, r1).fill(C, o), h_ = (p, Q, r0, r1, C, o) => p.begin().chain(Q, r0, r1).fill(C, o), y_ = (p, Q, C, o) => p.begin().poly(Q).fill(C, o), s_ = (p, Q, C, o) => p.begin().poly(Q, true).fill(C, o); // 橢圓、一段、一串、尖角形、圓滑形
  const ln = (p, x0, y0, x1, y1, col) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k <= n; k++) p.px(lerp(x0, x1, k / n), lerp(y0, y1, k / n), col); };
  const cut = (p, f) => { p.L = p.L.filter(i => { const on = f((i % p.W - p.ax0) / (p.zx || 1), (((i / p.W) | 0) - p.ay0) / (p.zy || 1)); if (!on) p.m[i] = 0; return on; }); return p; }; // 只留下 f(x,y) 成立的部分
  const flat = (...c) => c.map(G.rgb), sh = (i, f) => (i % 2 ? f : -f), up1 = (i, n) => clamp(i / n, 0, 1);
  // 卡通圓眼：黑眼珠＋白亮點。e：''、shut、ouch、mad、sad；q＝眉毛和 > < 的方向（1 左眼、-1 右眼）
  function eye(p, x, y, e, q, o = {}) { const { rx = 2.4, ry = 3.2, col = DK, hi = '#ffffff', lo = '#8a90b0', brow = DK } = o; x = Math.round(x); y = Math.round(y); if (e === 'ouch') return X2(p, x, y, q); if (e === 'shut') { for (let k = -2; k < 3; k++) p.px(x + k, y + 1, col); return; } o_(p, x + 0.5, y + 0.5, rx, ry, flat(col), { r: 2, edge: 0 }); p.px(x - 1, y - (ry > 2.6 ? 2 : 1), hi); if (rx > 2) p.px(x, y - (ry > 2.6 ? 2 : 1), hi); if (ry > 2.6) { p.px(x - 1, y - 1, hi); p.px(x + 1, y + 2, lo); } if (e === 'mad') for (let k = -3; k < 4; k++) for (const v of [0, 1]) p.px(x + k, y - Math.ceil(ry) - 1 + v + Math.round(q * k * 0.4), brow); }
  // 發光的眼睛（一塊亮色＋亮點）
  function glowEye(p, x, y, e, q, C, w = 2.4, h = 1.8) { x = Math.round(x); y = Math.round(y); if (e === 'ouch') { for (const [r, c] of [['K....', 0], ['.KK..', 0], ['...KK', 0], ['.KK..', 0], ['K....', 0]].map((v, k) => [v[0], k])) p.stamp(x - 2, y - 2 + c, [r], { K: C[1] }, q < 0); return; } if (e === 'shut') { for (let k = -2; k < 3; k++) p.px(x + k, y, C[0]); return; } o_(p, x + 0.5, y + 0.5, w, h, flat(C[1]), { r: 2, edge: 0 }); p.px(x, y, C[2]); p.px(x + 1, y, C[2]); if (e === 'mad') for (let k = -3; k < 4; k++) p.px(x + k, y - Math.ceil(h) + Math.round(q * k * 0.4), C[0]); }
  // ───── 整張圖的變形（倒下、壓扁、碎開）─────
  const remap = (p, f) => { const { W, H } = p, c = p.c, n = new Array(W * H).fill(null); p.x0 = W; p.y0 = H; p.x1 = p.y1 = -1; const ax = p.ax0, ay = p.ay0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = f(x + 0.5 - ax, y + 0.5 - ay), X = Math.floor(u + ax), Y = Math.floor(v + ay); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const z = c[Y * W + X]; if (z) { n[y * W + x] = z.slice(); p.grow(x, y); } } p.c = n; return p; };
  const turn = (p, a, cx, cy, dx = 0, dy = 0) => { const c = cos(a), s = sin(a); return remap(p, (x, y) => { x -= cx + dx; y -= cy + dy; return [x * c + y * s + cx, -x * s + y * c + cy]; }); };
  const squash = (p, sx, sy, cx = 0) => remap(p, (x, y) => [(x - cx) / sx + cx, y / sy]);
  const settle = (p, y = 0) => { const d = Math.round(y + p.ay0 - 1 - p.y1); return remap(p, (u, v) => [u, v - d]); }; // 最低點剛好碰到地面
  const emerge = (p, k, h) => { const d = Math.round((1 - k) * h), { W } = p; remap(p, (u, v) => [u, v - d]); p.y1 = Math.min(p.y1, p.ay0 - 2); for (let i = (p.ay0 - 1) * W; i < p.c.length; i++) p.c[i] = null; return p; }; // 從地裡冒出來：k＝露出多少
  function shatter(p, t, col, g = 7) { // 裂成一塊塊往外掉
    const { W, H } = p, c = p.c, n = new Array(W * H).fill(null), ax = p.ax0, ay = p.ay0, my = (p.y0 + p.y1) / 2 - ay; p.x0 = W; p.y0 = H; p.x1 = p.y1 = -1;
    for (let i = 0; i < c.length; i++) if (c[i]) { const x = i % W - ax, y = (i - i % W) / W - ay, j = h2(Math.round(y / g), 3) * g, a = Math.floor((x + j) / g), b = Math.floor((y + h2(a, 9) * 3) / g), r = h2(a, b), q = h2(b, a * 3), X = Math.round(x + (a + 0.5) * t * 0.5 * (0.6 + r)), Y = Math.round(Math.min(-1 - (h2(i, 1) * 3 | 0) - ((y % g) + g) % g * 0.5, y - t * (1.4 + q * 2) + t * t * 0.34)); const xx = X + ax, yy = Y + ay; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { n[yy * W + xx] = c[i]; p.grow(xx, yy); } }
    p.c = n; return p;
  }
  const DIE = { // i＝第幾格（0～13），前 3 格用挨打的樣子
    tip: (f, i, d, o) => { if (i < 3) return f('hurt', i ? 1 : 0, d); const t = i - 3, q = d === 3 || d === 2 ? -1 : 1, p = f('hurt', 0, d), a = q * Math.PI / 2 * out(up1(t + 1, 3)); turn(p, a, 0, -(o.r || 8)); settle(p, t === 2 ? -3 : t === 3 ? -2 : 0); return crumble(p, (t - 4) / 6, o.col); },
    drop: (f, i, d, o) => { const h = o.h || 40, t = i / 5, p = f('hurt', 0, d), y = i < 5 ? h * (1 - t * t) : i === 5 ? 4 : i === 6 ? 3 : 0; turn(p, Math.PI * out(up1(i, 4)), 0, -h - (o.r || 8)); settle(p, -Math.round(y)); return crumble(p, (i - 7) / 6, o.col); },
    melt: (f, i, d, o) => { if (i < 3) return f('hurt', i, d); const k = out(up1(i - 2, 6)), p = f('hurt', 0, d); squash(p, 1 + k * 0.34, 1 - k * 0.62); return crumble(p, (i - 6) / 7, o.col); },
    pop: (f, i, d, o) => { const p = f('hurt', 0, d); if (i < 4) { const k = [0.9, 1.08, 1.2, 1.28][i]; const c = -(o.h || 18); return remap(p, (x, y) => [x / k, (y - c) / k + c]); } return crumble(turn(p, 0, 0, 0, 0, 0), 0.25 + (i - 4) / 11, o.col); },
    break: (f, i, d, o) => { if (i < 2) return f('hurt', i, d); const p = f('hurt', 0, d); shatter(p, i - 1, o.col, o.g || 8); return crumble(p, (i - 7) / 6, o.col); },
  };
  // 每個動作幾格、每秒幾格
  const ACT = { idle: [16, 8], walk: [12, 14], wind: [8, 14], dash: [8, 20], atk: [6, 16], hurt: [6, 18], die: [14, 14] };
  const BEAST = {}, store = {}, size = (k, a) => (BEAST[k].n || {})[a] || ACT[a] || [1, 8];
  // 登記一種妖怪。draw(動作, 格, 方向)→畫筆；acts 有哪些動作、n 格數、dirs 有幾個方向（1 只有正面、2 只有左右、3 正背側共用、4 全部）
  // die 倒下的演法、col 碎成什麼顏色的光點；once 只播一次的動作；act(e,t,s) 照狀態挑動作（回動作名，或 [動作, 第幾格]）；dir(e,s) 面向
  // at(e,t)＝{dx,dy,alpha,rot,hide}（美術單位）；fx＝原本的特效畫在下面（'under'）或上面（'over'）；pre／post 自己的特效
  function def(k, o) { BEAST[k] = Object.assign({ dirs: 1, n: {} }, o); const b = BEAST[k], f = o.draw; if (typeof o.die === 'string') { const m = DIE[o.die], q = { r: o.dr, h: o.h, g: o.g, col: (o.col || [240, 240, 255]) }; b.draw = (a, i, d) => a === 'die' ? m(f, i, d, q) : f(a, i, d); } }
  const get = (k, a, i, d) => { const B = BEAST[k]; if (B.dirs === 1) d = 0; else if (B.dirs === 2 && d < 2) d = 3; const q = k + a + d, S = store[q] || (store[q] = []); if (S[i]) return S[i].im ? S[i] : G.beasts.real(S[i]); return (G.beasts.later && G.beasts.later(k, a, i, d, S)) || (S[i] = B.draw(a, i, d).done(d === 2)); }; // later：背景還沒畫好時先用哪一格（beastload.js）
  def('kappa', { draw: kappa, acts: ['idle', 'walk', 'wind', 'dash', 'hurt', 'die'], dirs: 4 }); def('archer', { draw: archer, bang: 1, acts: ['idle', 'walk', 'wind', 'atk', 'hurt', 'die'], dirs: 4, dir: e => e.face < 0 ? 2 : 3, act: (e, t, s) => e.cd > 1.5 ? 'atk' : e.cd < 0.5 && G.st && Math.abs(G.st.p.y - e.y) < 9 ? 'wind' : '' });
  def('snowwolf', { draw: wolf, acts: ['idle', 'walk', 'wind', 'dash', 'hurt', 'die'], dirs: 4 }); def('ghost', { draw: ghost, acts: ['idle', 'walk', 'hurt', 'die'], n: { walk: [16, 10] }, dirs: 4, at: () => ({ alpha: 0.92 }) });
  // 遊戲裡：照妖怪現在的狀態挑動作
  const ONCE = { wind: 1, howl: 1, atk: 1, hurt: 1, rise: 1, hide: 1, jump: 1, stab: 1, land: 1 }, st = new WeakMap(), key = e => e.type === 'boss' ? e.kind : e.type === 'dclone' ? 'demon' : e.type;
  const pick = (e, t) => {
    let s = st.get(e); if (!s) st.set(e, s = { x: e.x, y: e.y, d: 0, mv: -9, t0: t, act: '', id: Math.random() * 3 }); if (s.last === t) return s.F; s.last = t; const k0 = key(e), B = BEAST[k0], dx = e.x - s.x, dy = e.y - s.y; if (Math.hypot(dx, dy) > 0.02) { s.mv = t; if (e.flash <= 0 && !(e.kt > 0)) { s.ax = (s.ax || 0) * 0.8 + dx * 0.2; s.ay = (s.ay || 0) * 0.8 + dy * 0.2; const X = Math.abs(s.ax), Y = Math.abs(s.ay); if (e.dash > 0 || X > Y * 1.25 || Y > X * 1.25) s.d = (e.dash > 0 ? Math.abs(dx) >= Math.abs(dy) : X > Y) ? (s.ax < 0 ? 2 : 3) : s.ay < 0 ? 1 : 0; } } s.x = e.x; s.y = e.y;
    if (e.wind > 0 && e.dvx != null) s.d = Math.abs(e.dvx) > Math.abs(e.dvy) ? (e.dvx < 0 ? 2 : 3) : e.dvy < 0 ? 1 : 0; if (B.dirs === 2 && Math.abs(s.ax || 0) > 0.02) s.d = s.ax < 0 ? 2 : 3; if (B.dir) s.d = B.dir(e, s);
    if (e.force) { const [a, i, d] = e.force, kk = B.skin ? B.skin(e) : k0, dd = d == null ? s.d : d, F = get(kk, a, i, dd); s.d = dd; return s.F = { im: F.im, at: F.at, act: a, d: dd, i, k: kk, def: B }; } // 設定集指定要看哪一格
    if (e.ice > 0 && s.F) return s.F;
    let a = t - s.mv < 0.12 && B.acts.includes('walk') ? 'walk' : 'idle', fr = null; if (e.wind > 0 && B.acts.includes('wind')) a = 'wind'; else if (e.dash > 0 && B.acts.includes('dash')) a = 'dash'; const z = B.act && B.act(e, t, s); if (z) { if (Array.isArray(z)) { a = z[0]; fr = z[1]; } else a = z; } if ((e.flash > 0 || e.kt > 0) && !(B.keep && B.keep(e)) && B.acts.includes('hurt')) { a = 'hurt'; fr = null; }
    const kk = B.skin ? B.skin(e) : k0; if (a !== s.act) { s.act = a; s.t0 = t; } const [n, f] = size(kk, a), once = ONCE[a] || (B.once && B.once.includes(a)); let q = fr != null ? Math.floor(fr) : Math.floor((t - s.t0 + (once ? 0 : s.id)) * f); q = fr != null ? clamp(q, 0, n - 1) : once ? (a === 'wind' && q > n - 3 ? n - 2 + q % 2 : Math.min(n - 1, q)) : q % n; const F = get(kk, a, q, s.d); return s.F = { im: F.im, at: F.at, act: a, d: s.d, i: q, k: kk, def: B };
  };
  // 放大 z 倍的畫筆（zx＝橫的另外放大）：座標都乘 z，線條還是一點一點的，不會糊
  const big = (z, zx = z, W = 156, H = 140, AX = 78, AY = 128) => { const P = G.rig.penOf(W, H, AX, AY), q = v => [v[0] * zx, v[1] * z], m = (z + zx) / 2; return class extends P {
    get zx() { return zx; } get zy() { return z; }
    ell(x, y, a, b, c) { return super.ell(x * zx, y * z, a * zx, b * z, c); } cap(a, b, c, d, e, g) { return super.cap(a * zx, b * z, c * m, d * zx, e * z, g * m); } poly(Q, k) { return super.poly(Q.map(q), k); }
    fill(C, o = {}) { const { r = 4, paint } = o; return super.fill(C, Object.assign({}, o, { r: r * m, paint: paint && ((x, y) => paint(x / zx, y / z)) })); }
    px(x, y, c) { x = Math.round(x); y = Math.round(y); for (let v = Math.round(y * z); v < Math.round((y + 1) * z); v++) for (let u = Math.round(x * zx); u < Math.round((x + 1) * zx); u++) super.px(u, v, c); }
  }; };
  const kit = { big, Pen, penOf: G.rig.penOf, TAU, R, lerp, clamp, dim, ik, spike, sin, cos, DK, EY, SMOKE, ease, out, h2, foot, puff, crumble, X2, o_, c_, h_, y_, s_, ln, cut, flat, sh, up1, eye, glowEye, turn, squash, settle, remap, emerge, shatter, def, DIE, A, aPose, bow, aEye, K };
  G.beasts = { get, store, size, BEAST, pick, key, kit, has: k => !!BEAST[k], hasE: e => !!BEAST[key(e)], dirOf: e => (st.get(e) || { d: 0 }).d, corpse: e => { const F = get(e.who, 'die', Math.min(13, Math.floor(e.t * 14)), e.dir); return { im: F.im, at: F.at, def: BEAST[e.who] }; } };
})();
