// 小瓶子：快 4 歲的小男生，喜歡恐龍、寶可夢、唱歌，很皮、愛挖鼻屎、不吃青菜、放屁很臭。102 公分、14 公斤；全家最矮、最快、血最少。一招一個題材，不重複。
{
  const INK = '#2a1d24', P = KAO.P, { clamp, lerp } = KAO, rad = Math.PI / 180;
  const ink = (g, lw = 6) => { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, fill = (g, c, lw = 6) => { if (lw) ink(g, lw); g.fillStyle = c; g.fill(); };
  const oval = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); }, path = (g, d, c, lw = 6) => { const p = new Path2D(d); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } g.fillStyle = c; g.fill(p); };
  const grip = (g, k, arm = 'af') => { const e = k[arm][1], h = k[arm][2]; g.translate(h.x, h.y); return Math.atan2(h.y - e.y, h.x - e.x); };

  // ---------- 鼻屎：挖出來黏在手指上，彈出去
  const snot = (g, r, a = 0) => { g.save(); g.rotate(a); g.beginPath(); for (let i = 0; i <= 28; i++) { const q = i / 28 * Math.PI * 2, d = r * (1 + 0.16 * Math.sin(q * 3 + 1)); g.lineTo(Math.cos(q) * d, Math.sin(q) * d * 0.9); } g.closePath(); fill(g, '#b7cf4a', 6); oval(g, -r * 0.3, -r * 0.35, r * 0.3, r * 0.2, -0.6); g.fillStyle = '#eef7a8'; g.fill(); g.restore(); };
  const pick = (g, { m, k, t, mv }) => { if (t < 9 || t >= mv.s) return; const a = grip(g, k), d = m.hand * 2.7, v = -0.5 * m.hand * k.dir; g.translate(Math.cos(a) * d - Math.sin(a) * v, Math.sin(a) * d + Math.cos(a) * v); const z = clamp((t - 8) / 4, 0, 1); g.scale(z, z); snot(g, 7); };
  const flySnot = (g, s) => { const d = s.dir; g.lineCap = 'round'; for (const [w, c] of [[11, INK], [6, '#b7cf4a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-d * 14, Math.sin(s.t * 0.7) * 5, -d * (20 + Math.min(14, s.t)), Math.sin(s.t * 0.7 + 1) * 6); g.stroke(); } const q = (s.t * 0.07) % 1; g.globalAlpha = 1 - q; oval(g, -d * (38 + q * 26), q * 16, 4, 4); fill(g, '#b7cf4a', 4); g.globalAlpha = 1; snot(g, 12, s.t * 0.3 * d); };

  // ---------- 三種討厭的青菜。原點在中間
  const VEG = [
    g => { path(g, 'M-7 2 L-9 22 Q0 27 9 22 L7 2 Z', '#b9dc86', 6); g.beginPath(); for (const [x, y, r] of [[-13, -2, 11], [13, -2, 11], [-7, -13, 11], [8, -13, 11], [0, -4, 12]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } fill(g, '#3f9a48', 7); g.fillStyle = '#6cc26a'; for (const [x, y] of [[-12, -7], [-3, -17], [9, -15], [1, -5], [14, -4]]) { oval(g, x, y, 3.6, 3); g.fill(); } },
    g => { path(g, 'M-4 -18 C-14 -30 -8 -36 -2 -24 C-4 -40 8 -40 3 -24 C12 -36 16 -26 5 -18 Z', '#4fae52', 5); path(g, 'M-12 -14 C-8 -22 10 -22 13 -14 C14 0 6 22 1 29 C-2 30 -14 4 -12 -14 Z', '#f58a2e', 6); g.strokeStyle = '#c9621a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-9, -6); g.lineTo(0, -5); g.moveTo(10, 3); g.lineTo(2, 4); g.moveTo(-4, 11); g.lineTo(2, 12); g.stroke(); },
    g => { path(g, 'M-3 -18 C-4 -28 2 -32 8 -30 L8 -25 C4 -26 4 -22 4 -17 Z', '#7a9a3a', 5); path(g, 'M0 -16 C12 -24 24 -14 20 2 C18 16 14 24 7 21 C4 26 -4 26 -7 21 C-14 24 -19 14 -21 2 C-24 -14 -12 -24 0 -16 Z', '#58b84a', 6); g.strokeStyle = '#2f8038'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-8, 2, -6, 17); g.moveTo(3, -14); g.quadraticCurveTo(11, 2, 8, 16); g.stroke(); oval(g, -14, -4, 3, 7, 0.2); g.fillStyle = '#c4eeb0'; g.fill(); },
  ];
  // 端著一盤青菜，往前一掀
  const plate = (g, { k, t, mv }) => {
    const a = grip(g, k), up = t >= mv.s, d = k.dir; if (t > mv.s + 12) return; g.translate(d * 9, 1); g.scale(0.78, 0.78); if (up) g.rotate(-d * (0.9 + (t - mv.s) * 0.03));
    if (!up) for (const [i, x, y] of [[1, -12, -16], [2, 13, -15], [0, 0, -18]]) { g.save(); g.translate(x, y + Math.sin(t * 0.9 + i) * 1.5); g.scale(0.62, 0.62); VEG[i](g); g.restore(); }
    path(g, 'M-29 -6 Q0 -1 29 -6 Q22 10 0 10 Q-22 10 -29 -6 Z', '#f6f1e6', 6); g.strokeStyle = '#6aa7d8'; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, 5, 22, 0); g.stroke();
  };
  const flyVeg = (g, s) => { g.rotate(s.t * (0.2 + s.i * 0.05) * s.dir); VEG[s.i](g); };

  // ---------- 恐龍頭套：臉從恐龍嘴巴裡露出來，嘴巴一張一合，後面拖一條尾巴
  const hood = (g, { m, k, t, mv }) => {
    const on = clamp(t / 5, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 6, 0, 1); if (on <= 0) return; const R = m.headR / 50, bite = t < mv.s ? 0.1 : 0.16 + 0.16 * Math.sin((t - mv.s) * 0.9), G = '#63b94a', wag = Math.sin(t * 0.8) * 8;
    g.save(); g.translate(k.hip.x, k.hip.y); g.scale(k.dir * R * on, R * on); path(g, `M-8 -16 C-30 -14 -46 -4 -74 ${-22 + wag} C-84 ${-26 + wag} -86 ${-14 + wag} -76 ${-8 + wag} C-54 14 -24 18 -6 12 Z`, G, 7); for (const [x, y] of [[-30, -11], [-50, -14 + wag * 0.5]]) path(g, `M${x - 8} ${y + 2} L${x - 5} ${y - 11} L${x + 6} ${y} Z`, '#f59a3c', 5); g.restore();
    g.translate(k.head.x, k.head.y); g.rotate(k.tilt * rad); g.scale(k.dir * R * on, R * on);
    for (const [x, y, a] of [[-30, -52, -0.5], [-52, -28, -1.05], [-60, 2, -1.5]]) { g.save(); g.translate(x, y); g.rotate(a); path(g, 'M-12 6 Q-4 -20 0 -20 Q4 -20 12 6 Z', '#f59a3c', 6); g.restore(); }
    // 下巴
    g.save(); g.translate(-22, 34); g.rotate(bite); path(g, 'M-20 -6 C-16 30 20 34 52 26 C74 22 82 12 76 4 C50 14 14 16 4 0 Z', G, 7); for (const x of [30, 46, 62]) path(g, `M${x - 6} ${12 - x * 0.06} L${x} ${-2 - x * 0.04} L${x + 6} ${11 - x * 0.07} Z`, '#fff', 4); g.restore();
    // 上半部：後腦杓＋額頭＋往前伸的嘴巴
    path(g, 'M-38 44 C-66 30 -70 -14 -52 -40 C-34 -66 6 -72 34 -58 C64 -58 88 -42 88 -24 C88 -12 76 -8 62 -10 C34 -20 0 -20 -14 -6 C-24 8 -22 26 -14 42 C-20 48 -30 48 -38 44 Z', G, 7);
    path(g, 'M-38 44 C-66 30 -70 -14 -52 -40 C-54 -8 -50 20 -24 47 C-30 48 -34 46 -38 44 Z', '#4c9a3c', 0); for (const [x, y] of [[20, -15], [36, -12], [52, -9], [68, -8]]) path(g, `M${x - 7} ${y - 3} L${x + 1} ${y + 12} L${x + 7} ${y - 1} Z`, '#fff', 4);
    oval(g, 26, -44, 11, 12); fill(g, '#fff', 6); oval(g, 30, -43, 5, 7); g.fillStyle = INK; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(12, -60); g.lineTo(36, -53); g.stroke(); oval(g, 74, -38, 3, 4); g.fill();
  };

  // ---------- 搖滾小歌星：玩具麥克風、從嘴巴傳出去的聲波、一路飛的音符
  const NOTE = ['#ff7f9a', '#ffc83a', '#5ac8f0', '#8fd46a', '#b58cf0'];
  const note = (g, c, two) => {   // 一顆音符；two 是兩顆連在一起的。原點是中間
    g.lineJoin = g.lineCap = 'round'; for (const [w, col] of [[10, INK], [4.5, c]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = w; const e = (w - 4.5) / 2; for (const x of two ? [-11, 9] : [-3]) { g.beginPath(); g.ellipse(x, 11, 6.5 + e, 5 + e, -0.35, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 5.5, 10); g.lineTo(x + 5.5, -13); g.stroke(); } g.beginPath(); if (two) { g.lineWidth = w + 2; g.moveTo(-5.5, -13); g.lineTo(14.5, -15); } else { g.moveTo(2.5, -13); g.quadraticCurveTo(5, -6, 12, -3); } g.stroke(); }
  };
  const mouthAt = (m, k) => { const a = k.tilt * rad, x = k.dir * 0.12 * m.headR, y = 0.62 * m.headR; return { x: k.head.x + x * Math.cos(a) - y * Math.sin(a), y: k.head.y + x * Math.sin(a) + y * Math.cos(a) }; };
  // 站著唱：麥克風停在嘴巴前下方（不蓋住張大的嘴），聲波往前一圈一圈傳出去，音符往上飄滿頭頂
  const AIM = -0.15, sing = (g, { m, k, t, mv }) => {
    const d = k.dir, M = mouthAt(m, k), h = k.af[2], on = clamp((t - 7) / 5, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 9, 0, 1);
    if (on > 0) {
      g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 0.07 + i / 3) % 1, e = 24 + q * 62, c = d > 0 ? AIM : Math.PI - AIM; g.globalAlpha = on * Math.min(1, (1 - q) * 2.2); for (const [w, col] of [[11, INK], [6, '#fff3b0']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(M.x, M.y, e, c - 0.66, c + 0.66); g.stroke(); } }
      for (let i = 0; i < 6; i++) { const q = (t * 0.042 + i / 6) % 1, a = AIM + [-2.3, -0.45, 0.35, -1.25, -0.85, -1.8][i], e = 44 + q * 70; g.save(); g.globalAlpha = on * Math.min(1, q * 6, (1 - q) * 3); g.translate(M.x + d * Math.cos(a) * e, M.y + Math.sin(a) * e + Math.sin(t * 0.3 + i * 2) * 5); g.rotate(Math.sin(t * 0.25 + i) * 0.25); note(g, NOTE[i % 5], i % 2); g.restore(); }
      g.globalAlpha = 1;
    }
    if (t < 2) return; const tx = M.x + d * m.headR * 0.46, ty = M.y + m.headR * 0.28, a = Math.atan2(ty - h.y, tx - h.x), L = clamp(Math.hypot(tx - h.x, ty - h.y) - 5, 11, 22);
    g.translate(h.x, h.y); g.rotate(a); g.scale(0.88, 0.88); path(g, `M-12 -4.5 L${L} -6 L${L} 6 L-12 4.5 Z`, '#ffc83a', 6); oval(g, L + 5, 0, 9, 9.5); fill(g, '#c9d2dc', 6); g.strokeStyle = '#8592a3'; g.lineWidth = 1.8; for (const y of [-3.5, 1, 5]) { g.beginPath(); g.moveTo(L - 1, y); g.lineTo(L + 11, y); g.stroke(); } box(g, L - 4, 12);
  };
  const box = (g, x, h) => { g.beginPath(); g.roundRect(x, -h / 2 - 1, 4.5, h + 2, 2); fill(g, '#ff7f9a', 3); };

  // ---------- 枕頭大戰：抓著枕頭的一角往下砸，砸下去羽毛亂飛
  const PILLOW = 0.15, feather = (g, x, y, a, z) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); path(g, 'M-11 2 C-6 -8 6 -8 13 0 C6 6 -6 7 -11 2 Z', '#fff', 5); g.strokeStyle = '#b9c6d8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 1.5); g.lineTo(7, -0.5); g.stroke(); g.restore(); };
  const pillow = (g, { k, t, mv }) => {
    const n = t - mv.s, h = k.af[2], x = h.x, y = h.y, sq = n >= 0 && n < 6 ? 1 - 0.16 * Math.sin(n / 6 * Math.PI) : 1; g.save(); const up = clamp(-n / 3, 0, 1), a0 = grip(g, k), a = k.dir > 0 ? a0 : a0 < 0 ? a0 + Math.PI * 2 : a0, top = k.dir > 0 ? -1.15 : Math.PI + 1.15; g.rotate(lerp(a, top, up) - Math.PI / 2);   // 舉起來的時候枕頭朝上，不擋臉
    g.scale(k.dir * (2 - sq), sq);
    path(g, 'M-25 2 C-31 -6 -24 -10 -17 -5 C-6 -1 6 -1 17 -5 C24 -10 31 -6 25 2 C21 14 21 28 25 40 C31 48 24 52 17 47 C6 43 -6 43 -17 47 C-24 52 -31 48 -25 40 C-21 28 -21 14 -25 2 Z', '#fff6dc', 7); g.fillStyle = '#ffd25a'; for (const [u, v, z] of [[-9, 11, 6], [9, 20, 7], [-8, 32, 5.5]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, e = i % 2 ? z * 0.45 : z; g.lineTo(u + Math.cos(q) * e, v + Math.sin(q) * e); } g.closePath(); g.fill(); } g.restore();
    if (n >= 0) for (let i = 0; i < 7; i++) { const q = (n + 2) / 24, v = [-1.35, -1.05, -0.75, -0.3, 0.4, 0.9, 0.05][i], e = 26 + Math.sqrt(q) * (62 + i % 3 * 16); g.globalAlpha = clamp((1 - q) * 2.5, 0, 1); feather(g, x + k.dir * (24 + Math.cos(v) * e), y + 14 + Math.sin(v) * e * 0.8 + q * q * 40, v + n * 0.12 * (i % 2 ? 1 : -1), 0.9 + i % 3 * 0.15); } g.globalAlpha = 1;
  };

  // ---------- 浴巾超人：他們家那種連帽浴巾，頭套進去、全身包住，只露出臉和拳頭。cape 是飄在後面的那一片（畫在人後面），wrap 是包在前面的和帽子
  const cape = (g, { m, k, t, mv }) => {
    const n = t - mv.s, d = k.dir, z = m.H / 151, fall = clamp((n - 15) / 10, 0, 1), a = n < 0 ? 0.5 : lerp(0.62, 2.3, fall), L = (n < 0 ? 50 : 74) * z, wave = i => Math.sin(t * 0.55 + i * 1.7) * (n < 0 ? 2 : 6) * z;
    if (n >= 0 && n < 17) { g.save(); g.globalAlpha = clamp((17 - n) / 6, 0, 1); g.lineCap = 'round'; for (const [x, y, l] of [[-34, 2, 40], [-16, 14, 56], [4, 20, 60], [22, 14, 44]]) for (const [w, c] of [[9, INK], [4.5, '#fff3b0']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(k.lf[2].x + d * x, k.y + y); g.lineTo(k.lf[2].x + d * (x - l * 0.34), k.y + y + l * Math.min(1, n / 5)); g.stroke(); } g.restore(); }
    g.translate(k.neck.x - d * 3, k.neck.y + 6); g.scale(d, 1); g.rotate(a); const W0 = 11 * z, W1 = 30 * z, e = [[-W1 + wave(0), L], [-W1 * 0.35, L + 7 * z + wave(1)], [W1 * 0.35, L - 2 * z + wave(2)], [W1 + wave(3), L + 3 * z]];
    const shape = () => { g.beginPath(); g.moveTo(-W0, -4); g.bezierCurveTo(-W0 * 1.4, L * 0.3, -W1 * 0.8 + wave(5), L * 0.6, ...e[0]); g.quadraticCurveTo(-W1 * 0.7, L + 9 * z, ...e[1]); g.quadraticCurveTo(0, L + 4 * z, ...e[2]); g.quadraticCurveTo(W1 * 0.7, L - 4 * z, ...e[3]); g.bezierCurveTo(W1 * 0.9 + wave(4), L * 0.6, W0 * 1.4, L * 0.3, W0, -4); g.closePath(); };
    shape(); fill(g, '#8fd3ee', 7); g.save(); shape(); g.clip(); g.fillStyle = '#62b2d6'; g.fillRect(-W1 * 1.6, -9, W1 * 1.1, L * 1.4); g.strokeStyle = '#ffffff'; g.lineWidth = 4.5 * z; for (const q of [0.68, 0.82]) { g.beginPath(); g.moveTo(-W1 * 1.3, L * q + wave(0) * 0.4); g.quadraticCurveTo(0, L * q + 6 * z, W1 * 1.3, L * q + wave(3) * 0.4); g.stroke(); } g.restore();
  };

  const wrap = (g, { m, k, t, mv }) => {
    const n = t - mv.s, d = k.dir, z = m.H / 151, on = clamp((t - 1) / 4, 0, 1), fall = clamp((n - 15) / 10, 0, 1), W = (16 + 5 * fall + (n < 0 ? 4 : 0)) * z, foot = { x: (k.lf[1].x + k.lb[1].x) / 2, y: (k.lf[1].y + k.lb[1].y) / 2 }, N = { x: k.neck.x, y: k.neck.y - 2 }, L = (Math.hypot(foot.x - N.x, foot.y - N.y) + 9 * z) * (0.3 + 0.7 * on) * (1 - 0.16 * fall), wave = i => Math.sin(t * 0.55 + i * 1.9) * (n < 0 ? 0.8 : 2.6) * z;
    g.save(); g.translate(N.x, N.y); g.rotate(Math.atan2(foot.y - N.y, foot.x - N.x) - Math.PI / 2); g.scale(d, 1); const A = [-W * 1.18 + wave(0), L], B = [W * 1.12 + wave(2), L + wave(1)], body = () => { g.beginPath(); g.moveTo(-9 * z, 5); g.bezierCurveTo(-W * 1.05, L * 0.2, -W * 1.05, L * 0.6, ...A); g.quadraticCurveTo(-W * 0.55, L + 6 * z + wave(3), 0, L + 2 * z + wave(1)); g.quadraticCurveTo(W * 0.6, L + 6 * z + wave(0), ...B); g.bezierCurveTo(W * 1.05, L * 0.6, W * 1.05, L * 0.2, 9 * z, 5); g.closePath(); };
    body(); fill(g, '#8fd3ee', 7); g.save(); body(); g.clip(); g.fillStyle = '#62b2d6'; g.beginPath(); g.moveTo(-W * 2, -9); g.lineTo(-W * 0.5, -9); g.quadraticCurveTo(-W * 0.75, L * 0.5, -W * 0.45, L * 1.3); g.lineTo(-W * 2, L * 1.3); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 4 * z; for (const q of [0.7, 0.86]) { g.beginPath(); g.moveTo(-W * 1.5, L * q); g.quadraticCurveTo(0, L * q + 7 * z, W * 1.5, L * q); g.stroke(); } g.restore(); g.restore();
    const R = m.headR / 50; g.translate(k.head.x, k.head.y - 70 * z * (1 - on)); g.rotate(k.tilt * rad); g.scale(d * R, R); if (on <= 0) return;   // 帽子從上面套下來
    const out = 'M-20 47 C-50 42 -56 2 -46 -22 C-50 -34 -50 -44 -45 -52 C-36 -50 -28 -50 -20 -50 C18 -60 48 -32 46 4 C45 26 36 40 24 47 C8 53 -6 53 -20 47 Z', hole = 'M-8 40 C-32 31 -37 -4 -25 -21 C-8 -33 18 -32 28 -16 C34 4 32 27 20 38 C12 45 0 45 -8 40 Z', p = new Path2D(out + hole);
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK; g.stroke(new Path2D(out)); g.fillStyle = '#8fd3ee'; g.fill(p, 'evenodd'); g.save(); g.clip(p, 'evenodd'); path(g, 'M-60 60 L-60 -60 L-30 -60 C-46 -20 -44 24 -8 60 Z', '#62b2d6', 0); g.restore(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(new Path2D(hole)); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke(new Path2D(hole));
  };


  // ---------- 恐龍玩具（自己設計的，不是別人家的角色）：藍色胖胖的身體、橘色背鰭，勝利時舉高高的玩具。原點在腳底，面向右，高約 260；open 嘴巴張多大
  const dino = (g, open = 0, t = 0) => {
    const B = '#45a6d0', B2 = '#2f86b4', C = '#ffeccb', S = '#ff9a3c'; g.lineJoin = g.lineCap = 'round';
    for (const [x, y, a, z] of [[-6, -240, -0.35, 1], [-34, -206, -0.95, 1.1], [-48, -168, -1.2, 1.2], [-62, -126, -1.15, 1.2], [-88, -84, -0.8, 1], [-122, -66, -0.35, 0.8]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); path(g, 'M-17 12 Q-5 -24 0 -24 Q5 -24 17 12 Z', S, 8); g.restore(); }
    path(g, 'M-34 -46 Q-54 -4 -32 0 L4 0 Q12 -14 2 -40 Z', B2, 8);
    path(g, 'M52 -12 C78 -50 76 -112 52 -156 C30 -190 -22 -186 -46 -140 C-64 -104 -84 -66 -150 -74 C-172 -76 -176 -58 -160 -46 C-122 -18 -80 -8 -44 -10 C-10 -4 30 -4 52 -12 Z', B, 9);
    g.save(); g.clip(new Path2D('M52 -12 C78 -50 76 -112 52 -156 C30 -190 -22 -186 -46 -140 C-64 -104 -84 -66 -150 -74 C-172 -76 -176 -58 -160 -46 C-122 -18 -80 -8 -44 -10 C-10 -4 30 -4 52 -12 Z')); oval(g, 48, -74, 40, 74); g.fillStyle = C; g.fill(); g.strokeStyle = '#e6c596'; g.lineWidth = 4; for (const y of [-112, -84, -56, -30]) { g.beginPath(); g.moveTo(14, y); g.quadraticCurveTo(44, y + 9, 80, y); g.stroke(); } path(g, 'M-170 -40 C-110 -10 -40 -20 10 -30 L20 10 L-170 10 Z', B2, 0); g.restore();
    path(g, 'M4 -44 C-2 -10 0 0 12 0 L54 0 Q66 -2 62 -14 C56 -24 44 -24 42 -44 Z', B, 8); g.fillStyle = '#fff'; for (const x of [40, 51]) { oval(g, x, -4, 4.5, 4); g.fill(); }
    // 下巴 → 嘴巴裡面 → 上半顆頭
    g.save(); g.translate(2, -184); g.rotate(open * 0.5); path(g, 'M-22 -14 C-22 24 24 38 72 30 C106 26 124 14 118 0 L20 -14 Z', B, 9); path(g, 'M10 -6 L112 4 C96 16 50 20 10 8 Z', '#a8323e', 0); oval(g, 62, 8, 34, 7); g.fillStyle = '#f08a8a'; g.fill(); for (const x of [84, 104]) path(g, `M${x - 8} 4 L${x} -11 L${x + 8} 5 Z`, '#fff', 5); g.restore();
    if (open > 0.1) { g.save(); g.translate(2, -184); path(g, `M-4 -10 L118 -8 L${118 * Math.cos(open * 0.5)} ${118 * Math.sin(open * 0.5)} L10 2 Z`, '#8e2733', 0); g.restore(); }
    g.save(); g.translate(2, -184); g.rotate(-open * 0.16); path(g, 'M-30 8 C-44 -46 -8 -88 44 -82 C64 -80 76 -70 84 -58 C116 -58 138 -40 136 -18 C134 -2 118 2 98 -2 C60 -8 20 -4 4 12 C-8 22 -26 22 -30 8 Z', B, 9); for (const x of [56, 76, 96, 115]) path(g, `M${x - 8} -7 L${x + 1} 10 L${x + 9} -4 Z`, '#fff', 5);
    oval(g, 46, -46, 17, 19); fill(g, '#fff', 7); oval(g, 52, -44, 8, 11); g.fillStyle = INK; g.fill(); oval(g, 55, -49, 3, 3.5); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(24, -74); g.lineTo(62, -64); g.stroke(); oval(g, 118, -36, 4, 5); g.fillStyle = INK; g.fill(); oval(g, 14, -24, 12, 8); g.fillStyle = 'rgba(255,140,130,.6)'; g.fill(); g.restore();
    const w = Math.sin(t * 0.3) * 4; path(g, `M34 -132 C52 -134 72 -128 84 ${-118 + w} C92 ${-112 + w} 86 ${-100 + w} 76 ${-103 + w} C62 -108 46 -106 34 -108 Z`, B, 7);
  };
  // ---------- 大怪獸（自己設計的，特攝片裡人穿皮套演的那種怪獸）：紫色粗皮、三支角、胸前一片一片的甲、背上黃水晶。原點在腳底，面向右，高約 290；glow 水晶發亮的程度
  const KB = 'M62 -12 C88 -52 86 -108 66 -148 C54 -186 30 -206 -6 -202 C-46 -198 -62 -164 -66 -122 C-72 -80 -78 -40 -54 -12 C-20 2 34 2 62 -12 Z';
  const kaiju = (g, open = 0, t = 0, glow = 0) => {
    const B = '#7a68b4', B2 = '#574790', C = '#f0cf8a', H = '#fff0cf', w = Math.sin(t * 0.3) * 4, claw = (x, y, a, z = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); path(g, 'M-6 -3 Q6 -9 17 1 Q5 6 -6 5 Z', H, 5); g.restore(); }; g.lineJoin = g.lineCap = 'round';
    // 尾巴：尾端翹起來，上面有刺
    for (const [x, y, a] of [[-112, -44, -0.5], [-146, -40, -0.3], [-184, -66, -1.2]]) { g.save(); g.translate(x, y + w * 0.5); g.rotate(a); path(g, 'M-12 8 L0 -22 L12 8 Z', H, 7); g.restore(); }
    path(g, `M-34 -92 C-74 -74 -98 -36 -146 -38 C-166 -40 -172 -62 -164 ${-84 + w} C-196 ${-76 + w} -208 -24 -176 -8 C-126 14 -62 2 -20 -8 Z`, B2, 9);
    // 背上的水晶，噴光線之前會亮
    for (const [x, y, a, z] of [[-34, -214, -0.5, 1], [-60, -178, -0.95, 1.25], [-70, -132, -1.25, 1.3], [-76, -86, -1.3, 1.1]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); path(g, 'M-15 12 L-11 -24 L1 -42 L12 -22 L16 12 Z', glow > 0.5 ? '#fff6b0' : '#ffc93a', 7); path(g, 'M-4 10 L-1 -32 L8 -20 L10 10 Z', glow > 0.5 ? '#ffffff' : '#ffe58a', 0); g.restore(); }
    // 後面的手和腳
    path(g, 'M50 -138 C78 -140 96 -130 108 -112 C112 -98 98 -90 88 -98 C74 -110 60 -112 48 -110 Z', B2, 8); claw(104, -112, -0.3, 0.9); claw(104, -102, 0.35, 0.9);
    path(g, 'M20 -50 C22 -20 26 0 38 0 L82 0 Q94 -3 88 -16 C80 -26 70 -28 66 -50 Z', B2, 8); for (const x of [68, 82]) claw(x, -5, 0.15, 0.8);
    path(g, KB, B, 9); g.save(); g.clip(new Path2D(KB)); path(g, 'M-90 -210 L-44 -196 C-62 -120 -58 -50 -20 4 L-90 10 Z', B2, 0);
    // 胸前的甲：一片疊一片
    for (let i = 5; i >= 0; i--) { const y = -158 + i * 27, e = 30 + Math.sin(i / 5 * 2.4 + 0.35) * 20; path(g, `M${46 - e} ${y} Q46 ${y + 20} ${52 + e} ${y} L${52 + e} ${y + 26} Q46 ${y + 46} ${46 - e} ${y + 26} Z`, i % 2 ? '#e4ba6c' : C, 5); }
    for (const [x, y, e] of [[-32, -128, 9], [-18, -98, 6], [-40, -84, 7], [-24, -56, 8], [-8, -142, 5]]) { oval(g, x, y, e, e * 0.8); g.fillStyle = '#9c8ad2'; g.fill(); } g.restore(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(new Path2D(KB));
    path(g, 'M-40 -62 C-50 -26 -48 0 -34 0 L16 0 Q30 -3 25 -17 C16 -28 6 -32 6 -58 C0 -78 -32 -80 -40 -62 Z', B, 8); for (const x of [-4, 10, 22]) claw(x, -5, 0.15, 0.9);
    // 頭：下巴 → 嘴巴裡面 → 後面那支角 → 上半顆頭 → 前面那支角
    g.save(); g.translate(6, -196); const horn = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); path(g, 'M-15 10 C-20 -22 -6 -48 26 -58 C14 -40 14 -16 17 8 Z', c, 8); g.lineWidth = 3.5; g.strokeStyle = '#d9b777'; for (const q of [-8, -24]) { g.beginPath(); g.moveTo(-10 - q * 0.08, q); g.quadraticCurveTo(2, q + 6, 12, q - 2); g.stroke(); } g.restore(); };
    horn(50, -72, 0.2, '#e8cf9c');
    g.save(); g.rotate(open * 0.5); path(g, 'M-26 -14 C-26 28 18 42 66 36 C98 32 116 20 112 2 L16 -14 Z', B, 9); path(g, 'M8 -6 L106 4 C90 18 48 22 8 8 Z', '#a8323e', 0); oval(g, 58, 9, 30, 7); g.fillStyle = '#f08a8a'; g.fill(); for (const [x, z] of [[64, 0.8], [96, 1.3]]) path(g, `M${x - 8 * z} 4 L${x} ${4 - 16 * z} L${x + 8 * z} 5 Z`, '#fff', 5); g.restore();
    if (open > 0.1) path(g, `M-4 -10 L112 -8 L${112 * Math.cos(open * 0.5)} ${112 * Math.sin(open * 0.5)} L10 2 Z`, '#8e2733', 0);
    g.save(); g.rotate(-open * 0.16); path(g, 'M-34 12 C-50 -44 -20 -88 34 -86 C60 -86 78 -76 88 -58 C112 -58 130 -44 128 -20 C126 -4 110 0 92 -3 C58 -9 18 -5 2 12 C-10 24 -30 26 -34 12 Z', B, 9); for (const [x, z] of [[50, 0.8], [70, 0.8], [90, 0.8], [110, 1.3]]) path(g, `M${x - 8 * z} -6 L${x + 1} ${-5 + 15 * z} L${x + 9 * z} -4 Z`, '#fff', 5);
    path(g, 'M92 -56 C96 -74 106 -86 122 -92 C118 -76 120 -62 124 -48 C114 -56 102 -58 92 -56 Z', H, 7); oval(g, 112, -34, 4, 5); g.fillStyle = INK; g.fill();
    path(g, 'M30 -52 C44 -60 62 -54 76 -38 C64 -26 38 -26 30 -52 Z', glow > 0.5 ? '#fffbd0' : '#ffe04a', 7); oval(g, 56, -41, 5.5, 8); g.fillStyle = '#c8321e'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.beginPath(); g.moveTo(22, -66); g.lineTo(78, -46); g.stroke();
    for (const [x, y, e] of [[-14, -18, 7], [0, -2, 5], [-20, -40, 5]]) { oval(g, x, y, e, e * 0.8); g.fillStyle = '#9c8ad2'; g.fill(); } horn(2, -72, -0.28, H); g.restore(); g.restore();
    // 前面的手：肩膀上有刺
    path(g, `M-4 -158 C26 -166 52 -148 76 ${-132 + w} C90 ${-122 + w} 86 ${-104 + w} 70 ${-106 + w} C46 -110 20 -114 -6 -122 Z`, B, 8); for (const [y, a] of [[-130, -0.35], [-120, 0.1], [-109, 0.55]]) claw(78, y + w, a); for (const [x, y, a] of [[2, -158, -0.15], [24, -154, 0.25]]) { g.save(); g.translate(x, y); g.rotate(a); path(g, 'M-9 6 L0 -18 L9 6 Z', H, 6); g.restore(); }
  };
  // 扭蛋：下半顆紫色、上半顆透明，看得到裡面有小怪獸
  const capsule = g => { g.beginPath(); g.arc(0, 0, 16, 0, 7); fill(g, '#e9f8ff', 6); g.save(); g.translate(-1, 9); g.scale(0.068, 0.068); kaiju(g); g.restore(); g.beginPath(); g.arc(0, 0, 16, 0.12, Math.PI - 0.12); g.closePath(); fill(g, '#8a6ad8', 3); g.beginPath(); g.arc(0, 0, 11, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); };
  const holdCapsule = (g, { k, t, mv }) => { if (t >= mv.s) return; grip(g, k); g.translate(0, -16); capsule(g); };
  // 召喚：扭蛋往後飛 → 一閃 → 怪獸從後面站起來 → 背上的水晶亮起來 → 噴光線。s 的原點是怪獸的嘴巴
  const MOUTH = [78, -156], LEAD = 34, LIFE = 84;
  const rise = (g, s) => {
    const d = s.dir, t = s.t, y0 = -s.y; if (t < 10) { const q = t / 10; g.translate(d * (-106 - 20 * q), y0 - 62 - Math.sin(q * 3.1) * 110 + q * 46); g.rotate(-t * 0.5 * d); capsule(g); return; }
    const up = clamp((t - 11) / 8, 0, 1), end = clamp((LIFE - t) / 8, 0, 1), z = (0.3 + 0.7 * up + Math.sin(up * 3.14) * 0.14) * (0.4 + 0.6 * end), open = t < LEAD - 8 ? 0 : t < LEAD ? 0.25 : t < LIFE - 8 ? 1 : 0.2, back = t > LEAD - 10 && t < LEAD ? -0.09 * (1 - (LEAD - t) / 10) : t >= LEAD ? 0.03 + Math.sin(t * 1.3) * 0.008 : 0;
    g.translate(-d * 108, y0); g.scale(d, 1); if (t < 24) { g.save(); g.globalAlpha = 1 - (t - 10) / 14; g.translate(0, -110); g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = (i % 2 ? 90 : 190) * (0.6 + (t - 10) * 0.05); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = '#fff8d0'; g.fill(); g.restore(); }
    g.globalAlpha = end; g.rotate(back); g.scale(z, z); kaiju(g, open, t, t > LEAD - 12 && t < LEAD ? (t >> 1) % 2 : t >= LEAD && t < LIFE - 8 ? 1 : 0);
  };
  // 破壞光線：中間白、外面紫，邊緣跳動，旁邊竄出閃電，末端炸開
  const ray = (g, s) => {
    const w = s.mv.shot, n = s.t - LEAD, hot = clamp((s.t - LEAD + 8) / 8, 0, 1), off = clamp((LIFE - 4 - s.t) / 8, 0, 1); if (hot <= 0 || off <= 0) return;
    if (n < 0) { g.translate(-s.dir * 6, -12); for (const [z, c] of [[1.35, 'rgba(160,120,255,.45)'], [1, '#b894ff'], [0.55, '#fff']]) { oval(g, 0, 0, 26 * hot * z, 26 * hot * z); g.fillStyle = c; g.fill(); } return; }
    const L = Math.hypot(...w.beam) * clamp(n / 7, 0, 1) + 10, T = s.t >> 1, rnd = i => { const q = Math.sin(i * 127.1 + T * 311.7) * 43758.5; return q - Math.floor(q); }, N = 22; g.rotate(Math.atan2(w.beam[1], w.beam[0] * s.dir)); g.lineJoin = g.lineCap = 'round';
    // 一條光：邊緣一直跳動；末端炸開成一團尖尖的光
    const bar = (h, c, e) => { g.fillStyle = c; g.beginPath(); for (const v of [-1, 1]) for (let q = 0; q <= N; q++) { const i = v < 0 ? q : N - q, u = i / N; g.lineTo(u * L, v * off * (h * (0.62 + 0.38 * Math.min(1, u * 3)) + e + (i % 2 ? 1 : -1) * (1.5 + h * 0.13 * rnd(i + v * 40)))); } g.closePath(); g.fill(); };
    const burst = (z, c, e) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11, q = ((i % 2 ? 0.6 : 0.95 + 0.4 * rnd(i >> 1)) * z + e) * off; g.lineTo(L + Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }, muzzle = (z, c) => { oval(g, 0, 0, z * off, z * off); g.fillStyle = c; g.fill(); };
    for (const [h, z, b, c, e] of [[32, 62, 34, INK, 5], [32, 62, 34, '#6f3fe0', 0], [22, 44, 26, '#b48cff', 0], [12, 28, 17, '#ffffff', 0]]) { bar(h, c, e); burst(z, c, e * 1.4); muzzle(b + e, c); }
    // 閃電：從光裡面竄出來的短短鋸齒
    for (let i = 0; i < 6; i++) { const v = i % 2 ? 1 : -1, x = (0.1 + 0.14 * i + 0.06 * rnd(i + 9)) * L, y = v * 24 * off, pts = [[0, 0], [16, v * 20], [22, v * 9], [44, v * (26 + 16 * rnd(i + 3))]]; for (const [q, c] of [[11, INK], [5, '#ffe65a']]) { g.lineWidth = q; g.strokeStyle = c; g.globalAlpha = off; g.beginPath(); for (const [a, b] of pts) g.lineTo(x + a, y + b); g.stroke(); } } g.globalAlpha = 1;
  };
  // 勝利：把恐龍玩具舉高高
  const toy = (g, { m, k, t }) => { const h = k.af[2]; g.translate(h.x + k.dir * 7, h.y - 2 - Math.abs(Math.sin(t * 0.13)) * 3); g.rotate(Math.sin(t * 0.13) * 0.1); g.scale(k.dir * 0.18, 0.18); dino(g, 0.5 + 0.5 * Math.sin(t * 0.26), t); };

  // ---------- 臭屁雲：一整朵連在一起的雲，慢慢變大、往前飄、留在原地
  const PUFF = [[-0.62, 0.3, 0.42], [-0.5, -0.28, 0.46], [0, -0.52, 0.5], [0.52, -0.26, 0.47], [0.64, 0.28, 0.42], [0.1, 0.42, 0.5], [0, 0, 0.62]];
  const stink = (g, s) => {
    const fade = clamp(s.out / 22, 0, 1), R = s.r, d = s.dir, t = s.t, blob = (grow, c, dx = 0, dy = 0, z = 1) => { g.fillStyle = c; g.beginPath(); PUFF.forEach(([x, y, r], i) => { const q = R * r * z * (1 + 0.07 * Math.sin(t * 0.13 + i * 1.7)) + grow, px = (x * R + Math.sin(t * 0.07 + i) * 4) * z + dx, py = (y * R + Math.cos(t * 0.09 + i * 2) * 3) * z + dy; g.moveTo(px + q, py); g.arc(px, py, q, 0, 7); }); g.fill(); };
    g.globalAlpha = fade * 0.92; for (let i = 0; i < 5; i++) { const q = (t * 0.02 + i * 0.2) % 1, x = (i - 2) * R * 0.34, y = -R * (0.8 + q * 0.5); g.globalAlpha = fade * (1 - q); g.lineCap = 'round'; for (const [w, c] of [[9, INK], [5, '#a9bd3c']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let j = 0; j <= 8; j++) g.lineTo(x + Math.sin(j * 0.9 + t * 0.12) * 6, y - j * 4); g.stroke(); } }
    g.globalAlpha = fade * 0.94; blob(4, '#5d6a1e'); blob(0, '#a9bd3c'); blob(0, '#cfdd5e', -d * R * 0.04, -R * 0.08, 0.84); g.lineWidth = 5; g.strokeStyle = '#8a9c2c'; for (const [x, y, r, a] of [[-0.34, -0.1, 0.2, 0], [0.36, 0.06, 0.17, 2], [0.02, -0.36, 0.14, 4]]) { g.beginPath(); for (let i = 0; i <= 18; i++) { const q = a + i * 0.5 + t * 0.05, e = r * R * (1 - i / 20); g.lineTo(x * R + Math.cos(q) * e, y * R + Math.sin(q) * e); } g.stroke(); }
    if (t < 34) { const q = Math.min(1, t / 5); g.globalAlpha = Math.min(1, (34 - t) / 8); g.save(); g.translate(d * 92, -R - 22); g.rotate(-0.06); KAO.text(g, '噗——！', 0, 0, 54 * q, { col: '#f3f7a0' }); g.restore(); } g.globalAlpha = 1;
  };
  // 放出來的瞬間，屁股後面的氣
  const poot = (g, { k, t, mv }) => { const n = t - mv.s; if (n < 0) { if (t > 8) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.9); g.lineCap = 'round'; for (const s of [-1, 0, 1]) for (const [w, c] of [[8, INK], [4, '#cfdd5e']]) { const x = k.hip.x - k.dir * (17 + 3 * (t % 4)), y = k.hip.y + 2 + s * 11; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x - k.dir * 9, y + s * 4); g.stroke(); } } } };

  KAO.addFighter({
    id: 'xiaopingzi', name: '小瓶子', title: '快要四歲，天不怕地不怕，只怕青菜',
    about: {
      dl: [['年紀', '快 4 歲'], ['家庭', 'juju 和安妮的小孩'], ['興趣', '恐龍、寶可夢、唱歌'], ['個性', '很皮，愛挖鼻屎，不吃青菜，放屁很臭'], ['身材', '102 公分、14 公斤，偏瘦'], ['類型', '搗蛋型：最矮、最快、跳最高，血最少']],
      list: [
        '外觀：黑色的短短頭髮、兩側推短、瀏海斜斜撥到一邊，圓圓的耳朵，露牙大笑；胸前有恐龍圖案的白 T 恤、淺藍寬牛仔褲，腳上一雙綠色毛毛蟲鞋：鞋面一條一條的波浪紋、厚厚的白鞋底、橘色後跟，鞋舌有小耳朵和瞇瞇眼。',
        '動作：開場在挖鼻屎；贏了把恐龍玩具舉高高。',
        '招式一招一個題材：挖鼻屎（彈鼻屎）、不吃青菜（我不吃青菜）、恐龍（暴龍衝撞）、唱歌（搖滾小歌星）、很皮（浴巾超人、枕頭大戰）、召喚寵物（出來吧，大怪獸）、放屁（超級臭屁）。',
        '打法：手短，站著互打會吃虧，要一直跑、一直丟。遠的時候彈鼻屎，對手跳就丟青菜（三種菜飛的高低不一樣）；中距離用暴龍衝撞；對手倒在地上就唱歌存氣；對手跳過來就用浴巾超人；在牆邊放一朵臭屁，對手走不過來。',
      ],
    },
    body: { cm: 102, head: 1.08, build: 0.9, belly: 0, arms: 1.06, legs: 1, feet: 1.25 },
    head: { img: Object.fromEntries(['normal', 'attack', 'hurt', 'win', 'focus', 'tease', 'strain', 'sing'].map(f => [f, f === 'normal' ? 'xiaopingzi.png' : `xiaopingzi_${f}.png`])), skin: '#ffdcb8', hair: '#2a2328' },
    outfit: { top: '#fbfbf8', bottom: '#9dbfd8', shoes: '#3f9478', sole: '#f6f1e2', sleeve: 'short', pants: 'long', collar: 'round', print: '#3d9fd0' },
    alt: { top: '#ffe08a', bottom: '#6f8a5a', shoes: '#e8664e', print: '#4f9a4a' },
    // 胸前的恐龍圖案：藍色小暴龍，跟勝利時舉的玩具是同一隻
    // 毛毛蟲鞋：鞋面的波浪紋、橘色後跟、一節一節的鞋底；top 是褲管外面的鞋舌，有耳朵和瞇瞇眼
    drawShoe(g, { ft, tp, cu, F, u, w, o, top, tint }) {
      const S = (pts, col, lw) => { g.beginPath(); g.moveTo(...pts[0]); g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.lineWidth = lw; g.strokeStyle = tint(col); g.stroke(); }; g.lineCap = 'round'; g.lineJoin = 'round';
      if (!top) {
        g.beginPath(); g.moveTo(...ft(-F * 0.5, -u * 0.5)); g.lineTo(...ft(-F * 0.16, -u * 0.5)); g.bezierCurveTo(...ft(-F * 0.26, 0), ...ft(-F * 0.02, u * 0.3), ...ft(-F * 0.04, u)); g.lineTo(...ft(-F * 0.5, u)); g.closePath(); g.fillStyle = tint('#f0a560'); g.fill();
        [['#f0975a', 0.1], ['#fbfaff', 0.3], ['#8fcfe4', 0.5]].forEach(([c, x], i) => { const P = i < 2 ? ft : tp; S([P(F * (x + 0.07), -u * 0.7), P(F * (x + 0.17), u * 0.05), P(F * (x - 0.08), u * 0.15), P(F * (x + 0.03), u * 0.8)], c, F * 0.085); });
        return;
      }
      // 鞋舌從褲管前面冒出來，只有上半圈有細黑邊，下面直接連到鞋面；很小，線不能多，不然遠看糊成一團
      const c = (x, y) => cu(w * x, u * y), T = () => { g.beginPath(); g.moveTo(...c(0.02, 0.4)); g.quadraticCurveTo(...c(-0.06, -0.1), ...c(0.06, -0.62)); g.quadraticCurveTo(...c(0.2, -0.86), ...c(0.46, -0.36)); g.quadraticCurveTo(...c(0.72, -0.44), ...c(0.96, -0.34)); g.quadraticCurveTo(...c(1.3, -0.78), ...c(1.42, -0.5)); g.quadraticCurveTo(...c(1.52, 0), ...ft(F * 0.36, -u * 0.2)); };
      T(); g.lineWidth = 3.4; g.strokeStyle = '#33222a'; g.stroke(); T(); g.quadraticCurveTo(...ft(F * 0.3, u * 0.35), ...c(0.02, 0.4)); g.closePath(); g.fillStyle = tint(o.shoes); g.fill();
      g.strokeStyle = tint('#f6f1e2'); g.lineWidth = 2; for (const [x, y, z] of [[0.17, -0.5, 0.24], [1.32, -0.42, 1.24]]) { g.beginPath(); g.moveTo(...c(x, y)); g.lineTo(...c(z, -0.28)); g.stroke(); }
      g.strokeStyle = '#33222a'; g.lineWidth = 1.2; for (const x of [0.42, 1.06]) { g.beginPath(); g.moveTo(...c(x - 0.17, 0.2)); g.quadraticCurveTo(...c(x, -0.16), ...c(x + 0.17, 0.2)); g.stroke(); }
    },
    drawBody(g, m, o) {
      const q = m.half / 12; g.save(); g.translate(m.half * 0.14, -m.torso * 0.4); g.scale(q * 0.8, q * 0.8); for (const d of ['M-3.4 -7 L-5.6 -11.6 L0 -10 Z', 'M-5.4 -1.4 L-9 -5 L-3.6 -6.4 Z', 'M-8.6 3.6 L-11.6 -0.6 L-5.8 -1 Z']) path(g, d, '#ff9a3c', 1.6);
      path(g, 'M-12.6 3 C-10 6.4 -7 5.6 -5.6 2.4 C-5.4 -2 -3.6 -5 -1.4 -6.6 C-2.6 -12.6 3 -15 7.4 -13.2 C12 -13 13.6 -9.6 12.6 -7.6 C11 -6 8.4 -6.2 6.4 -5.6 C7.4 -3 7 0.4 5.6 3.4 L6.4 9.4 L2.4 9.4 L1.8 6.2 L-0.8 6.2 L-1.2 9.4 L-5.2 9.4 L-5.4 7 C-9.6 10 -14 8 -12.6 3 Z', o.print, 1.8);
      g.beginPath(); g.moveTo(6, -2.4); g.lineTo(9.2, -1.6); g.lineWidth = 2.6; g.strokeStyle = o.print; g.stroke(); oval(g, 4.6, -10, 2.1, 2.3); g.fillStyle = '#fff'; g.fill(); oval(g, 5.3, -9.8, 1.1, 1.4); g.fillStyle = INK; g.fill(); oval(g, 3, 1.6, 2, 3.6); g.fillStyle = '#ffeccb'; g.fill(); g.restore();
    },
    poses: {
      intro: P(-2, -2, [16, 160], [-10, 60], 0.95, 0, [-0.3], [0.3]),
      win: P(-8, -8, [98, 128], [-34, 40], 0.96, 0, [-0.3], [0.34], { sa: 1.25 }),
      pick0: P(-4, 0, [17, 160], [-14, 66], 0.88, -0.1, [-0.36], [0.36]),
      pick1: P(12, -8, [78, 90], [-48, 20], 0.84, 0.2, [-0.5], [0.5], { go: 4, sa: 1.14, tf: -14 }),
      plate0: P(-10, 0, [-4, 62], [10, 68], 0.82, -0.14, [-0.42], [0.38]),
      plate1: P(10, -8, [104, 124], [100, 124], 0.94, 0.16, [-0.46], [0.46], { go: 4, sa: 1.1, tf: -18 }),
      rex0: P(14, -4, [20, 120], [30, 124], 0.66, -0.14, [-0.44], [0.42]),
      rex1: P(26, -12, [52, 104], [62, 110], 0.84, 0.2, [-0.74, 0.18], [0.5, 0.05], { go: 8, tf: -46 }),
      mic0: P(8, 6, [50, 112], [-50, 10], 0.84, 0.04, [-0.4], [0.4]),
      mic1: P(-16, -8, [54, 110], [142, 160], 0.94, -0.1, [-0.5], [0.46], { tb: 12 }),
      pillow0: P(-16, 2, [122, 148], [116, 142], 0.95, 0, [-0.3, 0.34], [0.3, 0.56], { sa: 1.12, tf: -22 }),
      pillow1: P(26, -12, [60, 72], [52, 66], 0.95, 0, [-0.5, 0.34], [0.22, 0.5], { sa: 1.1, tf: -36, tb: -16 }),
      super0: P(20, -6, [-40, 20], [20, 84], 0.52, 0, [-0.16], [0.46]),
      super1: P(16, -20, [116, 128], [-50, -8], 0.99, 0, [-0.34, 0.06], [-0.08, 0.3], { go: 18, sa: 1.3, tf: -46, tb: -50 }),
      call0: P(-12, 6, [-96, -40], [30, 96], 0.82, -0.14, [-0.42], [0.38]),
      call1: P(8, -6, [84, 92], [-44, 30], 0.86, 0.16, [-0.5], [0.48], { go: 4, sa: 1.16 }),
      butt0: P(44, -34, [30, 86], [36, 90], 0.72, -0.12, [-0.3], [0.38]),
      butt1: P(56, -42, [24, 70], [30, 74], 0.84, -0.16, [-0.34], [0.36]),
    },
    stats: { hp: 92, power: 1, speed: 1.16, jump: 1.14 },
    introProp: { point: true }, winProp: { prop: toy },
    moves: { apunch: { name: '枕頭大戰', desc: '跳起來雙手舉起枕頭往下砸，羽毛飛滿天，還對你做鬼臉；對手要站著擋', sfx: 'pillow', s: 7, a: 9, dmg: 6.5, face: t => t < 7 ? 'win' : 'tease', pose: ['pillow0', 'pillow1'], prop: pillow, reach: PILLOW } },
    skills: {
      '236P': KAO.special('shot', { name: '彈鼻屎', desc: '挖一挖，搓成一顆，用手指彈出去，直直飛；很小顆，出得快', say: '請你吃鼻屎！', sfx: 'flick', face: t => t < 13 ? 'focus' : 'win', s: 14, r: 20, dmg: 8, pose: ['pick0', 'pick1'], prop: pick, point: true, shot: { r: 15, speed: 10, draw: flySnot } }),
      '214P': KAO.special('shot', { name: '我不吃青菜', desc: '把整盤青菜掀出去，花椰菜、紅蘿蔔、青椒一起飛，有高有低，跳起來也可能被打到', say: '我不要吃青菜！', sfx: 'toss', s: 15, r: 22, dmg: 4.5, stun: 18, push: 5, pose: ['plate0', 'plate1'], prop: plate, shot: { r: 17, g: 0.5, hops: 0, hop: 0, from: [24, -68], fan: [[8.2, 8.6], [5.6, 6.4], [9.2, 2.4]], hits: 1, draw: flyVeg } }),
      '236K': KAO.special('dash', {
        name: '暴龍衝撞', desc: '戴上恐龍頭套，一路咬過去；打中會倒地', say: '吼——！', sfx: 'roar', pose: ['rex0', 'rex1'], prop: hood, s: 12, a: 17, r: 18, dmg: 12, vx: 13,
        shape: f => ({ a: f.k.head, b: { x: f.k.head.x + f.dir * f.m.headR * 1.1, y: f.k.head.y + 14 }, r: f.m.headR * 0.62 }),
      }),
      '623P': KAO.special('rise', { name: '浴巾超人', desc: '洗完澡，水藍色的連帽浴巾從頭套進去、全身包起來，舉起拳頭往上飛；對付跳過來的人，剛出招時打不到', say: '我是超人！', sfx: 'fly', pose: ['super0', 'super1'], prop: cape, under: true, over: wrap, wear: '#8fd3ee', limb: 'af', body: false, s: 7, r: 20, dmg: 12, vx: 6, vy: 14.5, lag: 24, shape: f => ({ a: f.k.hip, b: f.k.af[2], r: 25 }) }),
      // 唱歌：唱到高音才加氣，中間被打就沒了
      '214K': { rank: 3, name: '搖滾小歌星', desc: '拿起麥克風大聲唱歌，唱到高音氣加 15；唱到一半被打就沒有，要離遠一點，或趁對手倒在地上的時候用', say: '啦～啦啦啦～！', sfx: 'sing', use: 'taunt', s: 26, a: 4, r: 24, dmg: 0, stun: 0, push: 0, level: 'mid', face: 'sing', pose: ['mic0', 'mic1'], prop: sing, demo: { gap: 200 }, onFrame(f, o, M) { if (f.t === 26) { f.energy = Math.min(100, f.energy + 15); M.emit('taunt', f, { n: 15 }); } } },
      '236236P': KAO.special('superShot', {
        name: '出來吧，大怪獸', desc: '丟出扭蛋，叫出一隻三支角的大怪獸站在背後，水晶一亮，往前噴出破壞光線，連打五下，最後一下倒地；要擋，或繞到他背後', say: '出來吧，大怪獸！', sayUp: 150, sfx: 'capsule', face: 'focus', pose: ['call0', 'call1'], prop: holdCapsule, point: true, s: 14, a: 2, r: 74, dmg: 8, push: 6, inv: 50, demo: { gap: 170, mid: 30, zoom: 0.5, len: 160 },
        shot: { from: MOUTH, speed: 0, beam: [500, 88], lead: LEAD, life: LIFE, gap: 7, r: 42, hits: 5, draw: ray, behind: rise }, onFrame(f, o, M) { if (f.t === 14 + LEAD - 4) M.emit('kaiju', f); },
      }),
      '236236K': KAO.special('superShot', {
        name: '超級臭屁', desc: '轉過去，用屁股對著對手，憋到臉紅，放出一大朵臭屁；會留在原地兩秒多，慢慢往前飄，碰到就一直扣血', say: '我忍不住了……', spin: true, face: t => t < 25 ? 'strain' : 'win', pose: ['butt0', 'butt1'], prop: poot, s: 26, a: 2, r: 34, dmg: 8, stun: 26, push: 2.5, inv: 34, demo: { gap: 50, mid: 40, len: 200 },
        shot: { from: [34, -74], speed: 1.8, r0: 18, r: 84, grow: 18, life: 150, gap: 13, hits: 5, draw: stink }, onFrame(f, o, M) { if (f.t === 26) M.emit('fart', f); },
      }),
    },
    lines: { win: '我贏了，你被淘汰了！' },
  });
}
