// 安妮：行銷企劃，也是小瓶子的媽媽；小瓶子是生活的重心。165 公分、50 公斤；動作快、力氣小一點。招式是「媽媽＋希臘眾神」：凝視是梅杜莎、活動開跑請眾神來幫忙。
{
  const INK = '#2a1d24', P = KAO.P, { clamp, lerp } = KAO;
  const ink = (g, lw = 7) => { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, box = (g, x, y, w, h, r, c, lw = 7) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (lw) ink(g, lw); g.fillStyle = c; g.fill(); };
  const line = (g, pts, c, w, edge = 5) => { for (const [lw, col] of edge ? [[w + edge, INK], [w, c]] : [[w, c]]) { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
  const words = (g, s, x, y, size, col, more) => KAO.text(g, s, x, y, size, { col, w: 0, ...more });
  const grip = (g, k, arm = 'af') => { const e = k[arm][1], h = k[arm][2]; g.translate(h.x, h.y); return Math.atan2(h.y - e.y, h.x - e.x); };

  // 企劃書：一本裝訂好的本子，封面有字和圖表。原點是中間；字不可以左右翻，所以畫的時候不看面向
  const plan = g => {
    g.beginPath(); g.roundRect(-20, -25, 44, 56, 4); ink(g, 6); g.fillStyle = '#e9edf2'; g.fill(); box(g, -24, -29, 46, 57, 5, '#3f7fc4', 6); box(g, -24, -29, 9, 57, 4, '#2c5f9c', 0); box(g, -11, -23, 28, 27, 3, '#fff', 0); words(g, '企劃', 3, -15.5, 12, INK); words(g, '書', 3, -2.5, 12, INK);
    for (const [x, h, c] of [[-10, 7, '#ffe15a'], [-1, 12, '#ffb35a'], [8, 17, '#ff8a7a']]) { g.fillStyle = c; g.fillRect(x, 24 - h, 7, h); }
  };
  // 閃電：從 (x0, y0) 打到 (x1, y1)，n 換一個數字就換一個彎法
  const zap = (g, x0, y0, x1, y1, n, w = 1) => {
    const L = [[x0, y0]], K = 7; for (let i = 1; i < K; i++) { const q = i / K, r = Math.sin(n * 12.9 + i * 78.2) * 43758.5; L.push([lerp(x0, x1, q) + (r - Math.floor(r) - 0.5) * 74 * w, lerp(y0, y1, q)]); } L.push([x1, y1]);
    g.lineJoin = 'round'; g.lineCap = 'butt'; for (const [lw, c] of [[26, 'rgba(255,214,90,.35)'], [15, '#c9781a'], [10, '#ffd83e'], [4, '#fffce0']]) { g.beginPath(); L.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = lw * w; g.strokeStyle = c; g.stroke(); }
  };
  const fadeIO = (t, mv, a = 5, b = 8) => clamp(t / a, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / b, 0, 1);

  // 媽媽凝視：頭髮裡鑽出幾條小蛇（畫在人後面），兩隻眼睛射出綠光
  const snakes = (g, { m, k, t, mv }) => {
    const on = clamp((t - 2) / 8, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 8, 0, 1), r = m.headR; if (on <= 0) return; g.translate(k.head.x, k.head.y);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.56, L = r * (0.95 + on * 0.62), w = Math.sin(t * 0.35 + i * 1.7) * 0.2, x = Math.cos(a), y = Math.sin(a), nx = -y, pts = []; for (let j = 0; j <= 8; j++) { const q = j / 8, b = Math.sin(q * 6 - t * 0.3 + i) * 7 * q; pts.push([x * L * q + nx * (b + w * 30 * q * q), y * L * q + x * b]); }
      line(g, pts, '#58b368', 11); const [hx, hy] = pts.at(-1), d = k.dir; g.save(); g.translate(hx, hy); g.beginPath(); g.ellipse(d * 3, 0, 12, 9.5, 0, 0, 7); ink(g, 6); g.fillStyle = '#6fcf7e'; g.fill(); g.fillStyle = INK; for (const e of [0, 8]) { g.beginPath(); g.arc(d * e, -3, 2.1, 0, 7); g.fill(); } g.strokeStyle = '#e8483c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(d * 14, 2); g.lineTo(d * 20, 3); g.moveTo(d * 20, 3); g.lineTo(d * 24, 0); g.moveTo(d * 20, 3); g.lineTo(d * 24, 7); g.stroke(); g.restore();
    }
  };
  const glare = (g, { m, k, t, mv }) => {
    const n = t - mv.s, on = clamp((t - 6) / 5, 0, 1) * clamp((12 - n) / 8, 0, 1); if (on <= 0) return; g.translate(k.head.x, k.head.y); g.scale(k.dir, 1); g.globalCompositeOperation = 'lighter';
    for (const ex of [-0.22, 0.34]) { const x = ex * m.headR, y = 0.2 * m.headR, R = 19 + Math.sin(t * 0.9) * 2, q = g.createRadialGradient(x, y, 2, x, y, R); q.addColorStop(0, `rgba(210,255,120,${0.38 * on})`); q.addColorStop(1, 'rgba(120,255,120,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
  };
  // 飛出去的視線：一顆發光的大眼睛，後面拖著一圈一圈的光
  const look = (g, s) => {
    const d = s.dir, p = 1 + Math.sin(s.t * 0.5) * 0.06; g.lineCap = 'round'; for (let i = 3; i > 0; i--) { const q = (i + s.t * 0.12 % 1) / 4; g.globalAlpha = 1 - q; for (const [w, c] of [[9, '#2f7a45'], [5, '#b8ff8a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(-d * q * 74, 0, 8, 30 - q * 12, 0, d > 0 ? 1.9 : -1.2, d > 0 ? 4.4 : 1.2); g.stroke(); } } g.globalAlpha = 1;
    g.scale(p, p); const E = () => { g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(0, -40, 34, 0); g.quadraticCurveTo(0, 40, -34, 0); g.closePath(); }; E(); ink(g, 8); g.fillStyle = '#f4ffd0'; g.fill(); g.save(); E(); g.clip(); g.fillStyle = '#4fc862'; g.beginPath(); g.arc(d * 5, 0, 17, 0, 7); g.fill(); g.fillStyle = '#c8ff62'; g.beginPath(); g.arc(d * 5, 0, 11, 0, 7); g.fill(); g.fillStyle = '#16301c'; g.beginPath(); g.ellipse(d * 5, 0, 3.6, 14, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 5 + 6, -8, 4, 0, 7); g.fill(); g.restore();
  };
  // KPI 神諭：手上的水晶球，裡面看得到數字往上走
  const orb = (g, { k, t, mv }) => {
    const on = clamp(t / 6, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 7, 0, 1), h = k.af[2]; if (on <= 0) return; g.translate(h.x + k.dir * 6, h.y - 27); g.scale(on, on); const q = g.createRadialGradient(0, 0, 10, 0, 0, 52); q.addColorStop(0, 'rgba(200,150,255,.65)'); q.addColorStop(1, 'rgba(200,150,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill();
    box(g, -15, 17, 30, 11, 4, '#e0a83a', 6); g.beginPath(); g.arc(0, 0, 23, 0, 7); ink(g, 7); g.fillStyle = '#8e63d8'; g.fill(); g.beginPath(); g.arc(3, 4, 17, 0, 7); g.fillStyle = '#b48cf0'; g.fill(); g.strokeStyle = '#fff3a8'; g.lineWidth = 4; g.lineJoin = g.lineCap = 'round'; const z = clamp((t - 5) / 9, 0, 1); g.beginPath(); [[-12, 9], [-5, 2], [1, 6], [12, -8]].forEach(([x, y], i) => { if (i / 3 <= z) g.lineTo(x, y); }); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-9, -11, 6, 4, -0.7, 0, 7); g.fill();
  };
  // 天上掉下來的石板，刻著 KPI；落點先亮一個紫色的圈
  const slab = (g, s) => {
    const w = s.mv.shot, n = s.t - w.lead, floor = -s.y, q = clamp(s.t / w.lead, 0, 1), out = clamp(s.out / 8, 0, 1);
    if (n < w.sky) { g.save(); g.translate(0, floor); g.scale(1, 0.26); g.globalAlpha = 0.85; for (const [r, lw, c] of [[w.r + 16, 9, '#5a2f9a'], [w.r + 16, 4, '#d8b4ff'], [(w.r + 16) * (1.9 - 0.9 * q), 5, '#d8b4ff']]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.globalAlpha = 0.3 + 0.2 * Math.sin(s.t * 0.8); g.beginPath(); g.arc(0, 0, w.r + 14, 0, 7); g.fillStyle = '#b48cf0'; g.fill(); g.restore(); }
    if (n < 0) return; if (n < w.sky) for (const x of [-22, 0, 22]) { g.globalAlpha = 0.6; g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -66); g.lineTo(x, -130); g.stroke(); }
    g.globalAlpha = n > w.sky ? out : 1; g.translate(0, 34 - 46); const j = n > w.sky ? 4 : 0; g.translate(0, j); if (n > w.sky) g.rotate(0.05);
    g.beginPath(); g.moveTo(-36, 46); g.lineTo(-36, -30); g.quadraticCurveTo(-34, -52, 0, -54); g.quadraticCurveTo(34, -52, 36, -30); g.lineTo(36, 46); g.closePath(); ink(g, 8); g.fillStyle = '#d9d4c4'; g.fill(); g.fillStyle = '#b9b3a0'; g.fillRect(-36, 34, 72, 12); g.strokeStyle = '#c99a2e'; g.lineWidth = 4; g.beginPath(); g.moveTo(-28, 28); g.lineTo(-28, -27); g.quadraticCurveTo(-26, -44, 0, -45); g.quadraticCurveTo(26, -44, 28, -27); g.lineTo(28, 28); g.closePath(); g.stroke();
    words(g, 'KPI', 0, -16, 25, '#5a4a2a'); for (const [x, h] of [[-15, 8], [-4, 14], [7, 21]]) { g.fillStyle = '#c99a2e'; g.fillRect(x, 22 - h, 8, h); }
  };
  // 企劃書加大版：拿著往前揮。BOOK 是書比手再長出去多少（身高的幾倍）
  const BOOK = 0.42, swingPlan = (g, { m, k, t, mv }) => {
    const n = t - mv.s, a = grip(g, k); if (n > -4 && n < 9) { g.save(); const R = BOOK * m.H * 0.98, fade = clamp((9 - n) / 9, 0, 1), from = -k.dir * 2.2; g.globalAlpha = fade * 0.8; g.beginPath(); g.arc(0, 0, R, a + from, a, k.dir < 0); g.arc(0, 0, R * 0.55, a, a + from * 0.8, k.dir > 0); g.closePath(); g.fillStyle = '#bfe2ff'; g.fill(); g.restore(); }
    g.rotate(a + Math.PI / 2); g.translate(0, -44); g.scale(1.75, 1.75); plan(g);
  };
  // 多工處理：背後多長出四隻手，同時拿奶瓶、手機、鍋鏟、筆電。畫在人後面
  const TOOLS = [
    g => { box(g, -11, -34, 22, 34, 7, '#fdfaf2', 6); box(g, -11, -14, 22, 14, 5, '#ffe9b8', 0); box(g, -13, -43, 26, 11, 4, '#ff9fb0', 6); g.beginPath(); g.ellipse(0, -48, 6, 7, 0, 0, 7); ink(g, 5); g.fillStyle = '#ffd9a8'; g.fill(); g.strokeStyle = '#9ab'; g.lineWidth = 2; for (const y of [-26, -20]) { g.beginPath(); g.moveTo(-11, y); g.lineTo(-4, y); g.stroke(); } },
    g => { box(g, -14, -44, 28, 46, 6, '#3a4152', 6); box(g, -10, -39, 20, 33, 3, '#dff3ff', 0); g.fillStyle = '#ff6a7a'; g.beginPath(); g.arc(5, -33, 5, 0, 7); g.fill(); g.fillStyle = '#7ab8e8'; for (const y of [-25, -18, -11]) g.fillRect(-7, y, 14, 3.5); },
    g => { line(g, [[0, 8], [0, -26]], '#a8643c', 6); box(g, -14, -58, 28, 34, 7, '#c3ccd6', 6); g.strokeStyle = '#7f8a98'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x, -50); g.lineTo(x, -34); g.stroke(); } },
    g => { box(g, -26, -40, 52, 36, 5, '#c3ccd6', 6); box(g, -21, -35, 42, 26, 2, '#4f8fd6', 0); g.fillStyle = '#ffe15a'; for (const [x, h] of [[-14, 8], [-4, 13], [6, 19]]) g.fillRect(x, -11 - h, 8, h); box(g, -30, -6, 60, 9, 4, '#e4e9ee', 6); },
  ], ARMS = [118, 82, 46, 8];
  const manyArms = (g, { m, k, t, mv, o }) => {
    const on = clamp((t - 1) / (mv.s - 1), 0, 1) * clamp((mv.s + mv.a + mv.r + 4 - t) / 8, 0, 1); if (on <= 0) return; const L = m.H * 0.5 * on, cx = k.sh.x, cy = k.sh.y + 8; g.save(); g.globalAlpha = on * 0.55; g.strokeStyle = '#ffd83e'; g.lineWidth = 7; g.beginPath(); g.arc(k.head.x, k.head.y, m.headR * 1.3, 0, 7); g.stroke(); g.restore();
    ARMS.forEach((deg, i) => { const a = (deg + Math.sin(t * 0.55 + i * 1.6) * 9) * Math.PI / 180, x = cx + Math.cos(a) * L * k.dir, y = cy - Math.sin(a) * L, mx = cx + Math.cos(a - 0.28) * L * 0.55 * k.dir, my = cy - Math.sin(a - 0.28) * L * 0.55; line(g, [[mx, my], [x, y]], '#ffe0cc', m.limb * 0.95, 7); line(g, [[cx, cy], [mx, my]], o.top, m.limb * 1.2, 7); g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, m.hand * 0.95, 0, 7); ink(g, 7); g.fillStyle = '#ffe0cc'; g.fill(); g.rotate(Math.sin(t * 0.7 + i) * 0.16); g.scale(0.95, 0.95); TOOLS[i](g); g.restore(); });
  };
  const ward = (f, o, M) => { if (f.t < 4 || f.t > 20) return; for (const s of M.shots) if (s.side !== f.side && s.mv.rank < 4 && s.left > 0 && s.t >= 0 && Math.abs(s.x - f.x) < f.m.push + 76 && s.y > f.y - f.m.H * 1.2) { s.left = 0; M.emit('guard', f, { x: s.x, y: s.y }); } };
  // 暫停鈕：一根柱子，上面一顆大紅按鈕，拍下去會扁
  const button = (g, { k, t, mv }) => {
    const on = fadeIO(t, mv, 4, 6), down = clamp((t - mv.s + 2) / 2, 0, 1) * clamp((mv.s + 12 - t) / 5, 0, 1); if (on <= 0) return; g.globalAlpha = on; g.translate(k.x + k.dir * 66, k.y); g.scale(1, 0.5 + on * 0.5); box(g, -12, -52, 24, 52, 4, '#8b94a6', 7); box(g, -30, -8, 60, 12, 5, '#5f6878', 7); const h = lerp(30, 15, down); g.beginPath(); g.moveTo(-29, -60); g.bezierCurveTo(-29, -60 - h * 1.3, 29, -60 - h * 1.3, 29, -60); g.closePath(); ink(g, 7); g.fillStyle = '#e8483c'; g.fill(); g.beginPath(); g.ellipse(-10, -60 - h * 0.66, 9, 3.4, -0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill(); box(g, -35, -62, 70, 15, 6, '#f2c23a', 7); g.fillStyle = INK; for (const x of [-7, 3]) g.fillRect(x, -60, 4.5, 11);
    const n = t - mv.s; if (n >= 0 && n < 12) { g.globalAlpha = 1 - n / 12; g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6, r = 44 + n * 4; g.beginPath(); g.moveTo(Math.cos(a) * r, -62 + Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 14), -62 + Math.sin(a) * (r + 14)); g.stroke(); } }
  };
  // 媽媽包：從手上甩下去
  const BAG = 0.16, bag = (g, { k }) => { const a = grip(g, k); g.rotate(a - Math.PI / 2); g.scale(k.dir, 1); g.beginPath(); g.ellipse(0, 12, 13, 15, 0, Math.PI, 0); ink(g, 9); g.strokeStyle = '#a8643c'; g.lineWidth = 4; g.stroke(); box(g, -25, 12, 50, 38, 11, '#c98452'); box(g, -25, 12, 50, 16, 9, '#a8643c', 0); box(g, -6, 23, 12, 10, 3, '#ffd76a', 4); };
  // 活動開跑的牌子
  const sign = (g, { k, t }) => { const a = grip(g, k); g.rotate(a + Math.PI / 2 + Math.sin(t * 0.5) * 0.08); line(g, [[0, 14], [0, -30]], '#c98d5a', 6); box(g, -38, -96, 76, 68, 10, '#ff8f3c'); g.lineWidth = 2.5; g.strokeStyle = '#fff3c8'; g.strokeRect(-32, -90, 64, 56); words(g, '活動', 0, -75, 25, '#fff'); words(g, '開跑', 0, -48, 25, '#fff'); };
  // 奧林帕斯眾神：坐在雲上的 Q 版半身像。原點是下巴下面，kind 0 宙斯、1 雅典娜、2 波賽頓
  const cloud = (g, w, c = '#fff8e8') => { g.beginPath(); for (const [x, y, r] of [[-0.8, 4, 0.34], [-0.35, -6, 0.46], [0.15, -9, 0.5], [0.62, -3, 0.42], [0.95, 7, 0.28], [0.1, 9, 0.5], [-0.5, 10, 0.38]]) { g.moveTo(x * w + r * w, y); g.arc(x * w, y, r * w, 0, 7); } ink(g, 8); g.fillStyle = c; g.fill(); };
  const god = (g, kind, t, strike) => {
    const skin = '#ffdcc2', robe = ['#fffdf5', '#f6ead0', '#bfe6ee'][kind], hair = ['#f4f1ea', '#a8643c', '#3aa0a8'][kind]; g.lineJoin = g.lineCap = 'round';
    // 手和武器
    const up = strike ? -0.5 : 0; g.save(); g.translate(46, 4); g.rotate(up + Math.sin(t * 0.12 + kind) * 0.06); line(g, [[-10, 14], [14, -8], [24, -34]], skin, 15, 7); g.translate(24, -38);
    if (kind === 0) { g.beginPath(); [[-6, 30], [-26, -4], [-8, -6], [-18, -48], [22, -14], [4, -10], [18, 14], [2, 10]].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); ink(g, 8); g.fillStyle = '#ffd83e'; g.fill(); } else if (kind === 1) { line(g, [[0, 52], [0, -58]], '#c98d5a', 6); g.beginPath(); g.moveTo(-10, -54); g.lineTo(0, -84); g.lineTo(10, -54); g.closePath(); ink(g, 6); g.fillStyle = '#e4e9ee'; g.fill(); } else { line(g, [[0, 52], [0, -52]], '#e0a83a', 6); line(g, [[-17, -76], [-17, -52], [17, -52], [17, -76]], '#e0a83a', 6); line(g, [[0, -52], [0, -84]], '#e0a83a', 6); } g.restore();
    box(g, -44, -8, 88, 60, 26, robe, 8); g.strokeStyle = '#e0a83a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-26, -6); g.quadraticCurveTo(-4, 26, 34, 34); g.stroke(); if (kind === 1) { g.beginPath(); g.arc(-44, 22, 24, 0, 7); ink(g, 8); g.fillStyle = '#e0a83a'; g.fill(); g.beginPath(); g.arc(-44, 22, 12, 0, 7); g.fillStyle = '#fff3c8'; g.fill(); }
    // 頭
    g.translate(0, -44); if (kind === 1) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -30); g.bezierCurveTo(s * 66, -20, s * 52, 30, s * 62, 66); g.bezierCurveTo(s * 44, 76, s * 24, 62, s * 26, 24); g.closePath(); ink(g, 8); g.fillStyle = hair; g.fill(); } else { g.beginPath(); g.ellipse(0, -2, 50, 46, 0, 0, 7); ink(g, 8); g.fillStyle = hair; g.fill(); }
    g.beginPath(); g.ellipse(0, 0, 41, 38, 0, 0, 7); ink(g, 5); g.fillStyle = skin; g.fill();
    if (kind !== 1) { g.beginPath(); g.moveTo(-42, 2); g.bezierCurveTo(-46, 44, -22, 64, 0, 66); g.bezierCurveTo(22, 64, 46, 44, 42, 2); g.bezierCurveTo(30, 16, 16, 14, 0, 14); g.bezierCurveTo(-16, 14, -30, 16, -42, 2); g.closePath(); ink(g, 6); g.fillStyle = hair; g.fill(); g.beginPath(); g.ellipse(0, 25, 10, 5, 0, 0, 7); g.fillStyle = '#9c3240'; g.fill(); } else { g.beginPath(); g.moveTo(-9, 17); g.quadraticCurveTo(0, 27, 9, 17); g.closePath(); g.fillStyle = '#e0566a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; for (const s of [-1, 1]) { g.moveTo(s * 18, -5); g.lineTo(s * 26, -10); } g.stroke(); }
    g.beginPath(); g.moveTo(-43, -4); g.bezierCurveTo(-44, -48, 44, -48, 43, -4); g.bezierCurveTo(26, -12, 8, -22, 0, -24); g.bezierCurveTo(-10, -18, -28, -14, -43, -4); g.closePath(); g.fillStyle = hair; g.fill();
    g.fillStyle = INK; for (const x of [-15, 15]) { g.beginPath(); g.ellipse(x, 1, 4.6, 7, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const x of [-13.5, 16.5]) { g.beginPath(); g.arc(x, -2, 1.8, 0, 7); g.fill(); } g.strokeStyle = kind === 0 ? '#c9c4b8' : INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 24, -13); g.lineTo(s * 9, -9); g.stroke(); } g.fillStyle = 'rgba(245,138,134,.55)'; for (const x of [-27, 27]) { g.beginPath(); g.ellipse(x, 9, 7, 4, 0, 0, 7); g.fill(); }
    if (kind === 1) { g.beginPath(); g.moveTo(-45, -12); g.bezierCurveTo(-46, -60, 46, -60, 45, -12); g.quadraticCurveTo(0, -30, -45, -12); g.closePath(); ink(g, 7); g.fillStyle = '#e8b83e'; g.fill(); g.beginPath(); g.moveTo(-34, -40); g.bezierCurveTo(-30, -78, 34, -78, 40, -34); g.bezierCurveTo(22, -54, -14, -56, -34, -40); g.closePath(); ink(g, 7); g.fillStyle = '#e5533d'; g.fill(); }
    else { for (let i = 0; i < 9; i++) { const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 8; g.save(); g.translate(Math.cos(a) * 44, -2 + Math.sin(a) * 39); g.rotate(a + (i < 4 ? 1.1 : 2)); g.beginPath(); g.ellipse(0, 0, 11, 5, 0, 0, 7); ink(g, 4); g.fillStyle = '#ffd23e'; g.fill(); g.restore(); } }
  };
  // 眾神登場和倒數。照螢幕的位置畫（上面中間），所以鏡頭在哪裡都看得到
  const AFTER = 54, EACH = 14, LEAD = 26, BOLTS = 5, TAIL = 40, olympus = (g, s, cam) => {
    if (s.i !== BOLTS - 1) return; const n = s.t + AFTER + EACH * s.i, end = AFTER + EACH * s.i + TAIL, on = clamp(n / 12, 0, 1) * clamp((end - n) / 10, 0, 1), z = cam.z; g.translate(-s.x, -s.y); g.translate(cam.x, -KAO.GROUND / z); g.scale(1 / z, 1 / z); g.globalAlpha = on * 0.42; g.fillStyle = '#2a1d4a'; g.fillRect(-900, -200, 1800, KAO.GROUND + 200);
    const q = g.createRadialGradient(0, 215, 30, 0, 215, 420); q.addColorStop(0, 'rgba(255,225,130,.8)'); q.addColorStop(1, 'rgba(255,225,130,0)'); g.globalAlpha = on; g.fillStyle = q; g.fillRect(-460, -200, 920, 820); const strike = n > AFTER + LEAD - 8 && (n - AFTER - LEAD + 200) % EACH < 7;
    for (const [kind, x, y, size] of [[1, -215, 232, 0.86], [2, 215, 232, 0.86], [0, 0, 222, 1.06]]) { g.save(); g.translate(x, y - (1 - on) * 60 + Math.sin(n * 0.07 + kind * 2) * 4); g.scale(size, size); g.save(); god(g, kind, n, strike && !kind); g.restore(); g.translate(0, 62); cloud(g, 74); g.restore(); }
    if (n < AFTER) { const m = Math.floor(n / (AFTER / 3)), p = n % (AFTER / 3) / (AFTER / 3); g.globalAlpha = on * clamp((1 - p) * 3, 0, 1); KAO.text(g, String(3 - m), 0, 392, 88 * (1.5 - 0.5 * clamp(p * 4, 0, 1)), { col: '#ffe15a' }); }
  };
  // 一道金色雷電：先在地上亮一個圈，時間到才打下來
  const bolt = (g, s) => {
    const w = s.mv.shot, n = s.t - w.lead, floor = -s.y; g.translate(0, floor); if (n < 2) { const q = clamp(s.t / w.lead, 0, 1); g.save(); g.scale(1, 0.26); for (const [r, lw, c] of [[w.r + 12, 9, '#a8641a'], [w.r + 12, 4.5, '#ffe15a'], [(w.r + 12) * (2 - q), 5, '#ffe15a']]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.globalAlpha = 0.25 + 0.25 * q; g.beginPath(); g.arc(0, 0, w.r + 10, 0, 7); g.fillStyle = '#ffe15a'; g.fill(); g.restore(); }
    if (n < 0 || n > 10) return; g.globalAlpha = clamp((11 - n) / 7, 0, 1); zap(g, -60, -760, 0, 0, s.i * 3 + (n >> 1), 1.5); zap(g, 30, -420, 34, 0, s.i * 5 + (n >> 1) + 9, 0.7); g.fillStyle = '#fff6c0'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = Math.PI + i * Math.PI / 13, r = (i % 2 ? 26 : 62) + n * 3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } g.fill();
  };
  // 媽媽怒吼：音波往兩邊擴散，邊緣有宙斯的雷。畫的範圍跟打到的範圍一樣
  const spread = (t, mv) => lerp(70, 250, clamp((t - mv.s) / (mv.a - 8), 0, 1));
  const shout = (g, { m, k, t, mv }) => {
    if (t < mv.s) { const q = clamp(t / mv.s, 0, 1); g.globalAlpha = q; g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r = 120 - (t * 5 + i * 9) % 50; g.beginPath(); g.moveTo(k.head.x + Math.cos(a) * r, k.head.y + Math.sin(a) * r); g.lineTo(k.head.x + Math.cos(a) * (r + 16), k.head.y + Math.sin(a) * (r + 16)); g.stroke(); } return; }
    const n = t - mv.s, R = spread(t, mv) + 20, a = clamp((mv.a + 10 - n) / 12, 0, 1); if (a <= 0) return; g.translate(k.x, k.y); g.lineCap = 'round';
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = R - i * 52 - (n * 4 % 14); if (x < 64) continue; const h = 46 + x * 0.24; for (const [w, c] of [[13, INK], [8, ['#ffb52e', '#ff7a4a'][i % 2]], [3, '#fff3c8']]) { g.globalAlpha = a * (1 - i * 0.16); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let j = -8; j <= 8; j++) { const b = j / 8; g.lineTo(d * (x - 30 * b * b + Math.sin(j * 2.1 + n) * 3), -78 + b * h); } g.stroke(); } }
    g.globalAlpha = a; if (n % 12 < 8) for (const d of [-1, 1]) { const x = d * (R - 34); zap(g, x - d * 40, -470, x, 0, (n / 4 | 0) + d, 1); g.fillStyle = '#fff6c0'; g.beginPath(); for (let i = 0; i < 12; i++) { const b = Math.PI + i * Math.PI / 11, r = i % 2 ? 16 : 40; g.lineTo(x + Math.cos(b) * r, Math.sin(b) * r * 0.8); } g.fill(); }
  };
  // 勝利：拿出今天的待辦板子，一項一項打勾，最後蓋上「搞定」
  const TODO = ['開會', '接小孩', '打贏'], todo = (g, { k, t }) => {
    const on = clamp((t - 6) / 8, 0, 1), h = k.af[2]; if (on <= 0) return; const pop = n => { const q = clamp((t - n) / 7, 0, 1); return q * (1 + Math.sin(q * Math.PI) * 0.5); }; g.translate(h.x + k.dir * 47, h.y - 20); g.rotate(0.07 * k.dir + Math.sin(t * 0.09) * 0.025); g.scale(on, on);
    box(g, -45, -58, 90, 112, 9, '#b9784a', 8); box(g, -37, -47, 74, 94, 4, '#fffdf5', 0); box(g, -17, -66, 34, 17, 6, '#9aa6b4', 6);
    TODO.forEach((w, i) => { const y = -33 + i * 24; g.strokeStyle = '#8a7a80'; g.lineWidth = 3; g.strokeRect(-31, y - 8, 16, 16); KAO.text(g, w, -9, y, 14, { col: INK, w: 0, align: 'left' }); const q = pop(24 + i * 15); if (!q) return; g.save(); g.translate(-22, y - 2); g.scale(q, q); g.lineJoin = g.lineCap = 'round'; for (const [lw, c] of [[10, INK], [5.5, '#3fc878']]) { g.beginPath(); g.moveTo(-9, 0); g.lineTo(-2, 8); g.lineTo(13, -12); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.restore(); });
    const q = pop(74); if (q) { g.save(); g.translate(8, 47); g.rotate(-0.1); g.scale(q, q); box(g, -32, -15, 64, 30, 8, '#e8483c', 7); g.lineWidth = 2; g.strokeStyle = '#ffd9d0'; g.strokeRect(-27, -10.5, 54, 21); KAO.text(g, '搞定', 0, 1, 18, { col: '#fff', w: 0 }); g.restore(); }
  };

  KAO.addFighter({
    id: 'annie', name: '安妮', title: '小瓶子擺第一的企劃媽媽',
    about: {
      dl: [['職業', '行銷企劃'], ['家庭', '小瓶子的媽媽，小瓶子是生活的重心'], ['興趣', '看劇、旅遊'], ['身材', '165 公分、50 公斤，標準身材'], ['類型', '控制型：定住對手、自動閃避，再走過去打；力氣和血都少一點']],
      list: [
        '外觀：深棕黑色的及肩直髮，中分、髮尾往內彎；圓圓的眼睛、細細的眉毛、甜甜的笑容；粉色針織外套、袖子推到手肘下面，裡面黑色上衣，深藍牛仔褲、白鞋。',
        '個性：平常笑咪咪，一生氣全家都安靜。上班做企劃，下班顧小瓶子，兩邊都不漏。',
        '動作：開場兩手叉腰；贏了拿出今天的待辦板子，一項一項打勾，最後蓋上「搞定」。',
        '招式是「媽媽＋希臘眾神」：媽媽（凝視、雷達、多工處理、暫停鈕、怒吼、媽媽包）、上班（企劃書、KPI 神諭、活動開跑），眾神來幫忙（梅杜莎的眼睛、神諭、宙斯的雷）。',
        '打法：用凝視把人變成石頭，走過去打；對手一直走來走去就丟 KPI 神諭；跳過來用多工處理；有 50 氣時，對手貼過來就按暫停鈕反擊。兩招大絕招都有範圍：活動開跑打前後半個畫面、怒吼打身體兩邊。',
      ],
    },
    body: { cm: 165, head: 1, build: 0.88, belly: 0, arms: 0.98, legs: 1.04 },
    head: { img: { normal: 'annie.png', attack: 'annie_attack.png', hurt: 'annie_hurt.png', win: 'annie_win.png', focus: 'annie_focus.png', roar: 'annie_roar.png', gaze: 'annie_gaze.png' }, skin: '#ffe0cc', hair: '#35242a', style: 'long' },
    // 粉色針織外套（袖子推到手肘下面）、黑色內搭、深藍牛仔褲
    outfit: { top: '#e9bfc3', inner: '#33303a', bottom: '#4a6088', shoes: '#fbf7f0', sleeve: 'mid', pants: 'long', collar: 'round' },
    alt: { top: '#9cc3b4', inner: '#fbf3e4', bottom: '#8a6a58', shoes: '#5a4038' },
    // 外套敞開，中間露出內搭
    drawBody(g, m, o) {
      const n = m.half, T = m.torso, side = s => { g.beginPath(); g.moveTo(n * (0.28 + s * 0.42), -T * 1.2); g.bezierCurveTo(n * (0.28 + s * 0.5), -T * 0.8, n * (0.28 + s * 0.2), -T * 0.5, n * (0.3 + s * 0.44), n * 0.4); };
      g.fillStyle = o.inner; g.beginPath(); g.moveTo(-n * 0.14, -T * 1.2); g.bezierCurveTo(-n * 0.22, -T * 0.8, n * 0.08, -T * 0.5, -n * 0.14, n * 0.4); g.lineTo(n * 0.74, n * 0.4); g.bezierCurveTo(n * 0.48, -T * 0.5, n * 0.78, -T * 0.8, n * 0.7, -T * 1.2); g.closePath(); g.fill();
      for (const s of [-1, 1]) { side(s); g.lineWidth = 2.6; g.strokeStyle = 'rgba(70,30,40,.75)'; g.stroke(); }
    },
    poses: {
      intro: P(-3, 4, [-64, 30], [30, 150], 0.96, 0, [-0.3], [0.3]),
      win: P(-6, -3, [44, 78], [-34, 30], 0.96, -0.02, [-0.28], [0.32], { sa: 1.14 }),
      dodge: P(-20, 10, [30, 110], [50, 120], 0.8, -0.1, [0.34, 0.1], [-0.3], { tf: 16 }),
      gaze0: P(-10, 4, [-40, 20], [-20, 40], 0.84, -0.12, [-0.4], [0.36]),
      gaze1: P(18, -8, [-56, -20], [-40, 10], 0.84, 0.2, [-0.48], [0.5], { go: 4, tf: -12 }),
      orb0: P(-4, 8, [20, 66], [30, 84], 0.86, -0.06, [-0.36], [0.36]),
      orb1: P(-8, -4, [56, 84], [40, 100], 0.95, 0.04, [-0.36], [0.4], { sa: 1.14 }),
      whack0: P(-14, 8, [192, 206], [40, 90], 0.8, -0.2, [-0.46], [0.4]),
      whack1: P(24, -14, [68, 78], [-60, -20], 0.74, 0.26, [-0.58, 0.06], [0.54], { go: 8, tw: -1.2, sa: 1.06, tf: -28 }),
      multi0: P(10, -4, [20, 96], [20, 90], 0.6, 0, [-0.18], [0.44]),
      multi1: P(-4, -4, [70, 100], [60, 96], 0.98, 0, [0.28, 0.5], [-0.1], { go: 20, tf: -18, tb: -34, sa: 1.16 }),
      btn0: P(-10, 6, [196, 208], [-20, 40], 0.92, -0.1, [-0.36], [0.36]),
      btn1: P(14, -4, [52, 78], [-46, 10], 0.8, 0.12, [-0.46], [0.46], { go: 4, sa: 1.1, tf: -10 }),
      rally0: P(-6, 4, [60, 130], [-30, 40], 0.78, -0.1, [-0.38], [0.4]),
      rally1: P(-9, -2, [112, 152], [-40, 30], 0.93, 0.04, [-0.4], [0.42], { sa: 1.34 }),
      roar0: P(-16, -10, [-30, 60], [-10, 70], 0.9, -0.08, [-0.36], [0.38]),
      roar1: P(16, -14, [-62, -28], [-44, -12], 0.72, 0.06, [-0.62], [0.62]),
      bag0: P(-12, 8, [140, 186], [30, 100], 0.95, 0, [-0.3, 0.34], [0.3, 0.56], { tf: -22 }),
      bag1: P(24, -12, [58, 66], [-44, 20], 0.95, 0, [-0.5, 0.34], [0.22, 0.5], { sa: 1.16, tf: -36, tb: -16 }),
    },
    stats: { hp: 96, power: 0.94, speed: 1.06, jump: 1.05 },
    moves: { apunch: { name: '媽媽包', desc: '跳起來把包包往下甩，什麼都裝的媽媽包很重；對手要站著擋', s: 7, a: 9, dmg: 8, pose: ['bag0', 'bag1'], prop: bag, reach: BAG } },
    // 被動：不用按，充飽會自己閃開一次
    radar: { name: '媽媽雷達', desc: '不用按。名字旁邊的雷達充飽以後，站著、走路、蹲著快被打到時會自己往後閃開一次，用掉要重新充；大絕招、噓閃不掉，跳起來和出招中也不會閃', cd: 960, first: 480, inv: 18 },
    skills: {
      // 石化不扣血，要自己走過去打，一打到就解開；剛石化過的人 2 秒內不會再石化
      '236P': KAO.special('shot', { name: '媽媽凝視', desc: '媽媽瞪你一眼，梅杜莎的視線直直飛出去，被看到就變成石頭；不扣血，要自己走過去打，一打到就解開；剛石化過的人 2 秒內只會痛一下。擋得住，也跳得過去', say: '媽媽在看你喔……', sfx: 'gaze', face: 'gaze', pose: ['gaze0', 'gaze1'], prop: snakes, under: true, over: glare, s: 17, r: 20, dmg: 0, freeze: 42, calm: 120, again: 4, stone: true, stun: 16, push: 4, shot: { r: 24, speed: 9, from: [64, -104], draw: look } }),
      '214P': KAO.special('shot', { name: 'KPI 神諭', desc: '看水晶球，預知對手下一步會走到哪裡，KPI 石板就從天上砸在那裡；對手臨時改走別的方向就躲得掉。擋得住', say: '神諭顯靈……', sfx: 'oracle', face: 'focus', s: 15, r: 20, dmg: 9, push: 5, pose: ['orb0', 'orb1'], prop: orb, shot: { r: 34, foresee: true, sky: 9, lead: 20, top: 560, range: 560, life: 46, land: 'slab', draw: slab } }),
      '236K': KAO.special('dash', {
        name: '企劃書', desc: '往前衝一步，拿加大版的企劃書揮下去，比拳腳打得遠；打中會倒地', say: '企劃書看過了沒！', sfx: 'whack', pose: ['whack0', 'whack1'], prop: swingPlan, under: t => t < 12, s: 13, a: 9, r: 21, dmg: 12, vx: 11, demo: { mid: 40 },
        shape: f => { const [, e, h] = f.k.af, q = BOOK * f.m.H / Math.hypot(h.x - e.x, h.y - e.y); return { a: h, b: { x: h.x + (h.x - e.x) * q, y: h.y + (h.y - e.y) * q }, r: 27 }; },
      }),
      '623P': KAO.special('rise', { name: '多工處理', desc: '背後多長出四隻手，奶瓶、手機、鍋鏟、筆電一起來，往上打跳過來的人，飛過來的東西也會撥掉（大絕招除外）；剛出招時打不到', say: '我忙得過來！', sfx: 'multi', pose: ['multi0', 'multi1'], prop: manyArms, under: true, limb: 'af', body: false, s: 7, a: 13, dmg: 11, vx: 6, vy: 9, lag: 22, onFrame: ward,
        shape: f => ({ a: { x: f.k.sh.x + f.dir * 14, y: f.k.hip.y }, b: { x: f.k.sh.x + f.dir * 52, y: f.k.sh.y - f.m.H * 0.34 }, r: 42 }) }),
      // 時間停住的時候打得到人；被打到就會動
      '214K': { rank: 3, name: '暫停鈕', desc: '拍下暫停鈕，旁邊這一圈的時間停住，對手和他丟出來的東西都不會動，趁現在反擊；擋不住，但是站在圈圈外面就沒事', say: '先暫停一下！', sfx: 'swing', cost: 50, use: 'freeze', hold: 42, range: 300, inv: 9, s: 10, a: 3, r: 16, dmg: 0, stun: 0, push: 0, level: 'mid', face: 'focus', pose: ['btn0', 'btn1'], prop: button, onFrame(f, o, M) { if (f.t === f.move.s) M.hold(f, f.move); } },
      '236236P': KAO.special('superShot', { name: '活動開跑', en: 'EVENT LAUNCH', desc: '舉牌宣布活動開跑，宙斯、雅典娜、波賽頓在天上倒數三二一，接著連打五道金色雷電，同時攻擊力提升 6 秒。每道雷都先在地上亮一個圈，一直走就躲得掉，也擋得住；離安妮半個畫面以外打不到', say: '活動開跑！', sfx: 'event', pose: ['rally0', 'rally1'], prop: sign, face: 'focus', s: 20, dmg: 7, push: 3, stun: 22, shot: { from: [0, -300], fan: Array.from({ length: BOLTS }, (_, i) => [0, 0, i === BOLTS - 1 ? { down: true } : {}]), after: AFTER, each: EACH, lead: LEAD, sky: 2, h: 300, r: 42, range: 420, hits: 1, life: TAIL, pop: 'move', land: 'thunder', draw: bolt, behind: olympus }, down: false, onFrame(f) { if (f.t === f.move.s) f.boost = 360; }, demo: { gap: 130, len: 200, zoom: 0.38 } }),
      '236236K': KAO.special('superRise', { name: '媽媽怒吼', en: 'MAMA ROAR', desc: '媽媽真的生氣了，音波加上宙斯的雷往兩邊震出去，前面後面都打得到，把人往外彈開；範圍只有身體兩邊，離遠一點就沒事，也擋得住', say: '通通給我過來吃飯！！', sfx: 'mama', pose: ['roar0', 'roar1'], prop: shout, face: 'roar', body: false, limb: 'af', around: true, range: 300, s: 18, a: 30, r: 20, dmg: 30, push: 20, vx: 0, vy: 0, inv: 32, shape: f => { const R = spread(f.t, f.move); return { a: { x: f.x - R + 40, y: f.y - 62 }, b: { x: f.x + R - 40, y: f.y - 62 }, r: 40 }; } }),
    },
    winProp: { prop: todo },
    lines: { win: '全部搞定，回家吃飯囉！' },
  });
}
