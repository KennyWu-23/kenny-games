// 鬼兒：會計師，也是超級死忠的深迷（粉絲自己叫「生米」）；不吃蝦，超級愛芋頭。招式分四種：應援、會計、芋頭、蝦子。
{
  const INK = '#2a1d24', P = KAO.P, { clamp, lerp, ease } = KAO, { sin, cos, PI, abs } = Math, BLUE = '#5cc8ff';
  const ink = (g, lw = 7) => { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, box = (g, x, y, w, h, r, c, lw = 7) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (lw) ink(g, lw); g.fillStyle = c; g.fill(); };
  const oval = (g, x, y, a, b, c, lw = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); if (lw) ink(g, lw); g.fillStyle = c; g.fill(); }, path = (g, d, c, lw = 6) => { const p = new Path2D(d); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } if (c) { g.fillStyle = c; g.fill(p); } };
  const line = (g, pts, c, w, edge = 5) => { for (const [lw, col] of edge ? [[w + edge, INK], [w, c]] : [[w, c]]) { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
  const grip = (g, k, arm = 'af') => { const e = k[arm][1], h = k[arm][2]; g.translate(h.x, h.y); return Math.atan2(h.y - e.y, h.x - e.x); }, words = (g, s, x, y, size, col, more) => KAO.text(g, s, x, y, size, { col, w: 0, ...more });
  const halo = (g, x, y, r, c, a = 0.6) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, fade = (t, mv, a = 5, b = 8) => clamp(t / a, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / b, 0, 1);

  // ---------- 一粒米：應援的吉祥物，掛在褲頭、印在手幅上
  const rice = g => { path(g, 'M-3 -19 C11 -20 16 -3 12 9 C8 20 -8 20 -12 10 C-16 -2 -14 -18 -3 -19 Z', '#fffdf4', 6); path(g, 'M-4 -15 C-10 -12 -12 -2 -9 6 C-6 -2 -6 -10 -4 -15 Z', '#dfeaf2', 0); for (const x of [-4, 6]) oval(g, x, 0, 1.9, 2.6, INK); g.beginPath(); g.arc(1, 4, 3.6, 0.2, PI - 0.2); ink(g, 2); for (const x of [-8, 9]) oval(g, x, 5, 2.4, 1.6, '#ffab9e'); };
  const note = (g, c) => { oval(g, -5, 9, 7, 5.4, c, 5, -0.35); line(g, [[1, 7], [1, -14], [11, -9]], c, 3.6, 4.5); oval(g, -5, 9, 7, 5.4, c, 0, -0.35); };
  // ---------- 螢光棒：白色握把，透明燈管發藍光。沿著手臂的方向畫
  const stick = (g, c = BLUE, z = 1, rgb = '92,200,255') => { g.save(); g.scale(z, z); halo(g, 36, 0, 54, rgb, 0.6); box(g, -16, -6, 28, 12, 5, '#fdfbf4', 6); box(g, 8, -9.5, 52, 19, 9.5, c, 6); box(g, 14, -5.5, 38, 5, 2.5, 'rgba(255,255,255,.85)', 0); g.restore(); };
  const holdStick = (g, { k, t, mv }) => { const a = grip(g, k), n = t - mv.s; if (n > -4 && n < 9) { g.save(); const R = 70, q = clamp((9 - n) / 9, 0, 1), from = -k.dir * 1.7; g.globalAlpha = q * 0.7; g.beginPath(); g.arc(0, 0, R, a + from, a, k.dir < 0); g.arc(0, 0, R * 0.5, a, a + from * 0.8, k.dir > 0); g.closePath(); g.fillStyle = '#9fe2ff'; g.fill(); g.restore(); } g.rotate(a); stick(g); };
  // 飛出去的光：一道彎彎的藍光，後面跟著音符
  const wave = (g, s) => {
    const d = s.dir, p = 1 + sin(s.t * 0.5) * 0.06; for (let i = 0; i < 4; i++) { const q = (s.t * 0.045 + i * 0.25) % 1; g.save(); g.globalAlpha = sin(q * PI); g.translate(-d * (22 + q * 74), sin(i * 2.3 + s.t * 0.12) * 20); g.rotate(sin(s.t * 0.1 + i) * 0.3); g.scale(0.85, 0.85); note(g, ['#fff', '#ffe36e', '#a8ecff', '#ffb0cf'][i]); g.restore(); }
    halo(g, 0, 0, 58, '92,200,255', 0.5); g.scale(d * p, p); for (const [x, c, w] of [[-16, '#3f8fe0', 0.72], [-7, '#5cc8ff', 0.88], [4, '#e4f9ff', 1]]) { g.beginPath(); g.moveTo(x - 10, -34 * w); g.quadraticCurveTo(x + 34, 0, x - 10, 34 * w); g.quadraticCurveTo(x + 9, 0, x - 10, -34 * w); g.closePath(); ink(g, 7); g.fillStyle = c; g.fill(); }
  };

  // ---------- 蝦子：煮熟捲起來的一隻。丟出去會自己轉回來
  const shrimp = (g, z = 1) => {
    g.save(); g.scale(z, z); g.lineCap = 'round'; for (const [x, y, r] of [[-15, 15, 0.5], [-20, 7, 1.1]]) oval(g, x, y, 11, 5.5, '#ff6f4a', 6, r + 1.7);
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; line(g, [[cos(a) * 8, sin(a) * 8], [cos(a + 0.2) * 1, sin(a + 0.2) * 1]], '#ff9a76', 2.6, 3.5); }
    line(g, [[-8, -18], [-26, -24], [-38, -14]], '#ff6f4a', 2.4, 3); line(g, [[-8, -18], [-22, -32], [-36, -32]], '#ff6f4a', 2.4, 3);
    for (const [lw, c] of [[26, INK], [19, '#ff8d5e']]) { g.beginPath(); g.arc(0, 0, 16, -2.25, 2.3); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.beginPath(); g.arc(-1, -1, 21, -1.8, 1.4); g.lineWidth = 4; g.strokeStyle = '#ffb893'; g.stroke();
    for (const a of [-1.15, -0.45, 0.25, 0.95, 1.6]) { g.beginPath(); g.moveTo(cos(a) * 9, sin(a) * 9); g.lineTo(cos(a + 0.12) * 24, sin(a + 0.12) * 24); g.lineWidth = 3; g.strokeStyle = '#e8593a'; g.stroke(); } oval(g, -8, -17, 3.4, 4, '#fff', 3); oval(g, -9, -17, 1.8, 2.2, INK); g.restore();
  };
  const holdShrimp = (g, { k, t, mv }) => { if (t >= mv.s || t < 2) return; grip(g, k); g.translate(-k.dir * 6, -16); g.scale(k.dir, 1); g.rotate(sin(t * 0.9) * 0.15); shrimp(g, clamp((t - 1) / 5, 0, 1) * 1.05); };
  const flyShrimp = (g, s) => { const back = s.vx * s.dir < 0; for (let i = 1; i < 4; i++) { g.save(); g.globalAlpha = 0.2 * (4 - i) / 3; g.translate(-s.vx * i * 1.7, 0); oval(g, 0, 0, 26, 26, '#ffb893'); g.restore(); } if (back && s.t % 50 < 40) { g.save(); g.translate(0, -54); KAO.text(g, '？', 0, 0, 30, { col: '#ffe15a' }); g.restore(); } g.rotate(s.dir * s.t * 0.34); shrimp(g, 1.12); };

  // ---------- 大芋頭：切開的一大顆，咖啡色的皮、淡紫色的肉。站在上面滾
  const TARO = 54, TX = 18, taro = (g, r, a) => {
    g.save(); g.rotate(a); g.beginPath(); for (let i = 0; i <= 40; i++) { const b = i * PI / 20, q = r * (1 + 0.03 * sin(b * 5) + 0.02 * sin(b * 9)); g.lineTo(cos(b) * q, sin(b) * q); } g.closePath(); ink(g, 8); g.fillStyle = '#8c6350'; g.fill(); g.strokeStyle = '#6b473a'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const b = i * PI / 6 + 0.2; g.beginPath(); g.moveTo(cos(b) * r * 0.99, sin(b) * r * 0.99); g.lineTo(cos(b + 0.1) * r * 0.87, sin(b + 0.1) * r * 0.87); g.stroke(); }
    oval(g, 0, 0, r * 0.88, r * 0.87, '#b88bd0'); oval(g, 0, 0, r * 0.82, r * 0.81, '#e0c8ee'); for (let i = 0; i < 34; i++) { const b = i * 2.4, q = r * 0.76 * Math.sqrt((i + 0.5) / 34); if (q < r * 0.4) continue; g.save(); g.translate(cos(b) * q, sin(b) * q); g.rotate(b); box(g, -4, -1.3, 8, 2.8, 1.4, i % 3 ? '#a06cc2' : '#7d48a6', 0); g.restore(); } KAO.text(g, '芋', 0, 2, r * 0.72, { col: '#7d48a6', w: 0.22, edge: '#fff' }); g.restore();
  };
  const roll = (g, { k, t, mv }) => {
    const on = clamp(t / 7, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 7, 0, 1), n = t - mv.s, run = n > -3 && n < mv.a + 5; if (on <= 0) return; g.globalAlpha = on; g.translate(k.x + k.dir * TX, k.y);
    if (run) for (let i = 0; i < 4; i++) { const q = (t * 0.07 + i * 0.25) % 1; g.save(); g.globalAlpha = on * (1 - q); g.translate(-k.dir * (46 + q * 96), -12 - abs(sin(q * 7 + i)) * 26 * (1 - q)); oval(g, 0, 0, 9, 9, ['#b58fd0', '#ffe3a0', '#d9c3e8', '#b58fd0'][i], 5); oval(g, -3, -3, 2.6, 2.6, 'rgba(255,255,255,.8)'); g.restore(); }   // 後面跟著滾出來的芋圓、地瓜圓
    g.translate(0, -TARO * on + 3); g.scale(on, on); taro(g, TARO, k.dir * (n > 0 ? n * 0.24 : 0)); g.beginPath(); g.arc(0, 0, TARO * 0.9, PI * 1.15, PI * 1.4); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
  };

  // ---------- 手幅：兩手舉在頭上，上面有一粒米
  const BW = 168, bannerAt = k => ({ x: (k.af[2].x + k.ab[2].x) / 2 + k.dir * 6, y: Math.min(k.af[2].y, k.ab[2].y) - 20 });
  const banner = (g, { k, t, mv }) => {
    const n = t - mv.s, on = clamp((n + 4) / 5, 0, 1) * clamp((mv.s + mv.a + mv.r + 6 - t) / 8, 0, 1); if (on <= 0) return; const p = bannerAt(k); g.globalAlpha = on; g.translate(p.x, p.y);
    if (n >= 0 && n < mv.a + 6) { const q = clamp(n / 4, 0, 1) * clamp((mv.a + 6 - n) / 8, 0, 1); for (let i = -3; i <= 3; i++) { g.save(); g.translate(i * 22, -18); g.rotate(i * 0.17); g.globalAlpha = on * q * (0.75 + 0.25 * sin(t * 0.8 + i * 2)); box(g, -5, -58 - abs(i) % 2 * 14, 10, 50, 5, i % 2 ? '#ffe36e' : '#a8ecff', 0); g.restore(); } }
    g.rotate(sin(t * 0.5) * 0.04); const w = BW * lerp(0.3, 1, on); box(g, -w / 2, -25, w, 50, 7, '#3f9fe6', 8); g.beginPath(); g.roundRect(-w / 2 + 5, -20, w - 10, 40, 4); g.lineWidth = 2.6; g.strokeStyle = '#fff'; g.stroke(); if (on > 0.7) { words(g, '生米報到', 14, 1, 27, '#fff'); g.save(); g.translate(-58, 0); g.scale(0.84, 0.84); rice(g); g.restore(); }
  };

  // ---------- 計算機：查帳時射出一片掃描的光，數字從對手身上跑回來
  const calc = (g, s, z = 1, press = -1) => { g.save(); g.scale(z, z); box(g, -21, -30, 42, 60, 7, '#5a6480', 7); box(g, -16, -25, 32, 16, 3, '#d6f5c9', 4); words(g, s, 0, -16.5, 13, '#2c4a34'); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(g, -15 + c * 11, -4 + r * 10.5 + (press === r * 3 + c ? 1.5 : 0), 8.4, 8, 2, c === 2 ? '#ff9a5c' : press === r * 3 + c ? '#ffe36e' : '#f4f1ea', 0); g.restore(); };
  const SCAN = 205, audit = (g, { k, t, mv }) => {
    const n = t - mv.s, on = fade(t, mv, 5, 6), h = k.af[2], d = k.dir; if (on <= 0) return; g.translate(h.x + d * 14, h.y - 12); g.globalAlpha = on;
    if (n >= 0 && n < mv.a + 12) {
      const q = clamp(n / 3, 0, 1) * clamp((mv.a + 12 - n) / 8, 0, 1), L = SCAN * clamp((n + 1) / 4, 0, 1); g.globalAlpha = q * 0.5; g.beginPath(); g.moveTo(d * 20, -12); g.lineTo(d * L, -48); g.lineTo(d * L, 56); g.lineTo(d * 20, 12); g.closePath(); g.fillStyle = '#9ff0b8'; g.fill(); g.globalAlpha = q; g.lineWidth = 3; g.strokeStyle = '#e9ffe9'; g.stroke(); const x = d * (30 + (n * 13) % (SCAN - 34)), y = 12 + abs(x) * 0.18; line(g, [[x, -y], [x, y + 4]], '#ff5a5a', 4, 0);
      for (let i = 0; i < 7; i++) { const z = (n * 0.06 + i / 7) % 1, u = 1 - z; g.globalAlpha = q * clamp(z * 5, 0, 1); KAO.text(g, '＄83＋52%9'[i], d * (24 + u * (SCAN - 30)), sin(i * 2.7 + n * 0.1) * 34 * u, 21, { col: i % 2 ? '#ffe36e' : '#fff' }); }
    }
    g.globalAlpha = on; g.rotate(d * 0.08); calc(g, n < 0 ? '0' : '查帳', 1.1, n < 0 ? t >> 1 & 7 : -1);
  };

  // ---------- 燈海大鯨魚：全場燈光變成海，一隻發光的鯨魚從背後跳出來、越過頭上、砸在對手身上
  const whale = (g, t) => {
    halo(g, 0, 0, 170, '110,210,255', 0.5); const f = sin(t * 0.16) * 0.22; g.save(); g.translate(-112, -4); g.rotate(f); path(g, 'M6 -12 C-16 -16 -34 -34 -58 -40 C-60 -20 -48 -6 -34 2 C-48 12 -56 28 -50 46 C-28 38 -12 22 8 14 Z', '#3f8fe0', 8); g.restore();
    path(g, 'M-122 -2 C-98 -58 -20 -82 54 -62 C106 -48 128 -12 116 18 C102 50 20 62 -42 42 C-86 28 -112 14 -122 -2 Z', '#4fa9ee', 9); const B = new Path2D('M-122 -2 C-98 -58 -20 -82 54 -62 C106 -48 128 -12 116 18 C102 50 20 62 -42 42 C-86 28 -112 14 -122 -2 Z'); g.save(); g.clip(B);
    g.fillStyle = '#7cc8fb'; g.beginPath(); g.ellipse(4, -58, 96, 26, -0.05, 0, 7); g.fill(); g.fillStyle = '#eefaff'; g.beginPath(); g.moveTo(140, 8); g.bezierCurveTo(70, 26, -10, 18, -90, 30); g.lineTo(-60, 80); g.lineTo(140, 80); g.closePath(); g.fill(); g.strokeStyle = '#a9d8f2'; g.lineWidth = 3.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(100 - i * 6, 24 + i * 7); g.quadraticCurveTo(40, 32 + i * 7, -34, 30 + i * 6); g.stroke(); }
    for (let i = 0; i < 20; i++) { const b = i * 2.4, q = Math.sqrt((i + 0.5) / 20); g.globalAlpha = 0.55 + 0.45 * sin(t * 0.25 + i * 1.9); oval(g, -10 + cos(b) * q * 104, -26 + sin(b) * q * 32, 3, 3, i % 3 ? '#e9fbff' : '#ffe98a'); } g.globalAlpha = 1; g.restore();   // 身上是一點一點的燈
    oval(g, 74, -12, 8, 9.5, INK); oval(g, 77, -15, 3, 3.4, '#fff'); oval(g, 58, 6, 10, 5, 'rgba(255,150,170,.7)'); path(g, 'M84 10 C94 16 106 12 112 4', null, 5); g.save(); g.translate(8, 24); g.rotate(0.5 - f * 1.6); path(g, 'M-8 -6 C-20 18 -18 42 4 56 C18 38 22 14 14 -6 Z', '#3f8fe0', 7); g.restore();
  };
  const flyWhale = (g, s) => { if (s.y > 90) return; g.save(); g.beginPath(); g.rect(-2000, -2600, 4000, 2600 - s.y + 4); g.clip(); g.scale(s.dir, 1); g.rotate(Math.atan2(s.vy, abs(s.vx) + 5) * 0.86); whale(g, s.t); g.restore(); };
  const sea = (g, s, cam) => {
    const mv = s.mv.shot, on = clamp(s.t / 10, 0, 1) * clamp((mv.dive - s.y) / 60, 0, 1); g.translate(-s.x, -s.y); g.globalAlpha = on * 0.5; g.fillStyle = '#131a4a'; g.fillRect(cam.x - 1400, -1500, 2800, 2200); const L = cam.x - 700 / cam.z, R = cam.x + 700 / cam.z;
    for (let r = 0; r < 3; r++) for (let i = Math.floor(L / 46); i * 46 < R; i++) { const x = i * 46 + r * 17, a = sin(s.t * 0.13 + i * 0.5 + r) * 0.32, y = -26 + r * 11; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = on * 0.9; const c = (i + r) % 4 ? '92,200,255' : '190,240,255'; g.fillStyle = `rgba(${c},.3)`; g.beginPath(); g.ellipse(0, -34, 13, 27, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${c})`; g.beginPath(); g.roundRect(-4, -52, 8, 36, 4); g.fill(); g.restore(); }
    for (const [x, n] of [[s.x0 - s.dir * 200, s.t], [s.x, s.vy > 0 && s.y > -60 ? (s.y + 60) / 7 : -1]]) if (n >= 0 && n < 24) for (let i = 0; i < 12; i++) { const q = n / 24, b = -PI * (0.12 + i * 0.069); g.globalAlpha = on * (1 - q); oval(g, x + cos(b) * (30 + q * 130), sin(b) * sin(q * PI * 0.8) * (110 + i % 3 * 40), 9 - q * 5, 9 - q * 5, i % 2 ? '#bdf0ff' : '#6fcfff'); }
  };
  const twoSticks = (g, { k, t, mv }) => { for (const [arm, c, rgb] of [['ab', '#8fe6ff', '143,230,255'], ['af', BLUE, '92,200,255']]) { g.save(); const a = grip(g, k, arm); g.rotate(a + sin(t * 0.22) * 0.24); stick(g, c, mv && t < mv.s ? 0.6 + 0.4 * t / mv.s : 1, rgb); g.restore(); } };

  // ---------- 算總帳：超長的帳單往前甩出去，最前面寫合計；金額就是這一下的傷害
  const BILL = 330, long = (t, mv) => BILL * ease(clamp((t - mv.s + 1) / 7, 0, 1)) * (t > mv.s + mv.a + 8 ? clamp((mv.s + mv.a + mv.r - t) / (mv.r - 8), 0, 1) : 1);
  const receipt = (g, { k, t, mv }) => {
    const n = t - mv.s, h = k.af[2], d = k.dir; if (t < 3) return; g.translate(h.x, h.y); if (n < -1) { g.save(); g.rotate(t * 0.3 * d); oval(g, 0, 0, 20, 20, '#fffdf4', 7); g.beginPath(); for (let i = 0; i < 40; i++) g.lineTo(cos(i * 0.45) * i * 0.4, sin(i * 0.45) * i * 0.4); ink(g, 2.4); g.restore(); return; }
    const L = long(t, mv); if (L < 12) return; const Y = x => sin(x * 0.02 - n * 0.55) * 9 * clamp(1 - n / 22, 0.12, 1) * clamp(x / 80, 0, 1), edge = s => { const p = []; for (let x = 0; x <= L; x += 12) p.push([x, Y(x) + s * 36]); return p; }, top = edge(-1), low = edge(1); g.save(); g.scale(d, 1);
    g.beginPath(); top.forEach(p => g.lineTo(...p)); const e = top.at(-1); for (let i = 1; i < 8; i++) g.lineTo(e[0] + (i % 2 ? 9 : 0), e[1] + i * 9); low.reverse().forEach(p => g.lineTo(...p)); g.closePath(); ink(g, 8); g.fillStyle = '#fffdf4'; g.fill();
    for (let i = 0; 34 + i * 30 < L - 156; i++) { const x = 34 + i * 30, y = Y(x); g.fillStyle = '#9aa4b8'; for (const [u, q] of [[-26, 15], [-10, 20], [6, 12], [22, 18]]) g.fillRect(x, y + u - 2, q, 4); g.fillStyle = '#ff8a8a'; if (i % 2) g.fillRect(x - 6, y - 32, 2, 64); } oval(g, 4, 0, 15, 38, '#e9e2cf', 7); oval(g, 4, 0, 6, 16, '#b9a88c'); g.restore();
    if (L > 200) { const x = L - 76; g.save(); g.translate(d * x, Y(x)); words(g, '合計', 0, -19, 21, '#5a6480'); words(g, String(Math.round(mv._due || mv.dmg)), 0, 12, 44, '#e8483c'); g.beginPath(); g.roundRect(-46, -33, 92, 66, 8); g.lineWidth = 3.4; g.strokeStyle = '#e8483c'; g.stroke(); g.restore(); }
  };

  // ---------- 蓋章（跳拳）：木頭握把的大印章，蓋下去留一個紅色的「結清」
  const STAMP = 62, stamp = (g, { k, t, mv }) => {
    const a = grip(g, k), n = t - mv.s; g.save(); g.rotate(a); line(g, [[-8, 0], [26, 0]], '#d99a5e', 13, 7); oval(g, -10, 0, 11, 13, '#e9b57c', 7); box(g, 26, -35, 22, 70, 7, '#c9814a', 8); box(g, 30, -30, 6, 60, 3, 'rgba(255,255,255,.35)', 0); box(g, 47, -32, 13, 64, 3, '#e8483c', 7); g.restore();
    if (n >= 1 && n < 20) { g.globalAlpha = clamp((20 - n) / 8, 0, 1); g.translate(cos(a) * (STAMP + 26), sin(a) * (STAMP + 26)); g.rotate(-0.16); const z = 1 + 0.5 * clamp(1 - n / 5, 0, 1); g.scale(z, z); g.beginPath(); g.roundRect(-35, -20, 70, 40, 7); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = 'rgba(255,245,240,.9)'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = '#e8483c'; g.stroke(); words(g, '結清', 0, 1, 27, '#e8483c'); }
  };

  // ---------- 開場按計算機；勝利兩手揮螢光棒，彩帶從上面飄下來
  const count = (g, { k, t }) => { const h = k.af[2]; g.translate(h.x + k.dir * 22, h.y - 20); g.rotate(k.dir * 0.1); calc(g, t < 30 ? '0' : String((t - 26 >> 2) * 929 % 9973), 1, t >> 2 & 7); };
  const party = (g, q) => { const { k, m, t } = q; for (let i = 0; i < 16; i++) { const u = (t * 0.008 + i * 0.0625) % 1, x = k.x + sin(i * 7.3) * 120, y = k.y - m.H * 1.62 + u * m.H * 1.5 - 24; g.save(); g.globalAlpha = clamp(t / 12, 0, 1) * clamp((1 - u) * 5, 0, 1) * clamp(u * 6, 0, 1); g.translate(x + sin(t * 0.06 + i) * 14, y); g.rotate(sin(t * 0.08 + i * 2) * 0.9); const c = ['#5cc8ff', '#fff', '#ffe36e', '#b58fd0'][i % 4]; if (i % 2) { g.beginPath(); for (let j = 0; j < 9; j++) g.lineTo(sin(j * 1.1 + t * 0.1) * 5, j * 5 - 20); g.lineWidth = 5; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); } else { g.fillStyle = c; g.fillRect(-4, -6, 8, 12); } g.restore(); } };

  KAO.addFighter({
    id: 'ghost', name: '鬼兒', title: '白天算帳，晚上追星',
    about: {
      dl: [['職業', '會計師'], ['興趣', '超級死忠的深迷（粉絲自稱「生米」）'], ['最愛', '芋頭'], ['不吃', '蝦子'], ['身材', '跟安妮一樣高，再瘦一點，體重是秘密'], ['類型', '逆轉型：血少一點，被打得越慘，最後那張帳單越貴']],
      list: [
        '外觀：黑色棒球帽，帽子上架著白框墨鏡，側邊別一顆應援徽章；深棕色的長直髮，左眼頭到鼻樑之間有一顆小小的痣，笑起來酷酷的；天藍色的應援 T 恤，胸前印一隻鯨魚，深藍寬牛仔褲、白鞋，手上戴會發光的手環，褲頭掛著一粒米的娃娃。',
        '動作：開場按計算機；贏了兩手揮螢光棒，彩帶從上面飄下來。',
        '招式分四種：應援（應援光波、手幅舉高高、燈海大鯨魚）、會計（蓋章、查帳、算總帳）、芋頭（芋頭滾滾來）、蝦子（退貨！我不吃蝦）。',
        '打法：遠的時候用光波，靠近一點丟蝦子，去和回來都打得到人；對手氣快滿的時候先查帳，把氣拿過來變成自己的；血變少不要怕，算總帳會變很痛。',
      ],
    },
    body: { cm: 165, head: 1, build: 0.78, belly: 0, arms: 0.98, legs: 1.05 },
    head: { img: Object.fromEntries(['normal', 'attack', 'hurt', 'win', 'focus', 'yuck', 'fan'].map(f => [f, f === 'normal' ? 'ghost.png' : `ghost_${f}.png`])), skin: '#ffdfc8', hair: '#3d2a2b', style: 'long' },
    outfit: { top: '#6fc3ee', bottom: '#45618f', shoes: '#fbf7f0', sleeve: 'short', pants: 'long', collar: 'round', watch: true, glow: '#8fecff', print: '#fdfdf8' },
    alt: { top: '#b99ad6', bottom: '#4d4a60', shoes: '#f0e6d2', glow: '#e3c4ff', print: '#fff6d8' },
    // 胸前的小鯨魚
    drawBody(g, m, o) { const n = m.half, z = n / 17; g.save(); g.translate(n * 0.3, -m.torso * 0.5); g.scale(z, z); g.fillStyle = o.print; g.fill(new Path2D('M-9 -1 C-7 -8 3 -10 9 -5 C13 -1 11 6 4 7 C-3 8 -7 5 -9 1 C-12 2 -14 5 -16 4 C-17 1 -15 -1 -13 -1 C-15 -3 -15 -6 -13 -7 C-11 -6 -10 -4 -9 -1 Z')); g.fillStyle = '#2f5f9c'; g.beginPath(); g.arc(6, -1.4, 1.3, 0, 7); g.fill(); g.strokeStyle = o.print; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(1, -10); g.quadraticCurveTo(1, -14, -2, -14); g.moveTo(1, -10); g.quadraticCurveTo(1, -14, 4, -14); g.stroke(); g.restore(); },
    // 掛在褲頭的一粒米；人歪的時候還是往下垂
    drawBag(g, m, o, a) { const z = m.half / 17; g.save(); g.translate(m.half * 0.72, -m.half * 0.02); g.rotate(-clamp(a, -0.9, 0.9) * 0.75); g.scale(z, z); line(g, [[0, 0], [0, 5]], '#d8dde6', 2, 2.5); g.translate(0, 13); g.scale(0.5, 0.5); rice(g); g.restore(); },
    poses: {
      intro: P(4, 8, [16, 112], [22, 118], 0.95, 0, [-0.3], [0.3]),
      win: P(-4, -4, [218, 224], [138, 148], 0.97, 0, [-0.28], [0.32], { sa: 1.25 }),
      wave0: P(-10, 4, [222, 230], [-16, 70], 0.84, -0.14, [-0.42], [0.38]),
      wave1: P(14, -8, [72, 86], [-46, 20], 0.82, 0.2, [-0.52], [0.5], { go: 4, sa: 1.12, tf: -14 }),
      toss0: P(-12, 6, [-78, -34], [44, 96], 0.82, -0.2, [-0.44], [0.4]),
      toss1: P(18, -10, [74, 98], [-50, 20], 0.78, 0.22, [-0.56, 0.06], [0.5], { go: 6, tw: -1.2, sa: 1.12, tf: -26 }),
      roll0: P(12, -6, [-40, 30], [30, 110], 0.72, -0.06, [-0.2], [0.44]),
      roll1: P(6, -4, [86, 104], [-86, -62], 0.84, 0, [0.5, 0.04], [-0.1, -0.46], { go: 18, tf: 6, tb: -20 }),
      sign0: P(12, -6, [26, 108], [30, 112], 0.58, 0, [-0.2], [0.46]),
      sign1: P(-2, -4, [212, 214], [146, 152], 0.98, 0, [-0.28], [0.26], { go: 10, sa: 1.28 }),
      tax0: P(-4, 8, [18, 104], [20, 112], 0.9, -0.06, [-0.36], [0.36]),
      tax1: P(10, -4, [72, 92], [-40, 24], 0.86, 0.14, [-0.46], [0.46], { go: 4, sa: 1.12, tf: -10 }),
      sea0: P(-8, -2, [50, 120], [40, 110], 0.84, -0.06, [-0.36], [0.38]),
      sea1: P(-6, -6, [218, 224], [138, 148], 0.96, 0.02, [-0.4], [0.42], { sa: 1.28 }),
      bill0: P(-16, 6, [-72, -20], [30, 100], 0.82, -0.16, [-0.44], [0.4]),
      bill1: P(18, -8, [76, 90], [-54, -8], 0.82, 0.2, [-0.56], [0.54], { go: 6, sa: 1.12, tf: -16 }),
      stamp0: P(-14, 8, [194, 208], [34, 96], 0.95, 0, [-0.3, 0.34], [0.3, 0.56], { tf: -22 }),
      stamp1: P(24, -13, [58, 68], [-50, 14], 0.95, 0, [-0.5, 0.34], [0.22, 0.5], { sa: 1.08, tf: -36, tb: -16 }),
    },
    stats: { hp: 98, power: 1, speed: 1.04, jump: 1.03 },
    introProp: { prop: count }, winProp: { prop: party, under: true, over: twoSticks },
    moves: { apunch: { name: '蓋章', desc: '跳起來把大印章往下蓋，留一個紅色的「結清」；對手要站著擋', sfx: 'stamp', s: 7, a: 9, dmg: 7, pose: ['stamp0', 'stamp1'], prop: stamp, under: t => t < 6, shape: f => { const [, e, h] = f.k.af, d = Math.hypot(h.x - e.x, h.y - e.y), u = [(h.x - e.x) / d, (h.y - e.y) / d]; return { a: h, b: { x: h.x + u[0] * (STAMP - 12), y: h.y + u[1] * (STAMP - 12) }, r: 27 }; } } },
    skills: {
      '236P': KAO.special('shot', { name: '應援光波', dmg: 8, desc: '揮一下螢光棒，藍色的光帶著音符直直飛出去', say: '應援開始！', sfx: 'glow', face: 'win', pose: ['wave0', 'wave1'], prop: holdStick, under: t => t < 9, shot: { r: 24, speed: 8.8, draw: wave } }),
      '214P': KAO.special('shot', { name: '退貨！我不吃蝦', desc: '把蝦子往前丟，蝦子轉一圈自己又飛回來，去和回來都打得到人；貼著身體的高度飛，跳起來就躲得掉', say: '我不吃蝦！', sfx: 'shrimp', face: 'yuck', s: 15, r: 20, dmg: 5.5, push: 6, pose: ['toss0', 'toss1'], prop: holdShrimp, shot: { r: 25, y: -74, speed: 11.5, turn: 0.24, hits: 2, draw: flyShrimp } }),
      '236K': KAO.special('dash', { name: '芋頭滾滾來', desc: '站在一顆超大的芋頭上面往前滾，把人撞飛；打中會倒地', say: '芋頭來囉！', sayUp: 44, demo: { gap: 110, mid: 75 }, sfx: 'taro', face: 'win', pose: ['roll0', 'roll1'], prop: roll, under: true, lift: TARO * 2 - 8, s: 13, a: 17, r: 20, dmg: 13, vx: 11.5, shape: f => ({ a: { x: f.x + f.dir * 10, y: f.y - TARO }, b: { x: f.x + f.dir * (TX + 24), y: f.y - TARO }, r: TARO - 3 }) }),
      '623P': KAO.special('rise', { name: '手幅舉高高', desc: '跳起來把應援手幅舉過頭頂，對付跳過來的人；剛出招時打不到', say: '', sfx: 'cheer', face: 'win', pose: ['sign0', 'sign1'], prop: banner, limb: 'af', body: false, s: 7, r: 20, dmg: 11.5, vx: 5, vy: 12.5, lag: 24, shape: f => { const p = bannerAt(f.k); return { a: { x: f.k.hip.x + f.dir * 26, y: f.k.hip.y }, b: { x: p.x + f.dir * (BW / 2 - 24), y: p.y }, r: 28 }; } }),
      // 查帳：不扣血，把對手的氣拿過來；對手沒氣就拿不到
      '214K': { rank: 3, name: '查帳', desc: '拿計算機對著對手掃一遍，把他最多 30 的氣拿過來變成自己的；不扣血，擋得住，對手沒有氣就拿不到', say: '帳本拿出來！', cost: 10, use: 'tax', tax: 30, range: 235, sfx: 'audit', limb: 'af', s: 14, a: 6, r: 18, dmg: 0, stun: 20, push: 2, level: 'mid', face: 'focus', pose: ['tax0', 'tax1'], prop: audit, demo: { gap: 80, mid: 20, len: 130 }, shape: f => { const h = f.k.af[2]; return { a: { x: h.x + f.dir * 10, y: h.y }, b: { x: h.x + f.dir * (SCAN - 22), y: h.y + 4 }, r: 30 }; } },
      '236236P': KAO.special('superShot', { name: '燈海大鯨魚', desc: '全場的燈光變成一片海，一隻發光的大鯨魚從背後跳出來，越過頭上砸向對手，連打四下，最後一下倒地；落點是對手當時站的地方，趕快走開就躲得掉', say: '燈海，亮起來！', sayUp: 40, sfx: 'whale', pose: ['sea0', 'sea1'], prop: twoSticks, face: 'fan', s: 20, r: 40, inv: 30, dmg: 9.5, push: 1.5, stun: 30, shot: { back: 200, y: 70, up: 20.3, g: 0.52, aimed: 78, dive: 130, r: 68, hits: 4, gap: 3, land: 'splash', draw: flyWhale, behind: sea }, demo: { gap: 150, mid: 30, zoom: 0.42, len: 175 } }),
      '236236K': KAO.special('superRise', { name: '算總帳', desc: '把一整卷帳單往前甩出去，自己被打掉越多血，合計就越貴，打得越痛；前面一長條都打得到，背後打不到，跳起來躲得掉', say: '我們來算總帳！', sfx: 'receipt', face: 'attack', pose: ['bill0', 'bill1'], prop: receipt, body: false, limb: 'af', range: 360, s: 19, a: 12, r: 28, dmg: 20, bill: 18, push: 18, vx: 0, vy: 0, inv: 26, demo: { gap: 100, mid: 60, zoom: 0.5, len: 130 }, onFrame(f) { if (f.t <= f.move.s) f.move._due = KAO.bill(f, f.move); }, shape: f => { const h = f.k.af[2]; return { a: { x: h.x, y: h.y + 6 }, b: { x: h.x + f.dir * Math.max(10, long(f.t, f.move) - 24), y: h.y + 6 }, r: 34 }; } }),
    },
    lines: { win: '帳都算清了，我要去聽演唱會！' },
  });
}
