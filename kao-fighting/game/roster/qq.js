// QQ老師：幼教師，也是高端兒童玩具的研究師和講師；喜歡看辦案的美劇，收集醜醜的扭蛋。招式分四種：幼教、玩具、辦案、扭蛋。
{
  const INK = '#2a1d24', P = KAO.P, { clamp, lerp, ease } = KAO, { sin, cos, PI } = Math;
  const ink = (g, lw = 7) => { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, box = (g, x, y, w, h, r, c, lw = 7) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (lw) ink(g, lw); g.fillStyle = c; g.fill(); };
  const oval = (g, x, y, a, b, c, lw = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); if (lw) ink(g, lw); g.fillStyle = c; g.fill(); }, path = (g, d, c, lw = 6) => { const p = new Path2D(d); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } if (c) { g.fillStyle = c; g.fill(p); } };
  const line = (g, pts, c, w, edge = 5) => { for (const [lw, col] of edge ? [[w + edge, INK], [w, c]] : [[w, c]]) { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
  const grip = (g, k, arm = 'af') => { const e = k[arm][1], h = k[arm][2]; g.translate(h.x, h.y); return Math.atan2(h.y - e.y, h.x - e.x); };
  const star = (g, r, q = 0.5, n = 5) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, d = i % 2 ? r * q : r; g.lineTo(cos(a) * d, sin(a) * d); } g.closePath(); };

  // ---------- 乖寶寶貼紙：金色星星，白邊，笑臉
  const sticker = (g, z = 1) => {
    g.save(); g.scale(z, z); g.lineJoin = 'round'; star(g, 24, 0.56); g.lineWidth = 17; g.strokeStyle = INK; g.stroke(); g.lineWidth = 11; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#ffce3a'; g.fill(); g.save(); g.scale(0.72, 0.72); g.translate(-3, -4); star(g, 24, 0.56); g.fillStyle = '#ffe47a'; g.fill(); g.restore();
    for (const x of [-6.5, 6.5]) oval(g, x, -2, 2.7, 3.8, INK); g.beginPath(); g.arc(0, 2.5, 7, 0.25, PI - 0.25); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); for (const x of [-12, 12]) oval(g, x, 4, 3.4, 2.2, '#ff9a7a'); g.restore();
  };
  const holdSticker = (g, { k, t, mv }) => { if (t >= mv.s || t < 3) return; grip(g, k); g.translate(k.dir * 12, -4); g.rotate(k.dir * -0.15); sticker(g, clamp((t - 2) / 5, 0, 1) * 0.95); };
  const flySticker = (g, s) => { for (let i = 0; i < 4; i++) { const q = (s.t * 0.05 + i * 0.25) % 1; g.save(); g.globalAlpha = 1 - q; g.translate(-s.dir * (26 + q * 62), sin(i * 2.6 + s.t * 0.1) * 16); g.rotate(s.t * 0.1 + i); star(g, 9 * (1 - q * 0.5), 0.42, 4); ink(g, 4); g.fillStyle = '#fff3b0'; g.fill(); g.restore(); } g.globalAlpha = 1; g.rotate(s.dir * sin(s.t * 0.22) * 0.35); sticker(g, 1); };

  // ---------- 醜醜的扭蛋。三隻都是自己想的：長腳的苦臉魚、三隻眼的苦瓜、只剩三根毛的鴨子。原點是身體中間，大約 44 高
  const leg = (g, x, t, c, i) => { const a = sin(t * 0.45 + i * PI) * 5; line(g, [[x, 12], [x + a * 0.4, 18], [x + a, 23], [x + a + 5, 23]], c, 4.5, 4.5); };
  const UGLY = [
    (g, t) => {
      leg(g, -7, t, '#f0b8a0', 0); leg(g, 6, t, '#f0b8a0', 1); path(g, 'M-20 2 C-32 -10 -34 4 -28 6 C-34 10 -30 18 -19 9 Z', '#e88f9a'); path(g, 'M-22 2 C-22 -16 -8 -24 4 -22 C18 -21 24 -10 23 2 C23 14 12 18 0 18 C-12 18 -22 14 -22 2 Z', '#f6a9ae'); path(g, 'M-4 -24 C-8 -32 4 -32 6 -24 Z', '#e88f9a', 5);
      oval(g, 0, -8, 5.6, 6.4, '#fff', 4); oval(g, 14, -10, 4.2, 5, '#fff', 4); oval(g, 1.4, -6, 2.2, 2.6, INK); oval(g, 14, -7.6, 1.8, 2.2, INK); path(g, 'M7 -6 C6 2 8 6 12 6 C16 6 16 1 13 -4 Z', '#ef8d97', 4); path(g, 'M-2 13 C4 6 16 6 20 12', null, 4.5); for (const [x, y] of [[-12, 4], [-15, -3], [-9, 10]]) oval(g, x, y, 1.8, 1.8, '#d9727e');
    },
    (g, t) => {
      leg(g, -6, t, '#7fae4a', 0); leg(g, 7, t, '#7fae4a', 1); path(g, 'M-4 -26 C-8 -36 2 -38 4 -32', null, 5); path(g, 'M-16 6 C-22 0 -18 -6 -17 -8 C-20 -14 -14 -20 -10 -20 C-8 -26 6 -28 9 -21 C16 -21 19 -14 17 -9 C22 -4 20 2 18 5 C20 12 12 19 6 17 C0 21 -8 20 -10 16 C-16 16 -19 11 -16 6 Z', '#a9cf5e'); for (const [x, y] of [[-10, -8], [-8, 9], [-12, 2], [3, -19]]) oval(g, x, y, 2.6, 2, '#86b043');
      oval(g, -1, -8, 5, 5.6, '#fff', 4); oval(g, 11, -11, 3.6, 4, '#fff', 4); oval(g, 6, 0, 3, 3, '#fff', 4); oval(g, -2.4, -8, 2, 2.4, INK); oval(g, 12.4, -11.5, 1.6, 1.8, INK); oval(g, 6, 1, 1.4, 1.4, INK); path(g, 'M-3 8 C2 12 12 11 16 6 C15 15 2 17 -3 8 Z', '#8a3a46', 4); box(g, 3, 9, 4, 5, 1, '#fff', 0); box(g, 8.4, 8.6, 3.6, 4.4, 1, '#fff', 0);
    },
    (g, t) => {
      leg(g, -6, t, '#f0913a', 0); leg(g, 7, t, '#f0913a', 1); for (const [a, b] of [[-7, -34], [0, -37], [7, -33]]) { g.beginPath(); g.moveTo(a * 0.3, -21); g.quadraticCurveTo(a * 0.6, -30, a, b); ink(g, 3.5); } path(g, 'M-20 6 C-22 -10 -14 -22 1 -22 C15 -22 20 -12 19 0 C19 12 12 18 0 18 C-12 18 -19 15 -20 6 Z', '#ffdb62'); path(g, 'M-17 0 C-26 2 -24 13 -13 11 Z', '#f2bd3c', 5);
      for (const x of [0, 13]) { oval(g, x, -7, 5.4, 5.4, '#fff', 4); path(g, `M${x - 5.4} -7 C${x - 4} -14 ${x + 4} -14 ${x + 5.4} -7 Z`, '#e9b94a', 3.4); oval(g, x + 1, -5, 1.8, 2, INK); path(g, `M${x - 4} 1 C${x - 1} 3.4 ${x + 2} 3.4 ${x + 4} 1`, null, 2.4); } path(g, 'M2 4 C8 1 22 1 27 5 C29 9 22 9 17 9 C23 10 25 14 19 15 C10 16 1 13 2 4 Z', '#f58b3c', 4.5); g.beginPath(); g.moveTo(4, 8); g.lineTo(20, 9); ink(g, 2.6);
    },
  ], COLOR = ['#ff8fa0', '#7cc8f0', '#ffcb4a', '#9fd86a', '#c9a0ee'];
  const capsule = (g, r, c, i = 0) => {
    g.save(); g.scale(r / 20, r / 20); g.beginPath(); g.arc(0, 0, 20, 0, 7); ink(g, 7 * 20 / Math.max(r, 20)); g.fillStyle = '#eef8ff'; g.fill(); g.save(); g.beginPath(); g.arc(0, 0, 20, 0, 7); g.clip(); g.translate(0, 2); g.scale(0.62, 0.62); UGLY[i % 3](g, 0); g.restore(); g.beginPath(); g.arc(0, 0, 20, 0.08, PI - 0.08); g.closePath(); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(-20, 1.6); g.lineTo(20, 1.6); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, 14.5, PI * 1.1, PI * 1.42); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.arc(0, 0, 14.5, PI * 0.62, PI * 0.9); g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke(); g.restore();
  };
  let turn = 0;
  const holdCapsule = (g, { k, t, mv }) => { if (t >= mv.s) return; const a = grip(g, k); g.rotate(a); g.translate(20, 0); g.rotate(-a); capsule(g, 19, COLOR[turn % 5], turn); };
  // 丟出去是扭蛋，落地打開，跳出一隻醜娃娃自己跑過去
  const flyUgly = (g, s) => {
    s.look ??= turn++; const c = COLOR[s.look % 5]; if (!s.hops) { g.rotate(s.dir * s.t * 0.16); return capsule(g, 20, c, s.look); } s.open ??= s.t; const n = s.t - s.open;
    if (n < 22) for (const d of [-1, 1]) { g.save(); g.globalAlpha = 1 - n / 22; g.translate(d * n * 3.4, 6 - sin(n / 14 * PI) * 30); g.rotate(d * n * 0.18); g.beginPath(); g.arc(0, 0, 18, d > 0 ? PI : 0, d > 0 ? 0 : PI); g.closePath(); ink(g, 6); g.fillStyle = d > 0 ? '#eef8ff' : c; g.fill(); g.restore(); }
    const q = clamp(s.vy / 40, -0.16, 0.16), z = 1.12 * Math.min(1, 0.5 + n * 0.1); g.rotate(s.dir * clamp(s.vy * 0.03, -0.25, 0.25)); g.scale(s.dir * z * (1 - Math.abs(q)), z * (1 + Math.abs(q))); g.translate(0, -5); UGLY[s.look % 3](g, s.t);
  };

  // ---------- 破門攻堅：一扇木門擋在前面，一腳踹飛
  const door = (g, { k, t, mv }) => {
    const n = t - mv.s, d = k.dir, up = ease(clamp((t - 1) / 7, 0, 1)), end = mv.a + 3; if (t < 1) return; const fall = clamp((n - end) / 9, 0, 1), fx = k.lf[2].x + d * 13; if (n >= 0 && n < end) { mv._x = fx; }
    const x = n < 0 ? k.hip.x + d * 62 : n < end ? fx : (mv._x ?? fx) + d * (n - end) * 2; g.globalAlpha = clamp((end + 16 - n) / 7, 0, 1);
    if (n >= 0) for (let i = 0; i < 7; i++) { const q = n / 20; if (q > 1) break; g.save(); g.globalAlpha = 1 - q; g.translate(x + d * (q * (30 + i * 17) - 26), k.y - 76 + (i % 2 ? -1 : 1) * i * 9 - sin(q * PI) * 30 + q * 40); g.rotate(i + n * 0.3); box(g, -9, -3, 18, 6, 2, '#d99a5e', 4); g.restore(); }
    g.save(); g.translate(x, k.y + 2); g.scale(d, 1); g.rotate(n < 0 ? 0 : lerp(0.1, 0.3, clamp(n / mv.a, 0, 1)) + fall * 1.22); const w = 56 * lerp(1, 0.8, clamp(n / 5, 0, 1)), h = 156 * up; if (h > 8) {
      box(g, -6, -h, w, h, 5, '#b8763f', 8); g.save(); g.beginPath(); g.rect(-6, -h, w, h); g.clip(); box(g, -6, -h, 9, h, 0, '#9a5f30', 0); for (const y of [-144, -74]) { box(g, 11, y, w - 25, 58, 4, '#cf8d52', 4); box(g, 16, y + 5, w - 35, 48, 3, '#c07c44', 0); } box(g, 15, -116, w - 32, 15, 3, '#fff6dc', 3.5); g.save(); g.translate(w / 2 - 1, -108); g.scale(d, 1); KAO.text(g, '壞蛋', 0, 0, 11, { col: INK, w: 0 }); g.restore(); if (n >= 0) { g.beginPath(); for (const [a, b] of [[2, -92], [14, -80], [8, -68], [22, -60], [16, -44]]) g.lineTo(a, b); ink(g, 4); g.beginPath(); g.moveTo(14, -80); g.lineTo(30, -94); g.moveTo(22, -60); g.lineTo(38, -56); ink(g, 3.5); } g.restore(); oval(g, w - 15, -70, 4.6, 4.6, '#ffd76a', 4.5); } g.restore();
    if (n >= 0 && n < 9) { g.globalAlpha = 1 - n / 9; g.translate(fx - d * 4, k.lf[2].y); g.rotate(n * 0.05); star(g, 24 + n * 4, 0.45, 8); ink(g, 5); g.fillStyle = '#fff3b0'; g.fill(); }
  };

  // ---------- 積木高塔：腳下一塊一塊疊上去，把人頂到空中；往下掉的時候積木散開
  const BH = 27, TINT = [['#f2757c', '#d9555f'], ['#ffc84a', '#e5a62c'], ['#6ec1e8', '#469fcb'], ['#8fce72', '#6aad4f'], ['#e9b98a', '#cc9462']];
  const block = (g, i, w) => { const [a, b] = TINT[i % 5]; box(g, -w / 2, -BH / 2, w, BH, 5, a, 7); box(g, -w / 2, BH / 2 - 8, w, 8, 4, b, 0); box(g, -w / 2 + 4, -BH / 2 + 3, w - 8, 4, 2, 'rgba(255,255,255,.45)', 0); if (i % 3 === 0) { star(g, 7); g.fillStyle = '#fff6dc'; g.fill(); } else if (i % 3 === 1) { oval(g, 0, 0, 6, 6, '#fff6dc'); } else { g.beginPath(); g.moveTo(-8, 6); g.lineTo(0, -7); g.lineTo(8, 6); g.closePath(); g.fillStyle = '#fff6dc'; g.fill(); } };
  const tower = (g, { k, t, mv }) => {
    const n = t - mv.s; if (n < 0) { const q = clamp(t / 5, 0, 1); g.translate(k.x, k.y); g.save(); g.beginPath(); g.rect(-60, -60, 120, 62); g.clip(); g.translate(0, BH * (1.4 - q)); for (const i of [0]) { g.globalAlpha = 0; block(g, i, 66 * q); } g.restore(); return; }
    const top = mv.vy / 0.9, h = -k.y, up = n <= top, peak = mv.vy * mv.vy / 1.8, base = k.x - k.dir * mv.vx * n;
    if (up) { if (h < 4) return; g.beginPath(); g.rect(-9999, -3000, 19999, 3003); g.clip(); for (let i = Math.ceil(h / BH) - 1; i >= 0; i--) { const y = k.y + 5 + BH * (i + 0.5), q = clamp(-(y) / h, 0, 1); g.save(); g.translate(lerp(base, k.x, q) + sin(i * 2.3) * 4, y); g.rotate(sin(i * 1.9) * 0.05); block(g, i, 66 - i % 2 * 9); g.restore(); } return; }
    const m = n - top, x0 = k.x - k.dir * mv.vx * m; g.globalAlpha = clamp(1.5 - m / 16, 0, 1); for (let i = Math.ceil(peak / BH) - 1; i >= 0; i--) { const y = -peak + BH * (i + 0.5), s = i % 2 ? 1 : -1; g.save(); g.translate(lerp(x0 - k.dir * mv.vx * top, x0, clamp(-y / peak, 0, 1)) + s * m * (2.4 + i * 0.7), Math.min(-BH / 2, y + m * m * 0.42 - m * 1.2)); g.rotate(s * m * 0.07); block(g, i, 66 - i % 2 * 9); g.restore(); }
  };
  // 最上面的那塊三角形屋頂：先抱在手上，再舉起來頂在頭上
  const roofAt = (m, k, q = 1) => ({ x: lerp(k.af[2].x + k.dir * 14, k.head.x, q), y: lerp(k.af[2].y - 8, k.head.y - m.headR * 1.02, q) });
  const roof = (g, { m, k, t, mv }) => { if (t < 2) return; const p = roofAt(m, k, ease(clamp((t - 3) / (mv.s - 1), 0, 1))); g.translate(p.x, p.y); g.rotate((k.tilt || 0) * PI / 180); g.scale(1.3, 1.15); g.beginPath(); g.moveTo(-34, 12); g.lineTo(0, -26); g.lineTo(34, 12); g.closePath(); ink(g, 8); g.fillStyle = '#f2757c'; g.fill(); g.beginPath(); g.moveTo(-27, 9); g.lineTo(0, -20); g.lineTo(4, -15); g.lineTo(-17, 9); g.closePath(); g.fillStyle = '#ff9ea2'; g.fill(); oval(g, 2, 1, 6.5, 6.5, '#fff6dc'); };

  // ---------- 噓：聲波從嘴巴往前傳
  const HUSH = 205, mouth = (m, k) => ({ x: k.head.x + k.dir * m.headR * 0.14, y: k.head.y + m.headR * 0.46 });
  const shush = (g, { m, k, t, mv }) => {
    const n = t - mv.s; if (n < 0 || n > mv.a + 13) return; const o = mouth(m, k), fade = clamp((mv.a + 13 - n) / 9, 0, 1); g.translate(o.x, o.y); g.scale(k.dir, 1); g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const r = 48 + ((n * 11 + i * 46) % 184); if (r > 48 + n * 30) continue; g.globalAlpha = fade * clamp((244 - r) / 90, 0, 1); for (const [lw, c] of [[11, INK], [6, '#8fdcff']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, -0.34, 0.3); g.stroke(); } }
    g.globalAlpha = fade; g.scale(k.dir, 1); KAO.text(g, '噓——', k.dir * 132, -72, 46 * Math.min(1, 0.5 + n * 0.14), { col: '#cfefff' });
  };

  // ---------- 扭蛋機：從天上掉下來，轉一下，扭蛋從上面噴出來
  const MX = 88, machine = (g, { k, t, mv }) => {
    const q = clamp(t / 11, 0, 1), n = t - mv.s, out = clamp((mv.s + mv.a + mv.r - t) / 8, 0, 1); g.globalAlpha = out; const land = t - 11, sq = land > 0 && land < 10 ? 1 - sin(land / 10 * PI) * 0.09 : 1, shake = n > -8 && n < 34 ? sin(t * 2.3) * 2.6 : 0, d = k.dir;
    g.translate(k.x - d * MX + shake, k.y + 2 - (1 - q * q) * 620); g.scale(2 - sq, sq); oval(g, 0, 0, 74, 9, 'rgba(40,20,40,.25)');
    path(g, 'M-58 0 C-62 -40 -60 -84 -56 -108 L56 -108 C60 -84 62 -40 58 0 C40 6 -40 6 -58 0 Z', '#ee5f5b', 9); path(g, 'M-58 0 C-62 -40 -60 -84 -56 -108 L-38 -108 C-42 -70 -42 -30 -40 3 Z', '#d1474c', 0);
    g.beginPath(); g.arc(0, -170, 66, 0, 7); ink(g, 9); g.fillStyle = '#e3f4fb'; g.fill(); g.save(); g.beginPath(); g.arc(0, -170, 66, 0, 7); g.clip(); [[-42, -130], [-10, -124], [24, -126], [50, -138], [-54, -160], [-26, -156], [6, -154], [36, -160], [-38, -188], [-8, -184], [22, -190], [50, -184]].forEach(([x, y], i) => { const j = n > -10 && n < 34 ? sin(t * 0.9 + i * 2) * 5 : 0; if (n > 0 && i > 11 - n / 4) return; g.save(); g.translate(x, y + j); g.rotate(i * 1.3); capsule(g, 17, COLOR[i % 5], i); g.restore(); }); g.restore();
    g.beginPath(); g.arc(0, -170, 54, PI * 1.08, PI * 1.36); g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineCap = 'round'; g.stroke();
    const lid = clamp(n / 4, 0, 1); g.save(); g.translate(d * 34, -228); g.rotate(d * lid * 0.9); g.translate(-d * 34, 0); box(g, -40, -14, 80, 22, 9, '#ee5f5b', 8); oval(g, 0, -20, 9, 8, '#ffd76a', 7); g.restore();
    box(g, -50, -116, 100, 15, 7, '#ffd76a', 7); box(g, -42, -94, 84, 27, 6, '#fff6dc', 5); KAO.text(g, '醜扭蛋', 0, -80, 22, { col: '#d1474c', w: 0 });
    g.save(); g.translate(-20, -38); oval(g, 0, 0, 18, 18, '#fff6dc', 6); g.rotate(clamp((t - 12) / 9, 0, 1) * PI * 2); box(g, -15, -5, 30, 10, 5, '#8f9fb4', 4.5); g.restore(); box(g, 10, -52, 34, 32, 7, '#5a2c3a', 6); box(g, 14, -30, 26, 8, 3, '#8a4555', 0);
  };
  const flyBig = (g, s) => { g.rotate(s.dir * s.t * (s.big ? 0.05 : 0.17)); capsule(g, s.r * 1.04, s.big ? '#ffd23e' : COLOR[s.i % 5], s.i); };

  // ---------- 審問室：燈一開，四周變暗，只有光照到的地方是亮的；桌子和檯燈畫在人的前面
  const TX = 62, LAMP = [TX + 34, -134], FAR = 330, room = (k, t, mv) => { const on = clamp((t - 3) / 7, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 9, 0, 1); return { on, lit: clamp((t - mv.s + 3) / 3, 0, 1) * on, X: x => k.x + k.dir * x }; };
  const dark = (g, { k, t, mv }) => {
    const { on, lit, X } = room(k, t, mv); if (on <= 0) return; const cone = () => { g.moveTo(X(LAMP[0] + 4), LAMP[1] - 12); g.lineTo(X(FAR), -262); g.quadraticCurveTo(X(FAR + 44), -120, X(FAR), 22); g.lineTo(X(LAMP[0] - 4), LAMP[1] + 12); g.closePath(); };
    g.beginPath(); g.rect(k.x - 1600, -1100, 3200, 1500); if (lit > 0.5) cone(); g.fillStyle = `rgba(18,14,34,${0.66 * on})`; g.fill('evenodd'); if (lit <= 0) return; g.beginPath(); cone(); const q = g.createLinearGradient(X(LAMP[0]), 0, X(FAR), 0); q.addColorStop(0, `rgba(255,240,150,${0.75 * lit})`); q.addColorStop(1, `rgba(255,240,170,${0.2 * lit})`); g.fillStyle = q; g.fill(); g.lineWidth = 3; g.strokeStyle = `rgba(255,248,200,${0.8 * lit})`; g.lineJoin = 'round'; g.stroke();
  };
  const desk = (g, { k, t, mv }) => {
    const { on, lit } = room(k, t, mv), n = t - mv.s, jump = n >= 0 && n < 10 ? -sin(n / 10 * PI) * 9 : 0; if (on <= 0) return; g.globalAlpha = on; g.translate(k.x, (1 - ease(on)) * 60); g.scale(k.dir, 1);
    for (const x of [TX - 38, TX + 38]) box(g, x - 5, -58, 11, 59, 3, '#6a7488', 6);
    g.save(); g.translate(0, jump); box(g, TX - 54, -70, 108, 15, 5, '#a9b4c6', 8); box(g, TX - 50, -61, 100, 5, 2, '#7f8ba0', 0); box(g, TX - 47, -55, 94, 20, 3, '#8b96aa', 6);
    const [lx, ly] = LAMP; line(g, [[TX + 36, -74], [TX + 16, -112], [lx - 10, ly - 4]], '#3f9a78', 6); box(g, TX + 20, -80, 30, 9, 4, '#3f9a78', 6); g.save(); g.translate(lx - 2, ly); g.rotate(-0.06); path(g, 'M-20 -9 C-16 -12 -10 -12 -6 -14 L10 -25 C16 -10 16 10 10 25 L-6 14 C-10 12 -16 12 -20 9 Z', '#4fb88f', 7); oval(g, 10, 0, 6, 24, lit > 0 ? '#fff6b8' : '#dfe6ec', 5); g.restore(); g.restore();
    if (n < 0) return; for (let i = 0; i < 5; i++) { const q = n / 30; if (q > 1) break; g.save(); g.globalAlpha = on * (1 - q); g.translate(TX - 10 + i * 14 + (i - 0.5) * n * 1.7, -80 - sin(q * PI) * (54 + i % 3 * 22) + q * 20); g.rotate((i - 2) * 0.3 + n * 0.05 * (i % 2 ? 1 : -1)); box(g, -10, -12, 20, 24, 2, '#fffaf0', 4); if (i % 2) { oval(g, 0, -3, 5, 5, '#b9a08c'); box(g, -6, 4, 12, 4, 2, '#b9a08c', 0); } else for (const y of [-6, -1, 4]) box(g, -6, y, 12, 2, 1, '#9aa6b4', 0); g.restore(); }
    if (n < 16) { g.globalAlpha = clamp((16 - n) / 6, 0, 1); g.translate(TX - 6, -236); g.scale(k.dir, 1); g.rotate(-0.1); KAO.text(g, '砰！', 0, 0, 58 * Math.min(1, 0.5 + n * 0.17), { col: '#ffe15a' }); }
  };

  // ---------- 玩具木槌（跳拳）：彩色的敲敲槌，不是真的榔頭
  const MALLET = 0.17, mallet = (g, { k, t, mv }) => { const a = grip(g, k); g.rotate(a); line(g, [[-10, 0], [MALLET * 214, 0]], '#f0c88e', 7); g.translate(MALLET * 214 + 2, 0); box(g, -15, -30, 30, 60, 9, '#ffc84a', 8); for (const y of [-30, 18]) box(g, -16, y, 32, 12, 5, '#f2757c', 5); box(g, -10, -16, 6, 32, 3, 'rgba(255,255,255,.5)', 0); const n = t - mv.s; if (n >= 0 && n < 8) { g.globalAlpha = 1 - n / 8; for (const b of [-0.7, 0, 0.7]) line(g, [[24 + n * 2, b * 34], [36 + n * 4, b * 50]], '#fff3b0', 5); } };

  // ---------- 開場：拿放大鏡看一看（鏡片裡的眼睛變很大）；勝利：比 YA，另一隻手拿著剛轉到的醜扭蛋
  const lens = (g, { m, k, t }) => { const x = k.head.x + k.dir * m.headR * 0.4, y = k.head.y + m.headR * 0.2, h = k.af[2]; line(g, [[h.x, h.y], [lerp(h.x, x, 0.45), lerp(h.y, y, 0.45)]], '#8a5a3c', 8); oval(g, x, y, 27, 27, '#ffd76a', 7); oval(g, x, y, 22, 22, '#f2fbff'); g.save(); g.beginPath(); g.arc(x, y, 22, 0, 7); g.clip(); const e = sin(t * 0.09) * 5; oval(g, x + e, y + 2, 15, 18, '#3a2424'); oval(g, x + e, y + 10, 10, 8, '#8a5038'); oval(g, x + e + 5, y - 6, 5, 5, '#fff'); g.beginPath(); g.arc(x, y + 4, 23, PI * 1.12, PI * 1.88); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); g.beginPath(); g.arc(x, y, 17, PI * 1.05, PI * 1.35); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); };
  const trophy = (g, { k, t }) => { const h = k.ab[2], j = Math.abs(sin(t * 0.14)) * 7; g.save(); g.translate(h.x + k.dir * 17, h.y - 31 - j); g.scale(k.dir, 1 - j * 0.006); UGLY[2](g, t); g.restore(); for (let i = 0; i < 3; i++) { const q = (t * 0.018 + i / 3) % 1; g.save(); g.globalAlpha = sin(q * PI); g.translate(h.x + k.dir * [46, 20, 44][i], h.y - [58, 72, 14][i]); star(g, 9, 0.38, 4); ink(g, 4); g.fillStyle = '#fff3b0'; g.fill(); g.restore(); } };

  KAO.addFighter({
    id: 'qq', en: 'QQ', name: 'QQ老師', title: '白天教小朋友，晚上在家破案',
    about: {
      dl: [['職業', '幼教師；也是高端兒童玩具的研究師、講師'], ['興趣', '看辦案的美劇、收集醜醜的扭蛋'], ['身材', '標準身材，體重是秘密'], ['類型', '技巧型：沒有特別弱的地方，靠道具和距離打']],
      list: [
        '外觀：到鎖骨的深棕髮、帶一點紫紅，瀏海往兩邊撥開、髮尾往外翹，笑起來露一排牙；白色 polo 衫，胸前中間一塊橘色小標籤，黑色合身長褲、白鞋，腰上掛著一隻醜扭蛋吊飾。',
        '動作：開場拿放大鏡查看對手；贏了比 YA，另一隻手秀出剛轉到的醜扭蛋。',
        '招式分四種：幼教（乖寶寶貼紙、噓）、玩具（積木高塔、玩具木槌）、辦案（破門攻堅、從實招來）、扭蛋（醜娃娃出動、醜扭蛋大放送）。',
        '打法：遠的時候用貼紙和醜娃娃，一個直直飛、一個在地上跳，對手很難一次躲兩個；對手氣快滿的時候先「噓」，接下來 3 秒放不出絕招和大絕招，再走過去打；跳過來就疊積木。',
      ],
    },
    body: { cm: 162, head: 1, build: 0.97, belly: 0, arms: 1, legs: 1.02 },
    head: { img: Object.fromEntries(['normal', 'attack', 'hurt', 'win', 'focus', 'shh'].map(f => [f, f === 'normal' ? 'qq.png' : `qq_${f}.png`])), skin: '#ffdcc2', hair: '#4c2d36', style: 'long' },
    outfit: { top: '#fbfbf8', bottom: '#3b3945', shoes: '#f8f5ee', sleeve: 'short', pants: 'slim', collar: 'polo', button: '#c3c8d2', label: '#f28a2e' },
    alt: { top: '#bfe0d2', bottom: '#5a4a6a', shoes: '#fbf7f0', button: '#8fb3a4', label: '#e2606a' },
    // polo 衫胸前中間的橘色小標籤
    drawBody(g, m, o) { const n = m.half, x = n * 0.28, y = -m.torso * 0.44; g.beginPath(); g.roundRect(x - n * 0.27, y - n * 0.16, n * 0.56, n * 0.34, 2); g.fillStyle = o.label; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(120,50,10,.6)'; g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - n * 0.15, y - n * 0.03, n * 0.32, n * 0.08); },
    // 掛在腰上的醜扭蛋吊飾；人歪的時候還是往下垂
    drawBag(g, m, o, a) { const z = m.half / 17; g.save(); g.translate(-m.half * 0.5, -m.half * 0.02); g.rotate(-clamp(a, -0.9, 0.9) * 0.75); g.scale(z, z); line(g, [[0, 0], [0, 6]], '#d8b45a', 2, 2.5); g.translate(0, 14); g.scale(0.35, 0.35); UGLY[1](g, 0); g.restore(); },
    poses: {
      intro: P(8, 6, [34, 128], [30, 150], 0.93, 0.02, [-0.32], [0.32]),
      win: P(-5, -4, [208, 214], [64, 84], 0.96, 0, [-0.3], [0.34], { sa: 1.28 }),
      stick0: P(-9, 4, [-16, 66], [-16, 74], 0.84, -0.16, [-0.42], [0.36]),
      stick1: P(13, -8, [72, 92], [-46, 20], 0.82, 0.22, [-0.52], [0.5], { go: 4, sa: 1.12, tf: -14 }),
      toss0: P(-10, 6, [-76, -30], [44, 96], 0.8, -0.2, [-0.44], [0.4]),
      toss1: P(20, -12, [70, 96], [-50, 20], 0.76, 0.24, [-0.56, 0.06], [0.5], { go: 6, tw: -1.2, sa: 1.12, tf: -26 }),
      door0: P(-6, 4, [-44, 40], [30, 104], 0.95, 0, [0.3, 0.7], [0], { tf: -10 }),
      door1: P(-20, 12, [-66, -18], [40, 98], 0.97, 0.06, [1.04, 0.84], [0.02], { go: 34, tw: 1.2, sl: 1.2, tf: 58 }),
      build0: P(18, -8, [20, 96], [30, 104], 0.55, 0, [-0.2], [0.46]),
      build1: P(-2, -2, [194, 206], [128, 160], 0.97, 0, [-0.3], [0.28], { go: 10, sa: 1.3 }),
      shh0: P(-6, 2, [10, 130], [-20, 70], 0.88, -0.08, [-0.38], [0.36]),
      shh1: P(10, -4, [20, 146], [-46, 20], 0.86, 0.14, [-0.46], [0.46], { go: 4 }),
      spin0: P(-8, -4, [-60, 10], [60, 130], 0.84, -0.1, [-0.4], [0.4]),
      spin1: P(-10, -4, [104, 138], [96, 132], 0.95, 0, [-0.42], [0.44], { sa: 1.3 }),
      slam0: P(-12, -6, [196, 210], [-20, 60], 0.94, -0.1, [-0.4], [0.38], { sa: 1.24 }),
      slam1: P(20, -12, [66, 78], [-54, 10], 0.86, 0.06, [-0.46], [0.44], { go: 2, sa: 1.14, tf: -12 }),
      mallet0: P(-14, 8, [198, 214], [30, 100], 0.95, 0, [-0.3, 0.34], [0.3, 0.56], { tf: -22 }),
      mallet1: P(24, -12, [58, 68], [-44, 20], 0.95, 0, [-0.5, 0.34], [0.22, 0.5], { sa: 1.14, tf: -36, tb: -16 }),
    },
    stats: { hp: 102, power: 1.05, speed: 1.02, jump: 1 },
    introProp: { prop: lens }, winProp: { prop: trophy, peace: true },
    moves: { apunch: { name: '玩具木槌', desc: '跳起來用彩色的敲敲槌往下敲；對手要站著擋', sfx: 'mallet', s: 7, a: 9, dmg: 7, pose: ['mallet0', 'mallet1'], prop: mallet, reach: MALLET } },
    skills: {
      '236P': KAO.special('shot', { name: '乖寶寶貼紙', dmg: 8, desc: '發一張大大的星星貼紙，直直飛過去', say: '給你一張乖寶寶貼紙！', sfx: 'sticker', face: 'win', pose: ['stick0', 'stick1'], prop: holdSticker, shot: { r: 22, speed: 9, draw: flySticker } }),
      '214P': KAO.special('shot', { name: '醜娃娃出動', desc: '丟出一顆扭蛋，落地打開，跳出一隻醜娃娃，一跳一跳往前跑；三隻輪流出現', say: '這次是哪一隻？', sfx: 'pop', s: 15, r: 20, dmg: 7.5, push: 8, pose: ['toss0', 'toss1'], prop: holdCapsule, shot: { r: 21, speed: 5.6, up: 5, g: 0.55, hop: 7.6, hops: 5, boing: 'boing', draw: flyUgly } }),
      '236K': KAO.special('dash', { name: '破門攻堅', desc: '跟美劇裡的探員一樣，一腳把門踹開，連門帶人撞過去；打中會倒地', say: '不准動！警察！', demo: { gap: 110, mid: 75 }, sfx: 'door', face: 'attack', pose: ['door0', 'door1'], prop: door, s: 13, a: 15, r: 20, dmg: 11, vx: 11.5, shape: f => { const x = f.k.lf[2].x + f.dir * 30; return { a: { x, y: f.y - 30 }, b: { x: x + f.dir * 14, y: f.y - 128 }, r: 24 }; } }),
      '623P': KAO.special('rise', { name: '積木高塔', desc: '腳下的積木一塊一塊疊起來，把自己頂到空中，頭上再頂一塊屋頂往上撞；對付跳過來的人，剛出招時打不到', say: '疊高高！', sayUp: 14, sfx: 'blocks', face: 'win', pose: ['build0', 'build1'], prop: tower, under: true, over: roof, limb: 'af', body: false, s: 7, r: 24, dmg: 11, vx: 3.4, vy: 14.5, lag: 24, shape: f => { const p = roofAt(f.m, f.k); return { a: { x: f.k.hip.x + f.dir * 26, y: f.k.hip.y }, b: { x: p.x + f.dir * 24, y: p.y - 8 }, r: 30 }; } }),
      // 噓：不扣血，對手愣一下，接下來 3 秒只剩普通的拳腳
      '214K': { rank: 3, name: '噓，小聲一點', desc: '食指放在嘴巴前面，聲波照到的人會愣一下，接下來 3 秒放不出絕招和大絕招，只剩拳腳；不扣血，擋得住', say: '', cost: 30, use: 'hush', hush: 180, range: 240, sfx: 'shh', limb: 'af', s: 14, a: 6, r: 18, dmg: 0, stun: 18, push: 2, level: 'mid', face: 'shh', point: true, pose: ['shh0', 'shh1'], prop: shush, demo: { gap: 90, mid: 20, len: 150 }, shape: f => { const o = mouth(f.m, f.k); return { a: { x: o.x, y: o.y + 24 }, b: { x: o.x + f.dir * HUSH, y: o.y + 24 }, r: 30 }; } },
      '236236P': KAO.special('superShot', { name: '醜扭蛋大放送', desc: '叫出一台扭蛋機，轉一下，扭蛋一顆一顆往對手頭上掉，最後一顆特別大，打中會倒地；每一顆都對準對手當時站的地方，一直走動就躲得掉', say: '今天要轉到飽！', sayUp: 70, sfx: 'gacha', face: 'win', pose: ['spin0', 'spin1'], prop: machine, under: true, s: 24, a: 2, r: 44, dmg: 6.5, stun: 26, push: 1.5, down: false, demo: { gap: 150, mid: 10, zoom: 0.5, len: 165 },
        shot: { from: [-MX, -236], g: 0.62, hop: 0, hops: 0, each: 5, aimed: 31, r: 18, hits: 1, pop: 'pop', draw: flyBig, fan: [[0, 6], [0, 6.6], [0, 5.6], [0, 6.4], [0, 5.8], [0, 6.2, { r: 40, big: true, down: true }]] } }),
      '236236K': KAO.special('superRise', { name: '從實招來', desc: '進入審問室，用力拍桌，檯燈打在對手臉上；前面一大片都打得到，背後打不到', say: '說！是不是你做的！', sayUp: 66, sfx: 'slam', face: 'attack', pose: ['slam0', 'slam1'], prop: dark, under: true, over: desk, palm: true, body: false, limb: 'af', range: 360, s: 20, a: 8, r: 34, dmg: 28, push: 16, vx: 0, vy: 0, inv: 26, demo: { gap: 90, mid: 60, zoom: 0.5, len: 130 }, shape: f => ({ a: { x: f.x + f.dir * 46, y: f.y - 84 }, b: { x: f.x + f.dir * 300, y: f.y - 84 }, r: 46 }) }),
    },
    lines: { win: '破案了！下課！' },
  });
}
