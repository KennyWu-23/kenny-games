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
        else if (p.k === 'text') { g.globalAlpha = Math.min(1, (1 - q) * 3); T(g, p.s, 0, -q * 34, 30, { col: '#8fe6ff' }); }
        else if (p.k === 'guard') { g.strokeStyle = '#a8e4ff'; g.lineWidth = 7 * (1 - q); g.beginPath(); g.arc(0, 0, 14 + q * 40, 0, 7); g.stroke(); }
        else { g.rotate(p.a); const R = (p.big ? 74 : 46) * (0.5 + 0.7 * Math.sqrt(q)); for (const [r, c] of [[1, '#ff8a2a'], [0.62, '#fff3b0']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = R * r * (i % 2 ? 0.42 : 1); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); } }
        g.restore();
      }
    }
  };
  KAO.drawShot = (g, s, t) => { if (s.mv.shot.draw) { g.save(); g.translate(s.x, s.y); s.mv.shot.draw(g, s, t); g.restore(); return; } const c = s.mv.color; g.save(); g.translate(s.x, s.y); for (const [r, a, q] of [[1.7, 0.25, c], [1.1 + Math.sin(t * 0.5) * 0.1, 1, c], [0.6, 1, '#fff']]) { g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.ellipse(-Math.sign(s.vx) * s.r * 0.2, 0, s.r * r * 1.12, s.r * r, 0, 0, 7); g.fill(); } g.restore(); };
}
