// 安妮：行銷企劃＋媽媽，喜歡看劇和旅遊。165 公分、50 公斤；動作快、力氣小一點。招式分四種：企劃、媽媽、看劇、旅遊。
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
  // 頭上的燈泡亮起來（有靈感了），再把企劃書提出去
  const idea = (g, { m, k, t, mv }) => {
    if (t < mv.s) { g.save(); grip(g, k); g.translate(k.dir * 14, 4); g.rotate(-0.12 * k.dir); plan(g); g.restore(); }
    const on = clamp((t - 1) / 4, 0, 1) * clamp((mv.s + 12 - t) / 6, 0, 1); if (on <= 0) return; g.translate(k.head.x + k.dir * m.headR * 0.95, k.head.y - m.headR * 1.02); g.scale(on, on); g.strokeStyle = '#ffc83a'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6, r = 27 + Math.sin(t * 0.8) * 2; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r - 2); g.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9) - 2); g.stroke(); }
    g.beginPath(); g.moveTo(-7, 15); g.bezierCurveTo(-7, 8, -18, 4, -18, -6); g.bezierCurveTo(-18, -30, 18, -30, 18, -6); g.bezierCurveTo(18, 4, 7, 8, 7, 15); g.closePath(); ink(g, 6); g.fillStyle = '#ffe65c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(-2, -7, 10, Math.PI, Math.PI * 1.45); g.stroke(); box(g, -7, 14, 14, 9, 3, '#9aa6b4', 5);
  };
  // 飛出去的企劃書，後面掉幾張紙
  const flyPlan = (g, s) => { const d = s.dir; for (let i = 0; i < 3; i++) { const q = (s.t * 0.05 + i * 0.33) % 1; g.save(); g.globalAlpha = 1 - q; g.translate(-d * (30 + q * 54), Math.sin(s.t * 0.2 + i * 2) * 15 + q * 12); g.rotate(s.t * 0.12 + i); box(g, -8, -10, 16, 20, 2, '#fff', 4); g.restore(); } g.globalAlpha = 1; g.rotate(Math.sin(s.t * 0.3) * 0.16); g.scale(1.08, 1.08); plan(g); };
  // 藍白拖：從上面看，邊飛邊轉；白色鞋底、藍色寬帶子，腳趾那頭比較寬。原點是鞋子中間
  const slipper = g => {
    g.scale(1.22, 1.22); g.beginPath(); g.moveTo(-36, 0); g.bezierCurveTo(-37, -14, -20, -14, -8, -10); g.bezierCurveTo(4, -8, 12, -20, 26, -17); g.bezierCurveTo(40, -14, 41, 10, 28, 15); g.bezierCurveTo(14, 19, 4, 9, -8, 11); g.bezierCurveTo(-20, 14, -36, 13, -36, 0); g.closePath(); ink(g, 6); g.fillStyle = '#fdfdfb'; g.fill();
    g.strokeStyle = '#c3d3de'; g.lineWidth = 1.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-29 + i * 6, -6); g.lineTo(-29 + i * 6, 6); g.stroke(); } g.beginPath(); g.moveTo(2, -13); g.quadraticCurveTo(12, -22, 24, -20); g.quadraticCurveTo(15, -2, 25, 18); g.quadraticCurveTo(12, 20, 1, 13); g.quadraticCurveTo(-4, 0, 2, -13); g.closePath(); ink(g, 6); g.fillStyle = '#2f7fd6'; g.fill();
    g.strokeStyle = '#a9d5ff'; g.lineWidth = 2.6; for (const x of [5, 12]) { g.beginPath(); g.moveTo(x, -11); g.quadraticCurveTo(x - 6, 0, x, 11); g.stroke(); }
  };
  const holdSlipper = (g, { k, t, mv }) => { if (t >= mv.s) return; const a = grip(g, k); g.rotate(a); g.translate(20, 0); slipper(g); };
  const flySlipper = (g, s) => { const d = s.dir; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = s.t * 0.42 * d + i * 2.1; g.globalAlpha = 0.5; g.strokeStyle = '#8fc6ff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 42, a, a + 1); g.stroke(); } g.globalAlpha = 1; g.rotate(s.t * 0.42 * d); slipper(g); };
  // 媽媽包：從手上甩下去
  const BAG = 0.16, bag = (g, { k }) => { const a = grip(g, k); g.rotate(a - Math.PI / 2); g.scale(k.dir, 1); g.beginPath(); g.ellipse(0, 12, 13, 15, 0, Math.PI, 0); ink(g, 9); g.strokeStyle = '#a8643c'; g.lineWidth = 4; g.stroke(); box(g, -25, 12, 50, 38, 11, '#c98452'); box(g, -25, 12, 50, 16, 9, '#a8643c', 0); box(g, -6, 23, 12, 10, 3, '#ffd76a', 4); };
  // 行李箱：人騎在上面，輪子在地上滾。畫在人的後面
  const suitcase = (g, { k, t, mv }) => {
    const on = clamp(t / 6, 0, 1) * clamp((mv.s + mv.a + mv.r - t) / 7, 0, 1); if (on <= 0) return; g.globalAlpha = on; g.translate(k.hip.x, k.y); g.scale(k.dir, 1); const roll = t > mv.s && t < mv.s + mv.a + 6, j = roll ? Math.sin(t * 1.7) * 1.5 : 0;
    if (roll) for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round'; const y = -18 - i * 24, x = -54 - (t * 13 + i * 37) % 46; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 30, y); g.stroke(); }
    for (const x of [-27, 27]) { g.beginPath(); g.arc(x, -7, 7, 0, 7); ink(g, 5); g.fillStyle = '#39404e'; g.fill(); } g.translate(0, j); line(g, [[-30, -60], [-36, -104], [-22, -106]], '#c3ccd6', 5);
    box(g, -40, -68, 80, 57, 13, '#35b0a6'); g.strokeStyle = '#238a82'; g.lineWidth = 4; for (const x of [-20, 0, 20]) { g.beginPath(); g.moveTo(x, -58); g.lineTo(x, -21); g.stroke(); } g.save(); g.translate(24, -28); g.rotate(-0.15); box(g, -13, -9, 26, 18, 3, '#ffe15a', 4); words(g, 'TPE', 0, 1, 11, INK); g.restore(); box(g, -40, -66, 9, 53, 5, 'rgba(255,255,255,.3)', 0);
  };
  // 自拍棒：往上伸出去，到頂的時候閃一下
  const STICK = 0.36, selfie = (g, { m, k, t, mv }) => {
    const a = grip(g, k), q = clamp((t - 2) / (mv.s - 2), 0, 1), L = lerp(18, STICK * m.H, q); g.rotate(a); line(g, [[-12, 0], [L, 0]], '#4a4f5e', 6); line(g, [[L * 0.55, 0], [L, 0]], '#c3ccd6', 4, 0); g.translate(L + 4, 0); g.rotate(Math.PI / 2 - 0.25 * k.dir); box(g, -14, -23, 28, 44, 6, '#f08aa4'); box(g, -10, -18, 20, 33, 3, '#dff3ff', 0); g.beginPath(); g.arc(0, 2, 6, 0, 7); g.fillStyle = '#ffd9c2'; g.fill(); g.beginPath(); g.arc(0, 0, 7, Math.PI, 0); g.fillStyle = '#35242a'; g.fill();
    const n = t - mv.s; if (n < 0 || n > 11) return; g.globalAlpha = 1 - n / 12; const R = 34 + n * 9; g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 16; i++) { const b = i * Math.PI / 8, d = R * (i % 2 ? 0.36 : 1); g.lineTo(Math.cos(b) * d, Math.sin(b) * d); } g.fill(); g.beginPath(); g.arc(0, 0, R * 0.5, 0, 7); g.fillStyle = '#fff'; g.fill();
  };
  // 遙控器：按下去射出一排紅外線
  const BEAM = 300, remote = (g, { k, t, mv }) => {
    grip(g, k); g.scale(k.dir, 1); g.save(); g.rotate(-0.08); box(g, -12, -9, 46, 17, 6, '#3a4152'); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(1 + i * 8, -1, 2.6, 0, 7); g.fillStyle = ['#ff6a5a', '#fff', '#fff', '#7fe8c4'][i]; g.fill(); } g.restore();
    const n = t - mv.s; if (n < -2 || n > mv.a + 7) return; const x1 = BEAM * clamp((n + 3) / 4, 0, 1), fade = clamp((mv.a + 8 - n) / 8, 0, 1); g.lineCap = 'round'; for (let x = 46; x < x1; x += 24) { const h = 8 + x * 0.055; g.globalAlpha = fade; for (const [lw, c] of [[9, INK], [5, '#ff5a6e']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.ellipse(x, -2, 6, h, 0, -1.3, 1.3); g.stroke(); } }
  };
  // 活動開跑的牌子
  const sign = (g, { k, t }) => { const a = grip(g, k); g.rotate(a + Math.PI / 2 + Math.sin(t * 0.5) * 0.08); line(g, [[0, 14], [0, -30]], '#c98d5a', 6); box(g, -38, -96, 76, 68, 10, '#ff8f3c'); g.lineWidth = 2.5; g.strokeStyle = '#fff3c8'; g.strokeRect(-32, -90, 64, 56); words(g, '活動', 0, -75, 25, '#fff'); words(g, '開跑', 0, -48, 25, '#fff'); };
  // 來參加活動的人：五個 Q 版的人拿著氣球、提袋跑過去。原點是這群人的中間，腳底在 -s.y
  const CROWD = [[98, '#f2b632', '#6a4430', 0, 1.14], [-100, '#7a6fd0', '#2f2c38', 1, 1.16], [40, '#4aa88c', '#c98d4a', 1, 1.06], [-46, '#ef7f9a', '#4b2c34', 0, 1.2], [0, '#4f8fd6', '#a9a4ad', 2, 1]];
  const crowd = (g, s) => {
    const d = Math.sign(s.vx), floor = -s.y; g.scale(d, 1); for (let i = 0; i < 5; i++) { const q = (s.t * 0.05 + i * 0.2) % 1; g.globalAlpha = 0.6 * (1 - q); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(-70 - q * 90 + i * 34, floor - 6 - q * 12, 8 + q * 13, 0, 7); g.fill(); } g.globalAlpha = 1;
    CROWD.forEach(([x, top, hair, kind, size], i) => {
      const w = s.t * 0.55 + i * 1.9, hop = Math.abs(Math.sin(w)) * 7; g.save(); g.translate(x, floor - hop + (i > 2 ? 7 : 0)); g.scale(size, size);
      for (const [p, c] of [[w + Math.PI, '#3c4a68'], [w, '#4f6188']]) line(g, [[0, -32], [Math.sin(p) * 13 + 5, -18 + Math.cos(p) * 3], [Math.sin(p) * 21 - 4, Math.min(-3, -7 - Math.cos(p) * 9)]], c, 11);
      box(g, -16, -60, 32, 33, 13, top); line(g, [[6, -52], [26, -58], [38, -74]], top, 9); const sw = Math.sin(w) * 0.3; g.save(); g.translate(40, -76); if (i % 2) { g.rotate(sw); g.beginPath(); g.arc(0, 6, 7, Math.PI, 0); ink(g, 4); box(g, -14, 6, 28, 29, 4, i > 2 ? '#fff' : '#ffe15a', 6); g.beginPath(); g.arc(0, 20, 7, 0, 7); g.fillStyle = '#ff8f3c'; g.fill(); } else { const c = ['#ff6a7a', '', '#5ac8f0', '', '#ffd23e'][i]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -22, -12 + sw * 14, -42); ink(g, 3); g.beginPath(); g.ellipse(-12 + sw * 14, -62, 18, 21, 0, 0, 7); ink(g, 6); g.fillStyle = c; g.fill(); g.beginPath(); g.ellipse(-18 + sw * 14, -70, 4, 6, 0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); } g.restore();
      g.translate(3, -84); if (kind === 1) { g.beginPath(); g.ellipse(-8, 12, 27, 30, 0.1, 0, 7); ink(g); g.fillStyle = hair; g.fill(); } g.beginPath(); g.ellipse(0, 0, 29, 27, 0, 0, 7); ink(g); g.fillStyle = '#ffdcc2'; g.fill(); g.beginPath(); g.moveTo(-29, 2); g.bezierCurveTo(-32, -38, 30, -38, 28, -4); g.bezierCurveTo(18, -8, 12, -13, 9, -18); g.bezierCurveTo(-2, -10, -16, -10, -19, 5); g.closePath(); g.fillStyle = hair; g.fill(); if (kind === 2) { g.beginPath(); g.arc(-12, -29, 11, 0, 7); ink(g, 6); g.fillStyle = hair; g.fill(); }
      g.fillStyle = INK; for (const e of [3, 19]) { g.beginPath(); g.ellipse(e, 0, 3.4, 5, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(3, 9); g.quadraticCurveTo(12, 12, 20, 8); g.quadraticCurveTo(19, 20, 11, 20); g.quadraticCurveTo(3, 19, 3, 9); g.closePath(); g.fillStyle = '#a8404a'; g.fill(); ink(g, 2.5); g.restore();
    });
  };
  // 追劇淚崩：眼淚噴出來，地上的水往兩邊沖。畫的範圍跟打到的範圍一樣
  const spread = (t, mv) => lerp(60, 250, clamp((t - mv.s) / (mv.a - 6), 0, 1));
  const tears = (g, { m, k, t, mv }) => {
    const on = clamp((t - 4) / 8, 0, 1) * clamp((mv.s + mv.a + 10 - t) / 12, 0, 1); if (on <= 0) return; const r = m.headR, hx = k.head.x, hy = k.head.y, d = k.dir; g.lineCap = g.lineJoin = 'round';
    for (const [ex, side] of [[-0.3, -1], [0.34, 1]]) for (const [lw, c] of [[17, INK], [12, '#6fc4ff'], [5, '#e2f6ff']]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const q = i / 12 * on, x = hx + d * (ex * r + side * q * 82), y = hy + 0.16 * r - q * 74 + q * q * (k.y - hy + 50); if (y < k.y - 4) g.lineTo(x, y + Math.sin(t * 0.9 - i) * 1.5); } g.lineWidth = lw * (0.6 + 0.4 * on); g.strokeStyle = c; g.stroke(); }
    if (t < mv.s) return; const R = spread(t, mv), h = 56 * on, N = 44, top = x => { const u = Math.abs(x) / R; return -h * (0.34 + 0.16 * Math.sin(x * 0.06 - t * 0.5) + 0.66 * Math.max(0, 1 - Math.abs(u - 0.86) * 5)) * Math.min(1, (1 - u) * 9 + 0.12); };
    g.translate(k.x, k.y + 6); const shape = f => { g.beginPath(); g.moveTo(-R, 0); for (let i = 0; i <= N; i++) { const x = -R + 2 * R * i / N; g.lineTo(x, top(x) * f); } g.lineTo(R, 0); g.closePath(); }; shape(1); ink(g, 8); g.fillStyle = '#6fc4ff'; g.fill(); shape(0.62); g.fillStyle = '#4aa6f0'; g.fill();
    g.beginPath(); for (let i = 0; i <= N; i++) { const x = -R + 2 * R * i / N; g.lineTo(x, top(x) + 5); } g.strokeStyle = '#f2fbff'; g.lineWidth = 6; g.stroke(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = (t * 0.07 + i * 0.25) % 1; g.beginPath(); g.arc(s * (R * 0.9 + q * 26), -h - Math.sin(q * 3.1) * 26 + i * 4, 6 - i, 0, 7); ink(g, 5); g.fillStyle = '#c8ecff'; g.fill(); }
  };
  // 勝利：抱著爆米花看好戲，爆米花一直跳進嘴裡
  const popcorn = (g, { m, k, t }) => {
    const h = k.af[2], puff = (x, y, r) => { g.beginPath(); for (const [a, b] of [[-0.5, 0], [0.45, -0.25], [0.1, 0.45]]) { g.moveTo(x + (a + 0.6) * r, y + b * r); g.arc(x + a * r, y + b * r, r * 0.6, 0, 7); } ink(g, 4); g.fillStyle = '#fff3c8'; g.fill(); };
    const bx = h.x + k.dir * 6, by = h.y - 6, mx = k.head.x + k.dir * m.headR * 0.3, my = k.head.y + m.headR * 0.5; for (const [x, y] of [[-15, -18], [-3, -23], [10, -20], [18, -15]]) puff(bx + x, by + y, 9);
    g.save(); g.translate(bx, by); g.beginPath(); g.moveTo(-25, -16); g.lineTo(25, -16); g.lineTo(18, 30); g.lineTo(-18, 30); g.closePath(); ink(g); g.fillStyle = '#fdfaf2'; g.fill(); g.clip(); g.fillStyle = '#e8483c'; for (let i = -2; i < 3; i += 2) { g.beginPath(); g.moveTo(i * 10 - 5, -16); g.lineTo(i * 10 + 5, -16); g.lineTo(i * 7.4 + 4, 30); g.lineTo(i * 7.4 - 4, 30); g.fill(); } g.restore();
    if (t > 14) for (let i = 0; i < 2; i++) { const q = ((t - 14) / 34 + i * 0.5) % 1, x = lerp(bx, mx, q), y = lerp(by - 20, my, q) - Math.sin(q * Math.PI) * 30; puff(x + k.dir * Math.sin(q * Math.PI) * 26, y, 7); }
  };

  KAO.addFighter({
    id: 'annie', name: '安妮', title: '行程排滿滿的企劃媽媽',
    about: {
      dl: [['職業', '行銷企劃'], ['家庭', '孩子的媽媽'], ['興趣', '看劇、旅遊'], ['身材', '165 公分、50 公斤，標準身材'], ['類型', '速度型：走得快、跳得高，力氣和血少一點']],
      list: [
        '外觀：深棕黑色的及肩直髮，中分、髮尾往內彎；圓圓的眼睛、細細的眉毛、甜甜的笑容；粉色針織外套、袖子推到手肘下面，裡面黑色上衣，深藍牛仔褲、白鞋。',
        '個性：平常笑咪咪，點子很多，拿起藍白拖就換了一個人。',
        '動作：開場兩手叉腰；贏了抱著爆米花看好戲。',
        '招式分四種：企劃（企劃書、活動開跑）、媽媽（迴力拖鞋、媽媽包）、旅遊（趕飛機、自拍棒）、看劇（暫停、追劇淚崩）。',
        '打法：先丟企劃書，再丟拖鞋，對手以為躲過了，拖鞋還會從背後飛回來；跳過來就用自拍棒；有 40 氣先按暫停，再走過去打；大絕招對手在前面用活動開跑，被貼住、被跳到背後用追劇淚崩，兩邊都沖得到。',
      ],
    },
    body: { cm: 165, head: 1, build: 0.88, belly: 0, arms: 0.98, legs: 1.04 },
    head: { img: { normal: 'annie.png', attack: 'annie_attack.png', hurt: 'annie_hurt.png', win: 'annie_win.png', focus: 'annie_focus.png', cry: 'annie_cry.png' }, skin: '#ffe0cc', hair: '#35242a', style: 'long' },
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
      win: P(-5, -3, [14, 96], [-34, 30], 0.95, -0.02, [-0.28], [0.32]),
      pitch0: P(-9, 6, [-10, 112], [-20, 70], 0.84, -0.16, [-0.42], [0.36]),
      pitch1: P(13, -8, [50, 104], [-46, 20], 0.82, 0.22, [-0.52], [0.5], { go: 4, sa: 1.08, tf: -14 }),
      throw0: P(-14, 8, [-96, -20], [50, 100], 0.84, -0.22, [-0.44], [0.4]),
      throw1: P(18, -10, [78, 88], [-50, 20], 0.8, 0.24, [-0.56, 0.06], [0.5], { go: 6, tw: -1.2, sa: 1.14, tf: -26 }),
      ride0: P(10, -6, [-50, 30], [-30, 30], 0.66, -0.06, [-0.2], [0.44]),
      ride1: P(-12, 6, [58, 96], [-62, -20], 0.52, 0, [0.9, 0.44], [0.78, 0.24], { go: 30, sl: 1.12, tf: 24, tb: 14 }),
      self0: P(12, -8, [20, 92], [20, 84], 0.58, 0, [-0.16], [0.46]),
      self1: P(-8, -4, [116, 146], [-36, 34], 0.97, 0, [0.28, 0.56], [-0.06], { go: 24, tf: -18, tb: -36, sa: 1.26 }),
      click0: P(-6, 4, [-20, 96], [-26, 40], 0.9, -0.1, [-0.36], [0.36]),
      click1: P(8, -4, [72, 88], [-44, 20], 0.85, 0.16, [-0.44], [0.46], { go: 4, sa: 1.1, tf: -10 }),
      rally0: P(-6, 4, [60, 130], [-30, 40], 0.78, -0.1, [-0.38], [0.4]),
      rally1: P(-9, -2, [112, 152], [-40, 30], 0.93, 0.04, [-0.4], [0.42], { sa: 1.34 }),
      cry0: P(14, 14, [60, 168], [66, 170], 0.76, 0, [-0.3], [0.36], { front: 1 }),
      cry1: P(-12, -16, [-52, -14], [46, 74], 0.84, 0, [-0.44], [0.44]),
      bag0: P(-12, 8, [140, 186], [30, 100], 0.95, 0, [-0.3, 0.34], [0.3, 0.56], { tf: -22 }),
      bag1: P(24, -12, [58, 66], [-44, 20], 0.95, 0, [-0.5, 0.34], [0.22, 0.5], { sa: 1.16, tf: -36, tb: -16 }),
    },
    stats: { hp: 96, power: 0.94, speed: 1.08, jump: 1.05 },
    moves: { apunch: { name: '媽媽包', desc: '跳起來把包包往下甩，什麼都裝的媽媽包很重；對手要站著擋', s: 7, a: 9, dmg: 8, pose: ['bag0', 'bag1'], prop: bag, reach: BAG } },
    skills: {
      '236P': KAO.special('shot', { name: '企劃書', desc: '頭上燈泡一亮，有靈感了，把整本企劃書提出去，直直飛', say: '我有一個企劃！', sfx: 'idea', pose: ['pitch0', 'pitch1'], prop: idea, shot: { r: 23, speed: 8.6, draw: flyPlan } }),
      '214P': KAO.special('shot', { name: '迴力拖鞋', desc: '丟出藍白拖，飛到一半會轉回來，去和回來都打得到人', say: '還不去洗澡！', s: 15, r: 20, dmg: 5, push: 6, pose: ['throw0', 'throw1'], prop: holdSlipper, shot: { r: 21, speed: 11.5, turn: 0.24, hits: 2, draw: flySlipper } }),
      '236K': KAO.special('dash', {
        name: '趕飛機', desc: '騎上行李箱一路滑過去，用腳把人撞開；打中會倒地', say: '要遲到了！', pose: ['ride0', 'ride1'], prop: suitcase, under: true, lift: 44, s: 13, a: 18, r: 18, dmg: 12, vx: 12,
        shape: f => ({ a: { x: f.k.hip.x, y: f.y - 46 }, b: { x: f.k.lf[2].x + f.dir * 14, y: f.y - 58 }, r: 27 }),
      }),
      '623P': KAO.special('rise', { name: '自拍棒', desc: '跳起來把自拍棒往上伸，閃光燈一閃，對付跳過來的人；剛出招時打不到', say: '看鏡頭！', sfx: 'shutter', face: 'win', pose: ['self0', 'self1'], prop: selfie, limb: 'af', body: false, s: 7, dmg: 12, vx: 7, vy: 10, lag: 20,
        shape: f => { const [, e, h] = f.k.af, q = STICK * f.m.H / Math.hypot(h.x - e.x, h.y - e.y); return { a: { x: f.k.hip.x + f.dir * 26, y: f.k.hip.y }, b: { x: h.x + (h.x - e.x) * q, y: h.y + (h.y - e.y) * q }, r: 24 }; } }),
      // 定住對手，走過去就能打；被定住的人一被打到就會解開
      '214K': { rank: 3, name: '暫停', desc: '拿遙控器對著對手按暫停，被照到會定住，跳到一半也停在空中；這一招不扣血，要自己走過去打。擋得住', say: '先暫停一下！', cost: 40, use: 'freeze', freeze: 58, range: 330, limb: 'af', s: 15, a: 4, r: 15, dmg: 0, stun: 16, push: 2, level: 'mid', pose: ['click0', 'click1'], prop: remote, shape: f => { const h = f.k.af[2]; return { a: h, b: { x: h.x + f.dir * BEAM, y: h.y }, r: 13 }; } },
      '236236P': KAO.special('superShot', { name: '活動開跑', desc: '舉牌宣布自己企劃的活動開跑，參加的人潮從背後衝進來，把對手撞過去；連撞五下，最後一下倒地', say: '活動開跑！', sfx: 'crowd', pose: ['rally0', 'rally1'], prop: sign, face: 'focus', s: 20, dmg: 8, push: 11, shot: { back: 240, speed: 9.5, r: 46, h: 30, y: -72, hits: 5, draw: crowd } }),
      '236236K': KAO.special('superRise', { name: '追劇淚崩', desc: '看到大結局哭出來，眼淚變成大水往兩邊沖，前面後面都打得到；擋住，或跳起來躲', say: '怎麼可以這樣演！', sfx: 'flood', pose: ['cry0', 'cry1'], prop: tears, face: 'cry', body: false, limb: 'af', around: true, range: 300, s: 18, a: 32, r: 18, dmg: 32, push: 16, vx: 0, vy: 0, inv: 34, shape: f => { const R = spread(f.t, f.move); return { a: { x: f.x - R + 24, y: f.y - 24 }, b: { x: f.x + R - 24, y: f.y - 24 }, r: 24 }; } }),
    },
    winProp: { prop: popcorn },
    lines: { win: '大結局，我贏了！' },
  });
}
