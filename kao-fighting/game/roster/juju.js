// juju：軟體工程師＋奶爸，喜歡打籃球。180 公分、75 公斤的標準身材，各方面平均的全能型；招式分三種：寫程式、帶小孩、籃球。
{
  const INK = '#2a1d24', MONO = 'Consolas,"Courier New",monospace', P = KAO.P;
  const box = (g, x, y, w, h, r, c, lw = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } g.fillStyle = c; g.fill(); };
  const mono = (g, s, x, y, size, c, align = 'center') => { g.font = `700 ${size}px ${MONO}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

  // 筆電：螢幕朝前，發射的瞬間亮起來
  const laptop = (g, { k, t, mv }) => {
    const h = k.af[2], on = t >= mv.s - 4 && t < mv.s + 10; g.translate(h.x, h.y); g.scale(k.dir, 1); g.rotate(-0.06);
    box(g, -6, -3, 46, 8, 3, '#b9c2cc'); g.beginPath(); g.moveTo(-4, -2); g.lineTo(6, -46); g.lineTo(28, -40); g.lineTo(20, -2); g.closePath(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = on ? '#c8fff0' : '#20303c'; g.fill();
    g.strokeStyle = on ? '#2fae8c' : '#5fe0b8'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(8 - i, -36 + i * 8); g.lineTo(19 - i * 2 + (i % 2) * 3, -34 + i * 8); g.stroke(); }
  };
  // 坐在嬰兒車裡的 Q 版小孩：圓臉、頭頂的頭髮翹起來，一手往前揮。原點是頭的中心
  const kid = (g, t) => {
    const up = Math.sin(t * 0.55) * 3, fill = (c, lw = 4) => { if (lw) { g.lineWidth = lw * 2; g.strokeStyle = INK; g.stroke(); } g.fillStyle = c; g.fill(); }, oval = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); };
    // 前面那隻手往外揮；另一隻扶著車，不要畫在頭旁邊，會像動物的耳朵
    g.lineCap = 'round'; for (const [w, c] of [[17, INK], [10, '#f2c84a']]) { g.beginPath(); g.moveTo(16, 27); g.quadraticCurveTo(36, 22, 40 + up, -2); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } oval(41 + up * 1.3, -9, 7.5, 7.5); fill('#fbd6b4', 3.5);
    g.beginPath(); g.roundRect(-16, 14, 36, 30, 12); fill('#f2c84a'); oval(-22, 4, 5, 6); fill('#fbd6b4');
    g.beginPath(); g.moveTo(-14, -18); g.quadraticCurveTo(-14, -34, -3, -31); g.quadraticCurveTo(2, -41 + up * 0.4, 9, -32); g.quadraticCurveTo(20, -36, 20, -18); g.closePath(); g.lineJoin = 'round'; fill('#3a2a2c', 3.5);   // 頭頂翹起來的頭髮
    g.beginPath(); g.moveTo(-23, -2); g.bezierCurveTo(-24, -32, 27, -32, 27, -2); g.bezierCurveTo(28, 14, 17, 23, 3, 23); g.bezierCurveTo(-12, 23, -23, 14, -23, -2); g.closePath(); fill('#fbd6b4');
    g.beginPath(); g.moveTo(-23, 0); g.bezierCurveTo(-27, -36, 30, -36, 27, -5); g.bezierCurveTo(22, -9, 19, -13, 17, -18); g.bezierCurveTo(8, -12, -4, -11, -12, -15); g.bezierCurveTo(-15, -10, -19, -6, -23, 0); g.closePath(); fill('#3a2a2c', 0);
    for (const x of [-3, 16]) { oval(x, 1, 4.3, 6); fill('#33201c', 0); oval(x + 1.5, -1.5, 1.7, 1.9); fill('#fff', 0); }
    g.globalAlpha *= 0.55; for (const x of [-12, 23]) { oval(x, 10, 4.5, 2.8); fill('#f08c78', 0); } g.globalAlpha /= 0.55;
    g.beginPath(); g.moveTo(0, 9); g.quadraticCurveTo(7, 11, 14, 9); g.quadraticCurveTo(13, 19, 7, 19); g.quadraticCurveTo(1, 19, 0, 9); g.closePath(); fill('#a8404a', 1);
  };
  // 嬰兒車：篷子在後面、小孩坐中間、車身蓋住下半身
  const stroller = (g, { m, k, t }) => {
    const h = k.af[2], dir = k.dir; g.translate(h.x, 0); g.scale(dir, 1); const y = h.y, base = (k.lf[2].y > k.lb[2].y ? k.lf[2].y : k.lb[2].y) + m.foot, j = Math.sin(t * 1.3) * 1.5;
    g.lineCap = 'round'; const line = (a, w, c) => { g.beginPath(); a.forEach(([p, q]) => g.lineTo(p, q)); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    for (const [w, c] of [[11, INK], [6, '#aab4be']]) { line([[-4, y], [22, base - 40], [62, base - 12]], w, c); line([[56, base - 44], [14, base - 12]], w, c); }
    g.translate(0, j); g.strokeStyle = INK;
    g.beginPath(); g.moveTo(4, base - 76); g.bezierCurveTo(-14, base - 128, 14, base - 152, 46, base - 148); g.bezierCurveTo(30, base - 126, 26, base - 100, 30, base - 76); g.closePath(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#d9b48c'; g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(90,50,40,.5)'; g.beginPath(); g.moveTo(16, base - 78); g.bezierCurveTo(6, base - 112, 20, base - 136, 42, base - 146); g.stroke();
    g.save(); g.translate(47, base - 100 - Math.abs(Math.sin(t * 0.3)) * 3); kid(g, t); g.restore();
    g.beginPath(); g.moveTo(0, base - 78); g.quadraticCurveTo(42, base - 70, 88, base - 78); g.quadraticCurveTo(88, base - 38, 56, base - 36); g.lineTo(30, base - 36); g.quadraticCurveTo(0, base - 38, 0, base - 78); g.closePath(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#2f4a72'; g.fill();
    g.strokeStyle = '#f6efe2'; g.lineWidth = 7; g.beginPath(); g.moveTo(5, base - 72); g.quadraticCurveTo(42, base - 65, 83, base - 72); g.stroke();
    g.translate(0, -j); for (const x of [14, 66]) { g.beginPath(); g.arc(x, base - 11, 11, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, base - 11, 5.5, 0, 7); g.fillStyle = '#dfe4e8'; g.fill(); g.save(); g.translate(x, base - 11); g.rotate(t * 0.6); line([[-4, 0], [4, 0]], 2, INK); g.restore(); }
  };
  // 籃球。a 轉幾度（弧度）、sq 壓扁多少
  const ball = (g, r, a, sq = 1) => {
    g.save(); g.scale(2 - sq, sq); g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8772e'; g.fill(); g.save(); g.clip();
    g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 1.02, 0, 7); g.fillStyle = '#f79a4b'; g.fill();
    g.rotate(a); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.moveTo(-r * 0.72, -r); g.quadraticCurveTo(-r * 0.12, 0, -r * 0.72, r); g.moveTo(r * 0.72, -r); g.quadraticCurveTo(r * 0.12, 0, r * 0.72, r); g.stroke(); g.restore(); g.restore();
  };
  // 地板傳球：先運一下球，再往地上傳出去，一路彈
  const BALL = 21, dribble = (g, { k, t, mv }) => { if (t >= mv.s) return; const h = k.af[2], top = h.y + 20, low = k.y - BALL, q = KAO.clamp((t - 1) / 11, 0, 1), d = Math.abs(Math.sin(q * Math.PI)); g.translate(h.x + k.dir * 12, KAO.lerp(top, low, d)); ball(g, BALL, t * 0.12 * k.dir, 1 - Math.max(0, d - 0.9) * 2); };
  const bounce = (g, s) => { const near = Math.max(0, 1 - (-s.y - s.r) / 14); ball(g, s.r, s.t * 0.16 * Math.sign(s.vx), 1 - near * 0.2 + Math.min(0.08, Math.abs(s.vy) * 0.008)); };
  // 勝利：籃球從上面掉到食指上，一直轉。轉軸是直的，所以直的線會從一邊跑到另一邊
  const spin = (g, { m, k, t }) => {
    const e = k.af[1], h = k.af[2], a = Math.atan2(h.y - e.y, h.x - e.x), r = 24, drop = Math.max(0, 1 - t / 16) ** 2 * 150, R = m.hand, u = 2.55 * R, v = -0.5 * R * k.dir; g.translate(h.x + Math.cos(a) * u - Math.sin(a) * v + Math.sin(t * 0.11), h.y + Math.sin(a) * u + Math.cos(a) * v - r - drop);   // 指尖的位置
    g.rotate(Math.sin(t * 0.09) * 0.07);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8772e'; g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 1.02, 0, 7); g.fillStyle = '#f79a4b'; g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, 5, r, 0); for (let i = 0; i < 4; i++) { const q = (t * 0.16 + i * Math.PI / 4) % Math.PI, x = -Math.cos(q) * r * 1.28; g.moveTo(0, -r); g.quadraticCurveTo(x * 1.5, 0, 0, r); } g.stroke(); g.restore();
    g.lineCap = 'round'; g.strokeStyle = 'rgba(232,119,46,.75)'; g.lineWidth = 3; for (const s of [1, -1]) { const q = t * 0.25 + (s > 0 ? 0 : 1.6); g.beginPath(); g.ellipse(0, 2, r + 11, 9, 0, q % 6.28, q % 6.28 + 1.5); g.stroke(); }
  };
  // 灌籃：球扣在手掌前面
  const DUNK = 0.17, dunk = (g, { m, k, t }) => { const e = k.af[1], h = k.af[2], a = Math.atan2(h.y - e.y, h.x - e.x), d = DUNK * m.H * 0.72; g.translate(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d); ball(g, 24, a); };
  // 壓哨三分：出手前球在手上
  const jumper = (g, { k, t, mv }) => { if (t >= mv.s + mv.shot.at) return; const h = k.af[2]; g.translate(h.x + k.dir * 4, h.y - BALL); ball(g, BALL, 0); };
  // 籃框從上面降下來，球飛過去、穿過去。原點是球的中心；先畫籃板，再畫球，最後畫框的前半圈和網子，球才像從中間穿過去
  const hoop = (g, s) => {
    const w = s.mv.shot, n = s.t - w.lob, X = s.aim - s.x, Y = s.rim - s.y - 460 * (1 - Math.min(1, s.t / 14)) ** 2 - (s.out ? Math.max(0, 26 - s.out) ** 2 * 0.9 : 0), A = 54, B = 13;
    const line = (pts, lw, c) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }, ring = (a0, a1) => { for (const [lw, c] of [[14, INK], [7, '#ff5a36']]) { g.beginPath(); g.ellipse(X, Y, A, B, 0, a0, a1); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } };
    g.lineCap = g.lineJoin = 'round'; for (const x of [-40, 40]) for (const [lw, c] of [[15, INK], [8, '#8f9aa6']]) line([[X + x, Y - 600], [X + x, Y - 100]], lw, c);
    box(g, X - 88, Y - 122, 176, 112, 8, '#fbfaf5', 6); g.lineWidth = 6; g.strokeStyle = '#e0442e'; g.strokeRect(X - 34, Y - 76, 68, 50); ring(Math.PI, Math.PI * 2);
    if (!s.out && n <= 0) { g.globalAlpha = 0.16; for (let i = 1; i < 4; i++) { g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(-(s.x - s.px) * i * 1.5, -(s.y - s.py) * i * 1.5, s.r * (1 - i * 0.16), 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (!s.out) ball(g, s.r, s.t * 0.15 * s.vx);
    const wide = n > 0 && n < 9 ? 9 : 0, sway = n > 0 ? Math.sin(n * 0.7) * 7 * Math.exp(-n * 0.07) : 0, N = 5;
    for (const [lw, c] of [[6.5, INK], [3, '#fff']]) for (let i = 0; i < N; i++) for (const d of [1, -1]) { const at = (u, v) => [X + (u / N * 2 - 1) * (A - 2 - v * 9 + (v === 1 ? wide : 0)) + sway * v * 0.5, Y + B * Math.sqrt(Math.max(0, 1 - (u / N * 2 - 1) ** 2)) * (1 - v * 0.2) + v * 23], a = d > 0 ? i : i + 1; line([at(a, 0), at(a + d, 1), at(a, 2)], lw, c); }
    ring(0, Math.PI); if (s.out) { g.globalAlpha = Math.min(1, s.out / 12); ball(g, s.r, -s.t * 0.15 * s.vx); g.globalAlpha = 1; }   // 砸完彈開的球在籃框前面
    if (n > 0) KAO.text(g, '+3', X + 118, Y - 20 - Math.min(n, 16) * 2.4, 58 * Math.min(1, n / 5), { col: '#ffe15a' });
  };
  // 蓋火鍋：手掌從上面搧下來的弧線
  const swat = (g, { m, k, t, mv }) => {
    const q = KAO.clamp((t - mv.s + 1) / 6, 0, 1), fade = q * KAO.clamp((mv.s + mv.a + 2 - t) / 8, 0, 1); if (fade <= 0) return; const o = k.af[0], R = Math.hypot(k.af[2].x - o.x, k.af[2].y - o.y) + 8, to = Math.atan2(k.af[2].y - o.y, (k.af[2].x - o.x) * k.dir);
    g.globalAlpha = fade; g.translate(o.x, o.y); g.scale(k.dir, 1); for (const [w, c, e] of [[30, INK, 0], [22, '#ff9a3c', 0], [9, '#fff0cf', 0.1]]) { const a0 = -1.75 + e, a1 = KAO.lerp(-1.75, to, q) - e; if (a1 <= a0) continue; g.beginPath(); for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12, d = R + w / 2 * (i / 12); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } for (let i = 12; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 12, d = R - w / 2 * (i / 12); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fillStyle = c; g.fill(); }
  };
  // 飛出去的程式碼
  const code = (g, s, t) => { const d = Math.sign(s.vx), c = ['</>', '{ }', ';;;'][(s.t / 12 | 0) % 3]; g.globalAlpha = 0.5; for (let i = 1; i < 5; i++) mono(g, (s.t + i) % 3 ? '1' : '0', -d * (14 + i * 15), Math.sin(s.t * 0.4 + i) * 7, 17 - i * 2, '#3fd0a4'); g.globalAlpha = 1; box(g, -25, -17, 50, 34, 12, '#123c38', 5); g.strokeStyle = '#5ff0c4'; g.lineWidth = 2.5; g.stroke(); mono(g, c, 0, 1, 21, '#c8fff0'); };
  // 大絕招：一整個終端機視窗推過去
  const terminal = (g, s, t) => {
    const n = Math.min(1, s.t / 50), W = 148, H = 156; g.globalAlpha = 0.18; for (let i = 1; i < 4; i++) { g.fillStyle = '#3fd0a4'; g.fillRect(-W / 2 - Math.sign(s.vx) * i * 22, -H / 2 + i * 8, W, H - i * 16); } g.globalAlpha = 1;
    box(g, -W / 2, -H / 2, W, H, 10, '#10202a', 6); g.fillStyle = '#39505c'; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, 22, [10, 10, 0, 0]); g.fill(); ['#ff6a5a', '#ffc84a', '#5ad07a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-W / 2 + 14 + i * 15, -H / 2 + 11, 4.5, 0, 7); g.fill(); });
    const L = ['$ git push', '  --force', 'Writing objects', `${Math.round(n * 100)}%`.padStart(4) + ' done']; L.forEach((l, i) => s.t > i * 5 && mono(g, l, -W / 2 + 10, -H / 2 + 42 + i * 21, 15, i < 2 ? '#ffffff' : '#7fe8c4', 'left'));
    g.fillStyle = '#244049'; g.fillRect(-W / 2 + 10, H / 2 - 24, W - 20, 11); g.fillStyle = '#5ff0c4'; g.fillRect(-W / 2 + 10, H / 2 - 24, (W - 20) * n, 11);
  };

  KAO.addFighter({
    id: 'juju', name: 'juju', title: '寫程式、帶小孩、打籃球，樣樣都不能當機',
    // 設定集的介紹
    about: {
      dl: [['職業', '軟體工程師'], ['家庭', '有一個小孩'], ['興趣', '打籃球'], ['身材', '180 公分、75 公斤，標準好身材'], ['類型', '全能型：血、力氣、速度、跳躍都是平均值']],
      list: [
        '外觀：往上梳的黑色短髮、兩側推高，藍灰色細框眼鏡，招牌大笑容；卡其／白／深藍三色 POLO 衫、淺藍牛仔褲、白鞋，手上戴錶。',
        '個性：溫和、冷靜，真的要放大絕招才會鏡片反光。',
        '動作：開場推眼鏡；贏了用食指轉籃球；被打到時眼鏡會歪掉。',
        '招式分三種：工作（程式碼光波、Ctrl＋Z、git push --force）、帶小孩（奶爸衝刺，車上坐著他的小孩）、籃球（地板傳球、蓋火鍋、灌籃、壓哨三分）。',
        '打法：遠的時候用程式碼光波和地板傳球輪流逼對手跳，跳過來就蓋火鍋；中距離推車撞進去，從空中就灌籃；大絕招對手站在前面用 git push --force，想躲在遠處或愛往後退的用壓哨三分；被打掉一大段血就用 Ctrl＋Z 拉開距離、補回來。',
      ],
    },
    body: { cm: 180, head: 1, build: 1.04, belly: 0, arms: 1.02, legs: 1.04 },
    head: { img: { normal: 'juju.png', attack: 'juju_attack.png', hurt: 'juju_hurt.png', win: 'juju_win.png', focus: 'juju_focus.png' }, skin: '#fbd3ac', hair: '#25222c', glasses: true },
    // 卡其／白／深藍三色 POLO 衫、淺藍牛仔褲、黑色手錶
    outfit: { top: '#cdae8a', bottom: '#a9cbdc', shoes: '#f6f3ec', sleeve: 'short', pants: 'long', collar: 'polo', band: '#f4f4f2', low: '#2b3d5e', watch: true },
    alt: { top: '#7fa08c', bottom: '#4a5468', shoes: '#33302e', band: '#f0e6c8', low: '#8a4438' },
    poses: {
      // 推眼鏡
      intro: P(-1, 5, [-24, 16], [134, 192], 0.96, 0, [-0.26], [0.26], { front: 1 }),
      // 用食指轉籃球，另一手握拳
      win: P(-7, -8, [98, 158], [26, 84], 0.96, -0.02, [-0.28], [0.34], { sa: 1.5 }),
      type0: P(-5, 6, [-14, 74], [8, 88], 0.84, -0.14, [-0.42], [0.36]),
      type1: P(11, -4, [60, 92], [58, 96], 0.83, 0.24, [-0.5], [0.5], { go: 4, sa: 1.06, tf: -14 }),
      push0: P(10, -4, [0, 78], [20, 92], 0.72, -0.12, [-0.46], [0.4]),
      push1: P(25, -16, [56, 82], [58, 88], 0.84, 0.2, [-0.74, 0.2], [0.46], { go: 6, tf: -48 }),
      // 籃球：運球、地板傳球、起跳和搧下來、灌籃
      dribble: P(14, -8, [18, 62], [-34, 40], 0.74, 0.04, [-0.42], [0.44]),
      pass: P(20, -12, [52, 70], [58, 76], 0.76, 0.22, [-0.56, 0.06], [0.5], { go: 6, sa: 1.06, tf: -26 }),
      load: P(-4, 2, [176, 196], [20, 90], 0.6, -0.04, [-0.2], [0.44], { sa: 1.2 }),
      block: P(16, -6, [116, 122], [-40, 30], 0.97, 0, [-0.34, 0.3], [0.26, 0.6], { go: 26, tw: -1, sa: 1.36, tf: -34, tb: -14 }),
      dunk0: P(-14, 10, [152, 190], [150, 186], 0.95, 0, [-0.34, 0.34], [0.34, 0.6], { tf: -24 }),
      dunk1: P(26, -14, [58, 64], [30, 66], 0.95, 0, [-0.54, 0.34], [0.2, 0.5], { sa: 1.1, tf: -36, tb: -16 }),
      // 壓哨三分：蹲低捧球、跳起來把球推出去
      three0: P(-4, 0, [34, 112], [44, 112], 0.72, -0.02, [-0.36], [0.4]),
      three1: P(-8, -10, [122, 150], [118, 150], 0.97, 0, [-0.2, 0.26], [0.18, 0.46], { sa: 1.5, tf: -30, tb: -18 }),
      undo0: P(3, 4, [-20, 24], [80, 150], 0.88, 0, [-0.34], [0.34], { front: 1 }),
      undo1: P(-3, 2, [-24, 16], [134, 192], 0.95, 0, [-0.3], [0.3], { front: 1 }),
    },
    stats: { hp: 100, power: 1, speed: 1, jump: 1 },
    moves: { apunch: { name: '灌籃', desc: '跳起來把籃球往對手頭上灌，對手要站著擋', s: 8, a: 9, dmg: 8.5, pose: ['dunk0', 'dunk1'], prop: dunk, reach: DUNK } },
    // 絕招：名字是指令（236＝下前、214＝下後、623＝前下前；P 拳 K 腳），見 src/input.js
    skills: {
      '236P': KAO.special('shot', { name: '程式碼光波', dmg: 8.7, desc: '打開筆電，射出一段程式碼，又快又直', say: '執行！', pose: ['type0', 'type1'], prop: laptop, shot: { r: 20, speed: 9.5, draw: code } }),
      '214P': KAO.special('shot', { name: '地板傳球', desc: '運一下球，往地上傳出去，籃球一路彈過去；慢慢的，會擋住對手的路，也打得到跳起來的人', say: '接好！', s: 16, r: 20, dmg: 6.7, push: 8, pose: ['dribble', 'pass'], prop: dribble, shot: { r: BALL, speed: 5.4, up: -3, g: 0.5, hop: 10, hops: 4, draw: bounce } }),
      '236K': KAO.special('dash', {
        name: '奶爸衝刺', desc: '推著嬰兒車往前衝，小孩在車上很開心；打中會倒地', say: '借過借過！', pose: ['push0', 'push1'], prop: stroller, s: 13, a: 16, r: 20, dmg: 11.5, vx: 12,
        shape: f => ({ a: { x: f.k.af[2].x + f.dir * 8, y: f.y - 62 }, b: { x: f.k.af[2].x + f.dir * 58, y: f.y - 62 }, r: 26 }),
      }),
      '623P': KAO.special('rise', {
        name: '蓋火鍋', desc: '跳起來一巴掌搧下來，對付跳過來的人；飛過來的東西也會被拍掉（大絕招除外）；剛出招時打不到', say: '不給你投！', pose: ['load', 'block'], prop: swat, palm: true, limb: 'af', dmg: 11.5,
        onFrame(f, o, M) { if (f.t < 4 || f.t > 22) return; for (const s of M.shots) if (s.side !== f.side && s.mv.rank < 4 && s.left > 0 && Math.abs(s.x - f.x) < f.m.push + 80 && s.y > f.y - f.m.H * 1.15) { s.left = 0; M.emit('guard', f, { x: s.x, y: s.y }); } },
      }),
      // 復原：回到 2.5 秒前站的地方，補回這段時間被打掉的血的六成（最多 14）
      '214K': {
        rank: 3, name: 'Ctrl＋Z', desc: '回到 2.5 秒前站的地方，補回這段時間掉的血的六成（最多 14）；剛出招時打不到', say: 'Ctrl＋Z！', cost: 40, use: 'undo', s: 12, a: 4, r: 12, dmg: 0, stun: 0, push: 0, inv: 18, level: 'mid', pose: ['undo0', 'undo1'], face: 'focus',
        onFrame(f, o, M) { if (f.t !== 12) return; const h = f.hist[0], from = f.x; f.hp += KAO.clamp((h.hp - f.hp) * 0.6, 0, 14); f.x = h.x; f.hist = []; f.dir = o.x > f.x ? 1 : -1; M.emit('undo', f, { from }); },
      },
      '236236P': KAO.special('superShot', { name: 'git push --force', desc: '一整個終端機視窗推過去，連打五下，最後一下倒地', say: '強制推送！', pose: ['type0', 'type1'], prop: laptop, face: 'focus', dmg: 7.7, push: 11, shot: { speed: 8, r: 46, h: 30, y: -90, hits: 5, draw: terminal } }),
      // 對手頭上降下一座籃框，跳投，球越飛越大，穿過籃框砸下來
      '236236K': KAO.special('superShot', {
        name: '壓哨三分', desc: '對手頭上降下一座籃框，跳投出手，球越飛越大，穿過籃框砸在對手頭上；籃框會跟著對手，要擋，或算準時間跳開', say: '三、二、一——', pose: ['three0', 'three1'], prop: jumper, palm: true, face: 'focus',
        s: 18, a: 16, r: 12, dmg: 29, push: 9, vy: 11, inv: 34, lag: 12, shot: { at: 8, lob: 46, over: 92, peak: 120, r0: 21, r: 40, hits: 1, draw: hoop },
      }),
    },
    winProp: { prop: spin, point: true },                        // 勝利時手上的東西
    lines: { win: '測試通過，準備上線！' },
  });
}
