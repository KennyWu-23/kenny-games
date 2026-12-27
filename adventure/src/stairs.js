'use strict';
// 迷宮的入口、出口和樓梯。只管長相；哪一格是樓梯、走進去到哪裡，照地圖資料（S 往下、u 往上、exits、stairs）。
// 四種：gate 山壁上的洞口或石門　hole 地上往下的石階井　up 往上的樓梯（頂上透著光）　south 迷宮南牆的出口（外面的光照進來）
// 石頭的顏色直接用那張地圖自己的（ground.js 的 rock、halls.js 的 cope），才會跟旁邊的崖壁、地板接在一起。
// 全部用 2 倍密度的像素畫（一格 48）；圖的 ax、ay 是「這一格的左上角」在圖上的位置
(function () {
  const T = 48, { hash2: h2, vnoise: vn } = G, ramp = G.paint.ramp, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const BRONZE = ramp(['#2e1c20', '#684428', '#a87a38', '#dcb458', '#fbe8a0'], 7), JADE = ramp(['#12302c', '#24604e', '#48967a', '#8ccaa4', '#d0f0d0'], 6), VOLT = ramp(['#284a9c', '#4c90e0', '#9cdcff', '#f0fcff'], 5);
  const SNOW = ramp(['#8ea4d4', '#bcd0ee', '#e6f0fc', '#ffffff'], 6), VINE = ramp(['#0e2418', '#1e4426', '#3a6c30', '#689a40', '#a8cc64'], 7), ROOT = ramp(['#2a1c1a', '#543a2a', '#86643e', '#b8945c', '#e0c48c'], 7);
  const FACE = ramp(['#151f48', '#263a6e', '#40599a', '#6480bc', '#94b0dc', '#cce0f6', '#f6fcff'], 9), PLATE = ramp(['#14100f', '#2a211d', '#46382e', '#665342', '#8c755a', '#b8a07a', '#e2d0a8'], 9), JADEW = ramp(['#5a4e86', '#8a80b0', '#b4aed0', '#d6d2e6', '#eeeaf4', '#fffdf8'], 9);

  class Pix {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
    set(x, y, c, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4, d = this.d; if (a === undefined || a >= 1 || !d[i + 3]) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a * 255; return; } const b = d[i + 3] / 255, o = a + b * (1 - a); for (let k = 0; k < 3; k++) d[i + k] = (c[k] * a + d[i + k] * b * (1 - a)) / o; d[i + 3] = o * 255; }
    mul(x, y, k) { const i = (y * this.w + x) * 4; for (let q = 0; q < 3; q++) this.d[i + q] *= k; }
    has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
    done(ax, ay) { const c = G.mk(this.w, this.h); c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); c.hd = 2; c.ax = ax / 2; c.ay = ay / 2; return c; }
  }
  // 一塊有倒角的石頭：上緣和左緣受光、下緣和右緣背光，四個角磨掉一點，表面有斑駁
  function block(p, x0, y0, w, h, R, L, s, dim) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j); if (c < 1 + (h2(x0 + (i > w / 2), y0 + (j > h / 2), s) > 0.6 ? 1 : 0)) continue; const x = x0 + i, y = y0 + j;
      let v = L + (vn(x / 8, y / 6, s) - 0.5) * 0.2 + (h2(x, y, 9) - 0.5) * 0.06 + (h2(x0, y0, s) - 0.5) * 0.12; if (j < 2) v += 0.2; else if (i < 2) v += 0.1; if (j > h - 3) v -= 0.18; else if (i > w - 3) v -= 0.13; if (j === h - 1 || i === w - 1) v = 0.04;
      p.set(x, y, dim ? mix(G.pick(R, v, x, y), dim[0], dim[1]) : G.pick(R, v, x, y));
    }
  }
  // 往下、往裡面走的石階：x0～x1 之間，從 yb（最靠近的一階）往上畫 n 階，越裡面越窄、越暗；最後融進黑暗。glow：洞裡面透出來的光
  function descend(p, x0, x1, yb, yt, n, R, dark, glow) {
    const H = yb - yt; let y = yb;
    for (let q = 0; q < n; q++) {
      const h = Math.round(H / n * (1.22 - q * 0.44 / Math.max(1, n - 1))), k = q / n, in_ = Math.round(q * 1.6), a = x0 + in_, b = x1 - in_;
      for (let j = 0; j < h; j++) for (let x = x0; x <= x1; x++) {
        const Y = y - j, d = cl(k + j / h / n, 0, 1); if (Y < yt) continue; let v;
        if (x < a || x > b) { v = (x < a ? 0.2 : 0.42) + ((Math.floor((Y + 3) / 9) + (x < a ? 0 : 1)) % 2 ? 0.05 : 0) - (Y % 9 === 0 ? 0.16 : 0); } // 兩邊的牆：左邊背光、右邊受光
        else v = j < 3 ? (q ? 0.16 : 0.5) + j * 0.06 : j > h - 3 ? 0.82 : 0.44 + (vn(x / 9, Y / 4, 71 + q) - 0.5) * 0.2 + j / h * 0.12; // 踏面：靠近上一階的地方有影子，前緣磨得發亮
        let c = mix(G.pick(R, v + (h2(x, Y, 5) - 0.5) * 0.05, x, Y), dark, cl(Math.pow(d, 0.8) * 1.02, 0, 1)); if (glow) c = mix(c, glow, cl(d * d, 0, 1) * 0.4 * (0.75 + 0.25 * vn(x / 9, Y / 9, 3))); p.set(x, Y, c);
      }
      y -= h;
    }
    for (; y >= yt; y--) for (let x = x0; x <= x1; x++) p.set(x, y, glow ? mix(dark, glow, 0.4) : dark);
  }
  const darkOf = R => mix(R[0], [6, 5, 14], 0.55);

  // ───────────── 山壁上的洞口、石門 ─────────────
  // n 幾格寬；st：cave（一顆顆大石頭圍成的天然洞口）、stone（切好的石柱和石樑）、copper（銅皮門框）
  const GATE = {
    snow: { cave: 1, glow: '#7fb4f0', trim: 'ice' }, ash: { cave: 1, glow: '#ff7a2c', trim: 'ember' }, swamp: { cave: 1, glow: '#6fae4a', trim: 'vine' },
    grave: { trim: 'fret' }, storm: { trim: 'volt', glow: '#5a78c0' }, mech: { trim: 'gear', glow: '#c8803c' }
  };
  function gate(th, n) {
    const R = G.terra[th].rock, O = GATE[th] || { cave: 1 }, M = 28, top = 70, W = n * T + M * 2, H = top + T + 6, p = new Pix(W, H), cx = W / 2, hw = n * T / 2, base = top + T, dark = darkOf(R), glow = O.glow ? G.paint.ramp([O.glow, O.glow], 2)[0] : null;
    const oh = O.cave ? 78 : 76; // 洞有多高
    const inside = (x, y) => { const dx = Math.abs(x + 0.5 - cx), dy = base - y; if (dy < 0 || dy > oh) return false; if (!O.cave) return dx < hw - 1; const r = n > 1 ? 40 : 34, t = dy > oh - r ? (dy - oh + r) / r : 0; return dx < (hw - (vn(y / 9, x < cx ? 1 : 5, 41) - 0.5) * 5) * (n > 1 ? Math.pow(1 - Math.pow(t, 2.4), 0.5) : Math.sqrt(Math.max(0, 1 - t * t))); };
    const tmp = new Pix(W, H); descend(tmp, cx - hw, cx + hw - 1, base - 1, base - 42, 4, R, dark, glow); for (let y = base - oh; y < base - 42; y++) for (let x = 0; x < W; x++) { const k = (base - 42 - y) / (oh - 42); tmp.set(x, y, glow ? mix(dark, glow, 0.4 * (1 - k) * (0.8 + 0.2 * vn(x / 12, y / 12, 4))) : dark); }
    if (O.cave) {
      // 圍著洞口的大石頭：沿著洞口邊緣擺兩圈種子，每個像素歸最近的一顆，再依離中心的方向打光
      const S = [], ring = (off, step, rr, sd) => { const P = []; for (let y = base + 2; y > base - oh + 34; y -= step) P.push([cx - hw - off, y, Math.PI]); const m = Math.max(5, Math.round(Math.PI * (hw + off) / step / 1.1)); for (let i = 0; i <= m; i++) { const a = Math.PI * (1 - i / m); P.push([cx + Math.cos(a) * (hw + off), base - oh + 34 - Math.sin(a) * (34 + off), 0]); } for (let y = base - oh + 34 + step; y <= base + 2; y += step) P.push([cx + hw + off, y, 0]); P.forEach(([x, y], i) => S.push([x + (h2(i, sd, 51) - 0.5) * 5, y + (h2(i, sd, 52) - 0.5) * 6, rr * (0.8 + h2(i, sd, 53) * 0.45), h2(i, sd, 54)])); };
      ring(9, 17, 15, 1); ring(20, 21, 12, 2);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (inside(x, y)) { const i = (y * W + x) * 4; p.set(x, y, [tmp.d[i], tmp.d[i + 1], tmp.d[i + 2]]); continue; }
        let b1 = 9e9, b2 = 9e9, s = null; for (const q of S) { const d = Math.hypot((x - q[0]) * 0.95, y - q[1]) / q[2]; if (d < b1) { b2 = b1; b1 = d; s = q; } else if (d < b2) b2 = d; }
        if (b1 > 1.05 + (vn(x / 5, y / 5, 55) - 0.5) * 0.2 || y > base + 3) continue; const nx = (x - s[0]) / s[2], ny = (y - s[1]) / s[2], e = b2 - b1;
        let v = 0.52 - nx * 0.2 - ny * 0.34 + (s[3] - 0.5) * 0.16 + (vn(x / 6, y / 5, 56) - 0.5) * 0.2 + (h2(x, y, 57) - 0.5) * 0.06; if (e < 0.07) v = 0.05; else if (e < 0.15) v -= 0.14; if (b1 > 0.98 && ny > -0.2) v -= 0.16; if (y > base - 6) v -= 0.12;
        p.set(x, y, G.pick(R, v, x, y));
      }
      // 洞口裡側一圈影子，石頭才有厚度
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) if (inside(x, y)) { let e = 9; for (let q = 1; q < 9; q++) if (!inside(x, y - q) || !inside(x - q, y)) { e = q; break; } if (e < 9 && y < base - 12) p.mul(x, y, 0.5 + e * 0.05); }
    } else {
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) if (inside(x, y)) { const i = (y * W + x) * 4; p.set(x, y, [tmp.d[i], tmp.d[i + 1], tmp.d[i + 2]]); if (y < base - oh + 14) p.mul(x, y, 0.55 + (y - base + oh) * 0.03); if (x < cx - hw + 7 && y < base - 40) p.mul(x, y, 0.6); }
      const PR = O.trim === 'gear' ? G.halls.works.cope : R, py = base - oh, PW = 21; // 門柱：一塊塊疊起來的石頭；底下一塊大的柱腳
      for (const s of [0, 1]) { const X = s ? cx + hw - 1 : cx - hw + 1 - PW; let y = py; for (let q = 0; y < base - 14; q++) { const h = Math.min(base - 12 - y, 15 + Math.round(h2(q, s, 61) * 6)); block(p, X + (q & 1), y, PW - (q & 1) * 2, h, PR, s ? 0.5 : 0.6, 62 + q + s * 9); y += h; } block(p, X - 3, base - 13, PW + 6, 15, PR, s ? 0.54 : 0.62, 77 + s); }
      block(p, cx - hw - PW - 1, py - 21, hw * 2 + PW * 2 + 2, 22, PR, 0.58, 81); // 石樑
      block(p, cx - hw - PW - 6, py - 30, hw * 2 + PW * 2 + 12, 10, PR, 0.7, 82); // 上面一條壓頂
      for (let x = cx - hw; x < cx + hw; x++) for (let j = 1; j < 7; j++) p.mul(x | 0, py + j, 0.6 + j * 0.05);
      if (O.trim === 'fret') { const F = ['########', '......#.', '#####.#.', '#...#.#.', '#.#.#.#.', '#.###.#.', '#.....#.', '#######.']; const n8 = Math.floor((hw * 2 + 20) / 16), X0 = Math.round(cx - n8 * 8); for (let y = 0; y < 16; y++) for (let x = 0; x < n8 * 16; x++) if (y > 1 && y < 15 && F[y >> 1][(x >> 1) & 7] === '#') p.set(X0 + x, py - 18 + y, G.pick(JADE, 0.62 - y * 0.02 + (vn(x / 9, y / 5, 83) - 0.5) * 0.3, x, y)); }
      if (O.trim === 'volt') { block(p, cx - 13, py - 27, 26, 26, BRONZE, 0.56, 84); for (const [a, b, c, d] of [[3, -22, -3, -14], [-4, -14, 4, -14], [3, -14, -3, -5]]) for (let t = 0; t <= 20; t++) for (let k = -1; k < 2; k++) p.set(cx + a + (c - a) * t / 20 + k, py + b + (d - b) * t / 20, VOLT[k ? 2 : 4]); for (const s of [-1, 1]) for (let q = 0; q < 2; q++) for (let j = 0; j < 4; j++) for (let i = 0; i < PW + 2; i++) p.set((s < 0 ? cx - hw - PW : cx + hw - 2) + i, py + 18 + q * 32 + j, G.pick(BRONZE, 0.8 - j * 0.2 - Math.abs(i - 7) * 0.02, i, j)); }
      if (O.trim === 'gear') { const gy = py - 14; for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const r = Math.hypot(x, y), a = Math.atan2(y, x), out = 15 + (Math.cos(a * 10) > 0.1 ? 4 : 0); if (r > out || r < 5) { if (r < 5) p.set(cx + x, gy + y, PR[0]); continue; } p.set(cx + x, gy + y, G.pick(BRONZE, 0.56 - (x + y) * 0.012 + (r > out - 2 ? -0.24 : 0) + (r < 7 ? -0.2 : Math.abs(r - 11) < 1 ? -0.16 : 0), x + 40, y + 40)); } for (const s of [-1, 1]) for (let y = py + 6; y < base - 14; y += 14) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) p.set((s < 0 ? cx - hw - 11 : cx + hw + 8) + i, y + j, BRONZE[i + j < 2 ? 6 : 2]); }
    }
    // 各地的小東西
    const lip = x => { for (let y = 0; y < base; y++) if (inside(x, y)) return y; return -1; }, crown = x => { for (let y = 0; y < base; y++) if (p.has(x, y)) return y; return -1; };
    if (O.trim === 'ice') { // 石頭頂上積雪，洞口上緣垂著冰柱
      for (let x = 0; x < W; x++) { const y = crown(x); if (y < 0) continue; const h = 5 + vn(x / 7, 1, 91) * 7 - Math.max(0, y - 40) * 0.12; for (let j = -2; j < h; j++) p.set(x, y + j, G.pick(SNOW, 0.95 - j / h * 0.5, x, y + j)); }
      for (let i = 0; i < n * 7; i++) { const x = Math.round(cx - hw + 5 + i * 6.6 + h2(i, 1, 92) * 3), y = lip(x), L = 9 + h2(i, 2, 92) * 17; if (y < 0) continue; for (let j = -2; j < L; j++) { const w = (1 - j / L) * 2.6; for (let k = -Math.ceil(w); k <= w; k++) p.set(x + k, y + j, k < 0 ? SNOW[5] : k > 0 ? FACE[5] : SNOW[3]); } }
    }
    if (O.trim === 'ember') for (let y = 0; y < base; y++) for (let x = 2; x < W - 2; x++) { // 靠近洞口的石縫透著火光
      const i = (y * W + x) * 4; if (!p.has(x, y) || inside(x, y)) continue; const lum = p.d[i] + p.d[i + 1] + p.d[i + 2]; let near = 0; for (let q = 2; q < 15; q += 2) if (inside(x + (x < cx ? q : -q), y) || inside(x, y + q)) { near = 1 - q / 16; break; } if (!near) continue; const c = lum < 130 ? [255, 120, 44] : [255, 150, 80]; p.set(x, y, c, near * (lum < 130 ? 0.75 : 0.2));
    }
    if (O.trim === 'vine') { for (let x = 0; x < W; x++) { const y = crown(x); if (y < 0) continue; const h = 4 + vn(x / 6, 1, 94) * 9; for (let j = 0; j < h; j++) p.set(x, y + j, G.pick(VINE, 0.8 - j / h * 0.45 + (h2(x, j, 95) - 0.5) * 0.25, x, j)); }
      for (let i = 0; i < n * 5 + 2; i++) { let x = cx - hw + 3 + i * (hw * 2 - 6) / (n * 5 + 1); const y0 = lip(Math.round(x)), L = 14 + h2(i, 3, 96) * 26; if (y0 < 0) continue; for (let j = -8; j < L; j++) { const X = Math.round(x + Math.sin(j * 0.16 + i * 2) * 2); p.set(X, y0 + j, VINE[2]); p.set(X + 1, y0 + j, VINE[1]); if (j % 6 === 0) { const s = (j / 6 & 1) ? 1 : -1; for (let k = 1; k < 5; k++) for (let q = -1; q < 2; q++) if (Math.abs(q) < 3 - Math.abs(k - 2)) p.set(X + s * k, y0 + j + q + (k >> 1), VINE[q < 0 ? 5 : 4]); } } } }
    return p.done(M, top);
  }

  // ───────────── 地上往下的石階井 ─────────────
  // n 幾格寬；fit：夾在兩道牆中間的凹洞，邊框縮進格子裡，不蓋到牆
  function hole(R, F, o, n = 1, fit) {
    const m = fit ? 0 : 11, W = n * T + m * 2, H = T + 22, p = new Pix(W, H), x0 = 9, x1 = W - 10, yt = 20, yb = H - 7, dark = darkOf(R);
    for (let y = yt - 12; y < H - 1; y++) for (let x = 3; x < W; x++) p.set(x, y, [10, 8, 20], 0.3); // 邊框的影子
    for (let y = 9; y < yt; y++) for (let x = x0; x <= x1; x++) { const j = y - 9, br = (Math.floor((x + (j > 5 ? 8 : 0)) / 15)), u = (x + (j > 5 ? 8 : 0)) % 15; p.set(x, y, mix(G.pick(R, u === 0 || j === 5 ? 0.04 : 0.34 + (h2(br, j > 5, 101) - 0.5) * 0.14 - j * 0.012, x, y), dark, 0.35 + j * 0.03)); } // 裡面那道牆
    descend(p, x0, x1, yb, yt, 5, R, dark, o.glow);
    for (let y = 9; y < yb - 6; y++) for (let q = 0; q < 6; q++) p.mul(x0 + q, y, 0.55 + q * 0.07); // 左邊框投下來的影子
    const seg = [16, 19, 17, 18, 20]; let x = 0; for (let i = 0; x < W - 1; i++) { const w = Math.min(W - 1 - x, seg[i % 5]); block(p, x, 0, W - 1 - x - w < 8 ? W - 1 - x : w, 11, F, 0.66, 111 + i); x += W - 1 - x - w < 8 ? 99 : w; } // 上框
    for (const s of [0, 1]) { let y = 10; for (let i = 0; y < H - 4; i++) { const h = Math.min(H - 3 - y, seg[(i + s * 2) % 5]), hh = H - 3 - y - h < 8 ? H - 3 - y : h; block(p, s ? W - 11 : 0, y, 10, hh, F, s ? 0.56 : 0.62, 121 + i + s * 7); y += hh; } }
    for (let q = 0, X = 9; X < W - 10; q++) { const w = W - 10 - X < 25 ? W - 10 - X : 17; block(p, X, H - 8, w, 7, F, 0.72, 131 + q); X += w; } // 門檻
    if (o.moss) { for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (p.has(x, y) && (x < 10 || x > W - 12 || y < 10 || y > H - 8) && vn(x / 7, y / 6, 141) > 0.6 && h2(x, y, 142) > 0.2) p.set(x, y, G.pick(o.moss, 0.55 + (vn(x / 7, y / 6, 141) - 0.6) + (y < 3 ? 0.14 : 0) + (h2(x, y, 143) - 0.5) * 0.3, x, y)); }
    if (o.root) for (let i = 0; i < 4; i++) { let X = 12 + i * 14, Y = 6; for (let t = 0; t < 17 + i * 3 % 8; t++) { X += (h2(i, t, 151) - 0.5) * 1.6; Y += 0.9; p.set(X, Y, ROOT[4]); p.set(X + 1, Y, ROOT[2]); } }
    return p.done(m, 17);
  }

  // ───────────── 往上的樓梯：一階一階往上，頂端融進上面照下來的光 ─────────────
  function up(R, F, light, a) {
    const n = 6, st = 11, W = 66, over = 46, H = over + T + 2, p = new Pix(W, H), x0 = 9, x1 = W - 10, y0 = H - 3 - n * st;
    for (let y = y0 + 20; y < H; y++) for (let q = 0; q < 7; q++) p.set(W - 7 + q, y, [10, 8, 20], 0.34 * (1 - q / 7)); for (let x = 2; x < W - 4; x++) for (let q = 0; q < 2; q++) p.set(x, H - 2 + q, [10, 8, 20], 0.4);
    for (let q = 0; q < n; q++) { const y = H - 3 - (q + 1) * st, k = q / (n - 1); for (let j = 0; j < st; j++) for (let x = x0; x <= x1; x++) { let v = j < 5 ? 0.62 + (vn(x / 9, y + j / 3, 161) - 0.5) * 0.18 : 0.3 + (vn(x / 11, y / 5, 162) - 0.5) * 0.14 - (j - 5) * 0.02; if (j === 4) v = 0.92; if (j === 5) v = 0.14; if (x < x0 + 5) v -= 0.16 - (x - x0) * 0.03; p.set(x, y + j, mix(G.pick(R, v + (h2(x, y + j, 5) - 0.5) * 0.05, x, y + j), light, k * k * 0.62 * a)); } }
    for (const s of [0, 1]) { let y = H - 3; for (let i = 0; i < 4; i++) { const h = [18, 17, 16, 15][i]; y -= h; const k = i / 3; block(p, s ? W - 11 : 1, y, 10, h, F, s ? 0.54 : 0.62, 171 + i + s * 5, [light, k * k * 0.5 * a]); } } // 兩邊的矮牆
    for (const s of [0, 1]) { block(p, s ? W - 13 : 0, H - 17, 13, 15, F, s ? 0.6 : 0.7, 181 + s); } // 最底下的望柱
    // 頂端：慢慢融進光裡（不是突然切掉）
    for (let y = 0; y < y0 + 20; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4 + 3; if (!p.d[i]) continue; p.d[i] *= cl((y - y0 + 2) / 18, 0, 1); }
    for (let y = 0; y < y0 + 34; y++) for (let x = 0; x < W; x++) { const u = Math.abs(x - W / 2 + 0.5) / (22 + (y / (y0 + 34)) * 9), k = y / (y0 + 34), v = (1 - cl(u, 0, 1) ** 2) * (k < 0.55 ? k / 0.55 : (1 - k) / 0.45) * 0.62 * a; if (v > 0.02) p.set(x, y, light, cl(v + (h2(x, y, 191) - 0.5) * 0.03, 0, 1)); }
    return p.done((W - T) / 2, over);
  }

  // ───────────── 迷宮南牆的出口：牆開了一個口，三階石階往外走，外面的光照進來 ─────────────
  function south(R, F, light) {
    const m = 14, up_ = 34, low = 40, W = T + m * 2, H = up_ + T + low, p = new Pix(W, H), base = up_ + T, x0 = m + 1, x1 = m + T - 2;
    for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const k = y / base, w = 36 - k * 14, u = Math.abs(x - W / 2 + 0.5) / w; if (u < 1) p.set(x, y, light, cl((1 - u * u) * k * k * 0.5 + (h2(x, y, 201) - 0.5) * 0.02, 0, 1)); } // 地上的一片光
    let y = base - 10; for (let q = 0; q < 4; q++) for (let j = 0; j < 12; j++, y++) for (let x = x0; x <= x1; x++) { if (y >= H) continue; const k = cl((y - base + 10) / 46, 0, 1); let v = j < 7 ? 0.66 + (vn(x / 9, y / 3, 211) - 0.5) * 0.16 : 0.34; if (j === 6) v = 0.95; if (j === 7) v = 0.16; if (x < x0 + 5) v -= 0.14; const c = mix(G.pick(R, v, x, y), light, 0.12 + k * 0.72); p.set(x, y, c, y > H - 12 ? 1 : 1); }
    for (const s of [0, 1]) { const X = s ? m + T - 2 : m - 9; block(p, X, base + 5, 11, 17, F, s ? 0.5 : 0.56, 221 + s); block(p, X, base + 21, 11, low - 22, F, s ? 0.46 : 0.52, 223 + s); block(p, X - 2, base - 11, 15, 17, F, s ? 0.64 : 0.72, 225 + s); } // 兩邊的門柱
    for (let y = H - 14; y < H; y++) for (let x = 0; x < W; x++) p.d[(y * W + x) * 4 + 3] *= cl((H - y) / 14, 0, 1); // 最外面融進黑暗
    return p.done(m, up_);
  }

  // 每座迷宮：[踏階的石頭, 邊框的石頭, 外面照進來的光]
  const HALL = () => { const h = G.halls; return {
    cellar: [h.cellar.cope, h.cellar.cope, '#f4f0b0'], water: [h.water.cope, h.water.cope, '#c4f4f4'], lava: [h.lava.cope, h.lava.cope, '#ffd8a0'], ice: [FACE, h.ice.cope, '#ffffff'], tomb: [h.tomb.cope, h.tomb.cope, '#b8ccec'], ruin: [h.ruin.cope, h.ruin.cope, '#fff0c0'],
    tower: [h.tower.cope, h.tower.cope, '#cfe2ff'], bog: [h.bog.cope, h.bog.cope, '#d8f0a8'], works: [PLATE, h.works.cope, '#ffe2b4'], heaven: [JADEW, h.heaven.cope, '#fffbe4'] }; };
  let HT = null; const cache = {}, once = (k, f) => cache[k] || (cache[k] = f());
  // 這一格要畫什麼：d 地圖、c 這一格的代號、at 目前的格子。回傳 null 是不畫（兩格寬的門只在左邊那格畫一次）
  G.stairArt = function (d, c, tx, ty, at) {
    const th = d.theme, ex = (d.exits || []).find(e => ty === e.y && tx >= e.x && tx < e.x + (e.w || 1) && G.maps[e.to] && (G.maps[e.to].dungeon || d.dungeon));
    if (!d.dungeon) {
      const n = ex && ex.w || 1; if (ex && tx !== ex.x) return null;
      if (GATE[th]) return once('gate' + th + n, () => gate(th, n)); const TH = G.terra[th], R = TH ? TH.rock : G.halls.cellar.cope;
      return once('hole' + th, () => hole(R, R, { moss: TH && TH.pal.grass, root: th === 'bamboo' }));
    }
    HT = HT || HALL(); const [R, F, L] = HT[th] || HT.cellar, light = ramp([L, L], 2)[0];
    if (c === 'S') { // 兩格寬的只在左邊那格畫一次
      if (at(tx - 1, ty) === 'S') return null; const n = at(tx + 1, ty) === 'S' ? 2 : 1, fit = n > 1 && 'wW'.includes(at(tx - 1, ty)) && 'wW'.includes(at(tx + n, ty));
      return once('hole' + th + n + fit, () => hole(R, F, { moss: th === 'tomb' ? VINE : null }, n, fit));
    }
    if (ex && 'wW'.includes(at(tx, ty + 1))) return once('south' + th, () => south(R, F, light));
    return once('up' + th + (ex ? 1 : 0), () => up(R, F, light, ex ? 1 : 0.62));
  };
  G.stairKinds = GATE;
})();
