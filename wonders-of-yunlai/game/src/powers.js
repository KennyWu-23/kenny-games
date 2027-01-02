'use strict';
// 兩位主角的遠距招式和狀態列紋章（2027-01-02）
//   小飛＝飛雲：一朵滾著走的雲，雲心是轉動的金色雲紋；集氣放開＝騰雲，腳下一圈氣浪、四朵飛雲衝出去
//   小雨＝水龍：一條水做的小龍，身體一扭一扭往前游；集氣放開＝喚雨，腳下一圈水波、雨點濺開、四條水龍游出去
//   紋章：火紋（揮擊傷害加倍）、雲紋（揮擊放出飛雲／水龍），第三階段外面多一圈框
// 圖用主角同一支畫筆（monkey.js 的 G.rig，2 倍密度），第一次用到才畫；刀光染料（townfix.js）換顏色也在這裡
(function () {
  const { penOf, TAU, R, lerp, clamp, mix } = G.rig, sin = Math.sin, cos = Math.cos, rgb = G.rgb, Pen = penOf(96, 96, 48, 48), cache = {};
  const memo = (k, f) => cache[k] || (cache[k] = f());
  const h1 = n => { const s = sin(n * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
  const dk = (c, k) => c.map(v => v * k), ramp5 = (L, D) => { const a = rgb(D), b = rgb(L), w = [255, 255, 255]; return [dk(a, 0.55), a, mix(a, b, 0.55), b, mix(b, w, 0.75)]; };
  const CLOUD = R('#8c94c4 #b8c0e4 #dfe6f8 #fbfcff #ffffff'), SWIRL = R('#9a4a10 #d8801c #ffb428 #ffdc62 #fff6c8'), WATER = R('#124a8c #2280d0 #48b8ee #94e8fa #f2ffff');

  // 飛雲：上面鼓、下面平的一朵雲，雲團一直翻滾（八格一輪），雲心一道往內捲的金色雲紋
  const cloud = (i, dye) => memo('c' + i + (dye || ''), () => {
    const p = new Pen(), a = i / 8 * TAU, D = dye && G.DYE[dye], sw = D ? ramp5(D.light, D.deep) : SWIRL, body = D ? ramp5('#ffffff', D.light) : CLOUD, B = (x, y, r, q) => p.ell(x + cos(a + q) * 0.9, y + sin(a + q) * 1.1, r + sin(a + q) * 0.7, (r + sin(a + q) * 0.7) * 0.94);
    p.begin(); B(-14, 4.4, 7.2, 0.4); B(14.6, 3.6, 7.6, 2.2); B(-8, -4.6, 8.4, 4); B(7.6, -5.4, 9, 5.4); B(0, -8.4, 8.6, 1.2); B(0, 2, 11, 3); B(-7.6, 7, 6.4, 5); B(7.4, 7, 6.8, 0.8); p.L = p.L.filter(k => { const y = (k - k % p.W) / p.W - 48; if (y > 11) { p.m[k] = 0; return false; } return true; }); p.fill(body, { r: 7, b: 0.1 });
    const Q = []; for (let k = 0; k <= 28; k++) { const u = k / 28, q = a + u * TAU * 1.3, r = 1.2 + u * 7.4; Q.push([cos(q) * r, -0.6 + sin(q) * r]); } p.begin().chain(Q, 1, 2).fill(sw, { r: 1.8, b: 0.06, edge: 0.9 });
    return p.done();
  });
  // 小雲團：跟在飛雲後面、越來越小
  const puff = (r, dye) => memo('p' + r + (dye || ''), () => { const p = new Pen(), D = dye && G.DYE[dye]; p.begin().ell(-r * 0.5, r * 0.2, r * 0.8, r * 0.7).ell(r * 0.5, r * 0.2, r * 0.8, r * 0.7).ell(0, -r * 0.3, r * 0.9, r * 0.8).fill(D ? ramp5('#ffffff', D.light) : CLOUD, { r, b: 0.16 }); return p.done(); });

  // 水龍：身體是一條往前走的波浪，頭在最前面（角、鬃毛、鬍鬚、吻部）。u＝往前、v＝往側邊，再照方向轉
  const DV = [[0, 1], [0, -1], [-1, 0], [1, 0]]; // 下、上、左、右
  const dragon = (dir, i, dye) => memo('d' + dir + i + (dye || ''), () => {
    const p = new Pen(), D = dye && G.DYE[dye], W = D ? ramp5(D.light, D.deep) : WATER, [dx, dy] = DV[dir], a = i / 8 * TAU;
    const at = (u, v) => dx ? [dx * u, v] : [-dy * v, dy * u]; // v 小於 0 是背上那一側
    const wave = u => sin(a + u * 0.17) * lerp(1.2, 5.4, clamp((16 - u) / 34, 0, 1)), pts = []; for (let k = 0; k <= 16; k++) { const u = lerp(-36, 12, k / 16); pts.push(at(u, wave(u))); }
    for (const q of [-1, 1]) { const t = pts[0]; p.begin().chain([t, at(-41, wave(-36) + q * 2.6), at(-45, wave(-36) + q * 6)], 1.5, 0.7).fill(W, { r: 1.6, b: 0.06 }); } // 尾鰭
    for (let k = 3; k < 15; k += 2) { const u = lerp(-36, 12, k / 16), v = wave(u); p.begin().chain([at(u, v - 2.4), at(u - 4.2, v - lerp(5, 8.4, k / 16))], 1.7, 0.6).fill(W, { r: 1.4, b: 0.2 }); } // 背鰭
    p.begin().chain(pts, 1.6, 5.2).fill(W, { r: 4.6, b: 0.04 });
    for (let k = 4; k < 16; k += 2) { const u = lerp(-36, 12, k / 16), q = at(u, wave(u) + lerp(0.8, 2.4, k / 16)); p.px(q[0], q[1], W[4]); p.px(q[0] + Math.abs(dx), q[1] + Math.abs(dy), W[4]); } // 肚子的水光
    const hv = wave(14) * 0.6, H = (u, v) => at(15 + u, hv + v);
    for (const [v, l] of [[-3, 11], [0.6, 9]]) p.begin().chain([H(-3, v), H(-8, v - 2.6), H(-8 - l * 0.5, v - 2 + sin(a + v) * 1.6)], 2.6, 0.7).fill(W, { r: 2, b: 0.14 }); // 鬃毛
    for (const q of [0, 1]) p.begin().chain([H(-1 - q * 2.4, -4.6), H(-5.4 - q * 2, -9.4), H(-10 - q * 2, -11 + q)], 1.4, 0.8).fill(D ? ramp5('#ffffff', D.light) : R('#a07830 #d8b050 #f4dc90 #fff6d0 #ffffff'), { r: 1.5, b: 0.1 }); // 角
    p.begin().chain([H(1, 4), H(6.4, 6.6), H(10.6, 5.6)], 3, 1.5).fill(W, { r: 2.4, b: -0.1 }); // 下巴
    p.begin().ell(...H(-0.6, -0.6), 7.4, 6.8).chain([H(3, 0), H(8.4, 0.6), H(12.4, -0.6)], 5.2, 3).fill(W, { r: 5, b: 0.1 }); p.begin().ell(...H(13, -2.2), 1.9, 1.9).fill(W, { r: 2, b: 0.24 }); // 鼻頭
    { const e = H(2.4, -2.4), E = H(3.4, -2.4); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) p.px(e[0] - 0.5 + u, e[1] - 0.5 + v, '#0c1c38'); p.px(e[0] - 0.5, e[1] - 0.5, '#fff2a0'); p.px(E[0] - 0.5, E[1] - 0.5, '#ffffff'); p.begin().chain([H(-1.4, -6), H(5.6, -4.6)], 1.5, 1.1).fill(W, { r: 1.4, b: 0.26 }); } // 眼睛、眉骨
    p.begin().chain([H(11.6, 1.8), H(9.6 + sin(a) * 1.2, 8.4), H(4, 12 + sin(a + 1) * 1.4)], 0.9, 0.6).fill(W, { r: 1, b: 0.3 }); // 鬍鬚
    return p.done();
  });

  // 飛出去的那一道。(x, y) 是中心（世界畫布的座標）
  function shot(c, st, e, x, y) {
    const dye = G.dyeNow(st), vx = Math.sign(e.vx), vy = Math.sign(e.vy), dir = vx ? (vx < 0 ? 2 : 3) : vy < 0 ? 1 : 0, D = dye && G.DYE[dye], put = (F, X, Y) => c.drawImage(F.im, Math.round((X - F.at[0]) * 2) / 2, Math.round((Y - F.at[1]) * 2) / 2);
    const glow = (col, r, a) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
    const back = e.t * 345; // 剛放出來時尾巴不要伸到主角身後
    if (e.hero === 1) {
      glow(D ? D.out : '90,200,255', 15, 0.34); put(dragon(dir, Math.floor(e.t * 18) % 8, dye), x, y);
      c.fillStyle = D ? D.light : '#c8f4ff'; for (let k = 0; k < 5; k++) { const u = (e.t * 3.2 + h1(k + 1)) % 1, q = 16 + u * 15; if (q > back + 6) continue; const s = (h1(k * 3 + 2) - 0.5) * 15, r = u < 0.6 ? 1.5 : 1; c.globalAlpha = 1 - u; c.fillRect(Math.round((x - vx * q + Math.abs(vy) * s) * 2) / 2, Math.round((y - vy * q + Math.abs(vx) * s + u * u * 7) * 2) / 2, r, r); } c.globalAlpha = 1;
      return;
    }
    glow(D ? D.out : '255,206,96', 15, 0.3);
    [[14, 5], [21, 3.6], [27, 2.4]].forEach(([q, r], k) => { if (q > back + 8) return; const w = sin(e.t * 26 + k * 1.7) * 2.2; c.globalAlpha = 0.85 - k * 0.22; put(puff(r * 1.5, dye), x - vx * q + Math.abs(vy) * w, y - vy * q + Math.abs(vx) * w); }); c.globalAlpha = 1;
    put(cloud(Math.floor(e.t * 22) % 8, dye), x, y);
  }

  // 集氣放開的那一圈：k＝0～1
  function burst(c, st, e, x, y, k) {
    const dye = G.dyeNow(st), D = dye && G.DYE[dye], o = 1 - (1 - k) * (1 - k), r = 8 + o * 44, a = 1 - k, ring = (r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, 0, TAU); c.stroke(); };
    c.save();
    if (e.kind === 'rainring') {
      const C = D ? D.out : '80,190,255'; c.globalCompositeOperation = 'lighter'; for (const [d, w, q] of [[0, 3, 0.7], [0.18, 2, 0.5], [0.36, 1, 0.4]]) { const u = k - d; if (u > 0) ring(8 + (1 - (1 - u) ** 2) * 46, w, `rgba(${C},${q * (1 - u)})`); } ring(r, 0.5, `rgba(240,252,255,${a})`); c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 18; i++) { const q = i / 18 * TAU + 0.2, l = (12 + h1(i) * 30) * o, X = x + cos(q) * l, Y = y + sin(q) * l * 0.62 - sin(k * Math.PI) * (10 + h1(i + 40) * 12); c.globalAlpha = a; c.fillStyle = i % 3 ? (D ? D.light : '#8ce0fa') : '#ffffff'; c.fillRect(Math.round(X * 2) / 2, Math.round(Y * 2) / 2, 1.5, k > 0.5 ? 2.5 : 2); } // 濺起來的雨點
    } else {
      const C = D ? D.out : '255,196,80'; c.globalCompositeOperation = 'lighter'; ring(r, 4 * a + 0.5, `rgba(${C},${0.6 * a})`); ring(r * 0.72, 2 * a + 0.5, `rgba(${C},${0.34 * a})`); ring(r, 0.5, `rgba(255,252,236,${a})`); c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, l = r * (0.94 + h1(i) * 0.14), s = (4.6 - (i % 3)) * (0.7 + k * 0.5), F = puff(Math.round(s * 2) / 2 * 1.5, dye); c.globalAlpha = Math.min(1, a * 1.3); c.drawImage(F.im, Math.round((x + cos(q) * l - F.at[0]) * 2) / 2, Math.round((y + sin(q) * l * 0.62 - k * 4 - F.at[1]) * 2) / 2); } // 貼著地面往外推的雲
    }
    c.restore();
  }

  // ═════ 狀態列紋章 ═════ 0 暗、1 亮、2 第三階段的暗、3 第三階段的亮
  const PLATE = R('#1c1430 #2e2348 #443662 #5e4e80 #8272a4'), SILVER = R('#4c5470 #8892b0 #c0c8de #e8eefa #ffffff'), GREY = R('#38343e #524e58 #6c6872 #86828c #a09ca6');
  const FIRE = R('#8c1420 #d4301c #f8662a #ffa850 #ffe8b0'), SKY = R('#2858a8 #4890dc #84c4f4 #c4e8fc #ffffff');
  const mark = (fire, n) => {
    const p = new Pen(), on = n & 1, big = n > 1, M = on ? (fire ? FIRE : SKY) : GREY;
    if (big) { for (const q of [0, 1, 2, 3]) { const a = q / 4 * TAU + TAU / 8; p.begin().ell(cos(a) * 15.6, sin(a) * 15.6, 3.4, 3.4).fill(on ? M : GREY, { r: 3, b: 0.06 }); } } // 四個角的珠子
    p.begin(); for (let q = 0; q < 4; q++) p.ell(cos(q / 4 * TAU) * 8, sin(q / 4 * TAU) * 8, 9.8, 9.8); p.ell(0, 0, 13.5, 13.5).fill(big ? (on ? SILVER : GREY) : on ? R('#3a2a58 #54407a #76609c #9c88c0 #c8b8e0') : GREY, { r: 2, b: 0 }); // 海棠花形的框
    p.begin(); for (let q = 0; q < 4; q++) p.ell(cos(q / 4 * TAU) * 7.6, sin(q / 4 * TAU) * 7.6, 7.8, 7.8); p.ell(0, 0, 11.2, 11.2).fill(on ? PLATE : R('#1a1822 #24222c #2e2c36 #383640 #46444e'), { r: 9, edge: 0.7, b: -0.04 });
    if (fire) { // 火焰：一大兩小的火舌，中間亮
      p.begin().poly([[-0.6, -13.4], [3.2, -8.4], [5, -4.4], [7, -7], [9, -1], [8.8, 4.6], [5.4, 9.2], [0, 10.8], [-5.4, 9.2], [-8.8, 4.6], [-8.6, -1.6], [-6.4, -6.6], [-4.6, -3.6], [-3.4, -8]], true).fill(M, { r: 6, b: 0.04 });
      p.begin().poly([[0.4, -3.6], [3.6, 1.4], [4, 5.2], [0, 8.8], [-4, 5.2], [-3.2, 2]], true).fill(on ? R('#ff9a30 #ffc850 #ffe890 #fffbe0 #ffffff') : GREY, { r: 3, b: 0.14, edge: 0.86 });
    } else { // 雲紋：一朵上鼓下平的雲，中間一道捲
      p.begin().ell(-6.4, 2.2, 4.8, 4.6).ell(6.6, 1.8, 5, 5).ell(-2.6, -3.6, 5.6, 5.4).ell(3.4, -2.8, 5, 5).ell(0, 2.4, 7, 4.6).fill(M, { r: 4.4, b: 0.18 });
      const Q = []; for (let k = 0; k <= 20; k++) { const u = k / 20, q = 0.9 - u * TAU * 1.12, r = 5.4 - u * 4.2; Q.push([-0.4 + cos(q) * r, 0.2 + sin(q) * r * 0.92]); } for (const [x, y] of Q) p.px(x - 0.5, y - 0.5, on ? '#2c60b4' : '#46444e');
      for (const [x, w] of [[-7, 5], [0, 7]]) for (let k = 0; k < w; k++) p.px(x + k, 9, on ? M[2] : M[2]);
    }
    return p.done().im;
  };
  G.spr.markFire = [0, 1, 2, 3].map(n => mark(true, n)); G.spr.markCloud = [0, 1, 2, 3].map(n => mark(false, n));

  // ═════ 射箭館 ═════ 主角拿的弓（從背後看，橫著往上射）：[0] 放鬆、[1] 拉滿；飛出去的箭
  const WOOD = R('#4a2414 #7c4422 #b06e34 #dca05c #f6d498'), FEATH = R('#8c1c20 #cc3830 #f07058 #ffb8a0 #ffffff'), TIP = R('#4c5468 #8890a8 #c4ccdc #f0f4fc #ffffff');
  const arrowAt = (p, y0) => { p.begin().cap(0, y0, 0.9, 0, y0 + 30, 0.9).fill(WOOD, { r: 1, b: 0.2 }); p.begin().poly([[0, y0 - 6], [3, y0 + 1.6], [-3, y0 + 1.6]]).fill(TIP, { r: 2 }); for (const s of [-1, 1]) p.begin().poly([[0, y0 + 21], [s * 3.6, y0 + 25], [s * 3.6, y0 + 31], [0, y0 + 28]]).fill(FEATH, { r: 1.6, b: 0.06 }); };
  const bow = pull => { const p = new Pen(), e = pull ? 7 : 3, m = pull ? 17 : 3; const str = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k <= n; k++) p.px(lerp(x0, x1, k / n), lerp(y0, y1, k / n), '#f4ecd8'); }; str(-25, e, 0, m); str(25, e, 0, m); if (pull) arrowAt(p, -14);
    for (const s of [-1, 1]) p.begin().chain([[0, -8], [s * 9, -7.4], [s * 17, -3.4], [s * 24, e - 1], [s * 27, e - 2]], 2.3, 1.2).fill(WOOD, { r: 2.2, b: 0.08 }); p.begin().cap(-3.6, -8, 2.8, 3.6, -8, 2.8).fill(FEATH, { r: 2.4, b: -0.1 }); return p.done(); };
  const flyArrow = () => { const p = new Pen(); arrowAt(p, -15); return p.done(); };

  G.powers = { shot, burst, cloud, dragon, bow: k => memo('bow' + k, () => bow(k)), arrow: () => memo('arrow', flyArrow) };
})();
