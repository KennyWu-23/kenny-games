// 畫面上的資訊：血條、氣、時間、連段數、大字；還有打中的火花。這些都不影響規則。
{
  const FONT = '"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif';
  KAO.text = (g, s, x, y, size, { col = '#fff', align = 'center', edge = '#2a1d24', w = 0.2, weight = 900 } = {}) => {
    g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (w) { g.strokeStyle = edge; g.lineWidth = size * w; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
  };
  const T = KAO.text, X = KAO.TEXT;
  KAO.drawHud = (g, M, ui) => {
    M.f.forEach((f, i) => {
      const s = i ? -1 : 1, x0 = i ? KAO.W - 30 : 30, full = 500, rect = (w, y, h, c) => { g.fillStyle = c; g.fillRect(s > 0 ? x0 : x0 - w, y, w, h); }, max = f.c.stats.hp;
      g.fillStyle = '#2a1d24'; g.fillRect((s > 0 ? x0 : x0 - full) - 5, 27, full + 10, 38); rect(full, 32, 28, '#5a3038'); rect(full * f.show / max, 32, 28, '#f6ead0'); rect(full * f.hp / max, 32, 28, f.hp / max > 0.3 ? '#f2b632' : '#e5533d');
      T(g, f.c.name, x0, 86, 24, { align: i ? 'right' : 'left' }); if (f.home) T(g, `★ ${X.home}` + (M.phase === 'intro' ? `　${X.homeUp}` : ''), x0, 117, 19, { align: i ? 'right' : 'left', col: '#ffe15a' });
      if (f.c.radar) KAO.drawRadar(g, x0 + s * (g.measureText(f.c.name).width * 24 / (f.home ? 19 : 24) + 26), 86, f.radar / f.c.radar.cd, M.t);
      for (let n = 0; n < KAO.WINS; n++) { g.beginPath(); g.arc(x0 + s * (full - 14 - n * 30), 86, 10, 0, 7); g.fillStyle = n < f.wins ? '#f2b632' : 'rgba(42,29,36,.6)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2a1d24'; g.stroke(); }
      const e = 300, y = KAO.H - 34, ready = f.energy >= KAO.SUPER, ex = s > 0 ? x0 : x0 - e; g.fillStyle = '#2a1d24'; g.fillRect(ex - 4, y - 4, e + 8, 24);
      rect(e, y, 16, '#38324a'); rect(e * f.energy / 100, y, 16, ready ? (M.t % 20 < 10 ? '#fff2a8' : '#ffd23e') : '#5cc8f0');
      T(g, ready ? X.energyFull : X.energy, x0, y - 20, 18, { align: i ? 'right' : 'left' });
      if (ui.nope[i] > 0) T(g, X.noEnergy, x0 + s * (e + 16), y + 8, 20, { align: i ? 'right' : 'left', col: '#ffb0a0' });
      const c = ui.combo[i]; if (c.t > 0 && c.n > 1) { g.globalAlpha = Math.min(1, c.t / 15); T(g, X.combo(c.n), x0, 190, 44, { align: i ? 'right' : 'left', col: '#ffd23e' }); g.globalAlpha = 1; }
    });
    T(g, String(Math.ceil(M.time / KAO.FPS)), KAO.W / 2, 50, 54, { col: M.time < 600 ? '#ff8a70' : '#fff' });
    if (ui.big.t > 0) { const k = Math.min(1, (ui.big.n - ui.big.t) / 8); g.globalAlpha = Math.min(1, ui.big.t / 12); T(g, ui.big.s, KAO.W / 2, 290, 110 * (1.6 - 0.6 * k), { col: '#ffd23e' }); g.globalAlpha = 1; }
  };
  // 出招時喊的話，畫在頭上（場地座標）
  KAO.drawSay = (g, s, x, y, a) => { g.save(); g.globalAlpha = a; g.font = `900 20px ${FONT}`; const w = g.measureText(s).width + 28; g.fillStyle = '#fff'; g.strokeStyle = '#2a1d24'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x - w / 2, y - 40, w, 34, 12); g.stroke(); g.fill(); g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x, y + 5); g.lineTo(x + 8, y - 8); g.stroke(); g.fill(); T(g, s, x, y - 22, 20, { col: '#2a1d24', w: 0 }); g.restore(); };
  // 被「噓」的人：頭上一個嘴巴打叉的泡泡，外圈是剩下的時間
  KAO.drawHush = (g, f) => {
    const n = f.hush, a = Math.min(1, n / 10); g.save(); g.globalAlpha = a; g.translate(f.k.head.x + f.dir * f.m.headR * 0.2, f.k.head.y - f.m.headR - 30 + Math.sin(n * 0.12) * 2); g.lineCap = 'round';
    g.beginPath(); g.arc(0, 0, 21, 0, 7); g.lineWidth = 10; g.strokeStyle = '#2a1d24'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / (f.hushed || n)); g.lineWidth = 5; g.strokeStyle = '#5cc8f0'; g.stroke();
    g.fillStyle = '#2a1d24'; for (const x of [-7, 7]) { g.beginPath(); g.ellipse(x, -5, 2.6, 3.6, 0, 0, 7); g.fill(); } g.strokeStyle = '#e5533d'; g.lineWidth = 4; g.beginPath(); g.moveTo(-5, 3); g.lineTo(5, 12); g.moveTo(5, 3); g.lineTo(-5, 12); g.stroke(); g.restore();
  };
  // 媽媽雷達：小圓盤，綠色的邊是充了多少；充飽會一直轉
  KAO.drawRadar = (g, x, y, q, t) => {
    const on = q >= 1, R = 14; g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, R + 3, 0, 7); g.fillStyle = '#2a1d24'; g.fill(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = on ? '#1f7a52' : '#3a4450'; g.fill(); g.strokeStyle = on ? '#8ff0b8' : '#7f8a98'; g.lineWidth = 1.5; for (const r of [5, 10]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    if (on) { g.rotate(t * 0.08); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -0.9, 0); g.fillStyle = 'rgba(160,255,190,.75)'; g.fill(); } else { g.beginPath(); g.arc(0, 0, R + 0.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); g.lineWidth = 4; g.strokeStyle = '#6fe0a0'; g.stroke(); } g.restore();
  };
  // 攻擊力提升的人：背後往上冒的金色光條
  KAO.drawBoost = (g, f) => { const a = Math.min(1, f.boost / 30); g.save(); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (f.boost * 0.03 + i * 0.37) % 1, x = f.x + (i - 4) * f.m.H * 0.085, y = f.y - q * f.m.H * 0.95; g.globalAlpha = a * (1 - q) * 0.9; for (const [w, c] of [[8, '#e08a1a'], [4.5, '#ffe96a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26); g.stroke(); } } g.restore(); };
  // 時間停住的範圍：一個淡淡的大圓，上面是鐘面的刻度和指針
  KAO.drawDome = (g, d) => {
    const n = d.n - d.t, q = 1 - (1 - KAO.clamp(n / 7, 0, 1)) ** 3, a = Math.min(1, d.t / 8), R = d.r * q; g.save(); g.beginPath(); g.rect(d.x - 2000, -2000, 4000, 2012); g.clip(); g.translate(d.x, -96); g.globalAlpha = a * 0.34; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#5b6fae'; g.fill(); g.globalAlpha = a * 0.85; g.strokeStyle = '#eaf1ff'; g.lineCap = 'round'; g.lineWidth = 5; g.stroke();
    for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6, l = i % 3 ? 14 : 28; g.lineWidth = i % 3 ? 4 : 7; g.beginPath(); g.moveTo(Math.cos(b) * (R - 10), Math.sin(b) * (R - 10)); g.lineTo(Math.cos(b) * (R - 10 - l), Math.sin(b) * (R - 10 - l)); g.stroke(); } g.globalAlpha = a * 0.4; for (const [b, l, w] of [[-2.2, 0.48, 11], [-0.75, 0.72, 7]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * R * l, Math.sin(b) * R * l); g.stroke(); } g.restore();
  };
  // 變成石像：把人畫在另一張畫布上，再蓋一層石頭的灰色、斑點和裂痕；快解開時會抖
  let pad; const S = 2, PW = 560, PH = 560;
  KAO.drawStone = (g, c, m, k, o) => {
    pad ||= Object.assign(document.createElement('canvas'), { width: PW * S, height: PH * S }); const p = pad.getContext('2d'), x0 = k.x - PW / 2, y0 = k.y - PH + 90; p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, PW * S, PH * S); p.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); KAO.drawFighter(p, c, m, k, { ...o, flash: false });
    p.save(); p.globalCompositeOperation = 'source-atop'; p.globalAlpha = 0.72; p.fillStyle = '#8c8e86'; p.fillRect(x0, y0, PW, PH); p.globalAlpha = 0.5; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90) * m.H * 0.75; p.fillStyle = i % 3 ? '#7d8078' : '#d3d5cc'; p.beginPath(); p.arc(k.x + Math.cos(a) * r * 0.6, k.y - m.H * 0.55 + Math.sin(a) * r, 1.6 + i % 3, 0, 7); p.fill(); }
    p.globalAlpha = 1; p.strokeStyle = '#4b4d48'; p.lineWidth = 2.6; p.lineJoin = p.lineCap = 'round'; const H = k.head, r = m.headR, d = k.dir; for (const L of [[[-0.7, -0.9], [-0.42, -0.5], [-0.6, -0.2], [-0.35, 0.1]], [[-0.42, -0.5], [-0.15, -0.42]], [[0.62, 0.9], [0.42, 0.62], [0.58, 0.4]]]) { p.beginPath(); L.forEach(([x, y]) => p.lineTo(H.x + x * r * d, H.y + y * r)); p.stroke(); } p.beginPath(); p.moveTo(k.sh.x - 12 * d, k.sh.y); p.lineTo(k.sh.x - 2 * d, k.sh.y + 16); p.lineTo(k.sh.x - 10 * d, k.sh.y + 30); p.lineTo(k.hip.x + 4 * d, k.hip.y); p.stroke(); p.restore();
    g.drawImage(pad, x0 + (o.left < 14 ? Math.sin(o.left * 2.6) * 2.5 : 0), y0, PW, PH);
  };
  // 被暫停的人：像電視畫面停格，外面一個框、上面兩條直線
  KAO.drawPause = (g, f) => {
    const w = f.m.H * 0.72, h = f.m.H * 1.2, x = f.x - w / 2, y = f.y - h + 12, a = Math.min(1, f.pause / 6); g.save(); g.globalAlpha = a * 0.3; g.fillStyle = '#7fb4ff'; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill(); g.globalAlpha = a * 0.22; g.fillStyle = '#fff'; for (let i = 8; i < h - 6; i += 9) g.fillRect(x + 3, y + i, w - 6, 2);
    g.globalAlpha = a; for (const [lw, c] of [[9, '#2a1d24'], [4, '#fff']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 16); g.stroke(); }
    g.fillStyle = '#2a1d24'; g.beginPath(); g.arc(f.x, y, 27, 0, 7); g.fill(); g.fillStyle = '#ffe15a'; for (const s of [-1, 1]) g.fillRect(f.x + s * 7 - 4, y - 12, 8, 24); g.restore();
  };
  // 火花：規則丟出來的事件變成畫面效果
  KAO.Fx = class {
    constructor() { this.list = []; this.shake = 0; }
    add(k, x, y, more) { this.list.push({ k, x, y, t: 0, a: Math.random() * 6, ...more }); }
    step() { for (const p of this.list) p.t += p.k === 'text' ? 0.4 : 1; this.list = this.list.filter(p => p.t < 18); this.shake *= 0.85; }
    draw(g) {
      for (const p of this.list) {
        const q = p.t / 18; g.save(); g.translate(p.x, p.y); g.globalAlpha = 1 - q;
        if (p.k === 'dust') { g.fillStyle = '#fff6e0'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * (10 + q * 34), -6 - q * 8, 9 * (1 - q * 0.5), 0, 7); g.fill(); } }
        else if (p.k === 'undo') { g.strokeStyle = '#7fe0c0'; g.lineWidth = 8 * (1 - q); g.setLineDash([26, 14]); g.beginPath(); g.ellipse(0, 0, 30 + q * 60, 70 + q * 50, 0, -q * 5, 6.28 - q * 5); g.stroke(); g.setLineDash([]); }
        else if (p.k === 'radar') { g.strokeStyle = '#7ff0b0'; for (const r of [0, 0.35]) { const z = q - r; if (z < 0) continue; g.lineWidth = 7 * (1 - q); g.beginPath(); g.arc(0, 0, 26 + z * 120, 0, 7); g.stroke(); } }
        else if (p.k === 'text') { g.globalAlpha = Math.min(1, (1 - q) * 3); T(g, p.s, 0, -q * 34, 30, { col: '#8fe6ff' }); }
        else if (p.k === 'guard') { g.strokeStyle = '#a8e4ff'; g.lineWidth = 7 * (1 - q); g.beginPath(); g.arc(0, 0, 14 + q * 40, 0, 7); g.stroke(); }
        else { g.rotate(p.a); const R = (p.big ? 74 : 46) * (0.5 + 0.7 * Math.sqrt(q)); for (const [r, c] of [[1, '#ff8a2a'], [0.62, '#fff3b0']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = R * r * (i % 2 ? 0.42 : 1); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); } }
        g.restore();
      }
    }
  };
  KAO.drawShot = (g, s, t) => { if (s.mv.shot.draw) { g.save(); g.translate(s.x, s.y); s.mv.shot.draw(g, s, t); g.restore(); return; } const c = s.mv.color; g.save(); g.translate(s.x, s.y); for (const [r, a, q] of [[1.7, 0.25, c], [1.1 + Math.sin(t * 0.5) * 0.1, 1, c], [0.6, 1, '#fff']]) { g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.ellipse(-Math.sign(s.vx) * s.r * 0.2, 0, s.r * r * 1.12, s.r * r, 0, 0, 7); g.fill(); } g.restore(); };
}
