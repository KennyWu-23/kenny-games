// 畫面流程：標題 → 選角 → 對打 → 結果。每個畫面有 step(pads, app) 和 draw(g, t)，用 app.go(新畫面) 切換。
{
  const { W, H } = KAO, T = KAO.text, S = KAO.sound, X = KAO.TEXT;
  const yes = p => p.take('ok') || p.take('punch'), any = (ps, b) => ps.some(p => p.take(b));
  const bg = (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  const menu = (g, items, at, y, gap = 58, size = 34) => items.forEach((s, i) => T(g, (i === at ? '▶ ' : '') + s, W / 2, y + i * gap, size, { col: i === at ? '#ffd23e' : '#fff' }));
  const move = (ps, o, n) => { const d = (any(ps, 'down') ? 1 : 0) - (any(ps, 'up') ? 1 : 0); if (d) { o.at = (o.at + d + n) % n; S.play('move'); } };

  KAO.Title = class {
    constructor() { this.at = 0; }
    step(ps, app) { move(ps, this, 2); if (ps.some(yes)) { S.play('ok'); app.go(new KAO.Select(this.at === 1)); } }
    draw(g, t) {
      bg(g, '#ffb347', '#d9483b'); g.save(); g.translate(W / 2, 250); g.fillStyle = 'rgba(255,240,190,.16)'; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1000); g.lineTo(90, -1000); g.fill(); } g.restore();
      const R = KAO.roster; R.slice(0, 6).forEach((c, i, a) => { const k = i - (a.length - 1) / 2; KAO.drawStand(g, c, W / 2 + k * (a.length > 4 ? 140 : 190) + Math.sign(k) * (a.length > 4 ? 190 : 150), 690, 1.15, t + i * 20, { dir: k < 0 ? 1 : -1 }); });
      T(g, X.title, W / 2, 160, 132, { col: '#ffe15a', w: 0.24 }); T(g, X.sub, W / 2, 262, 40, { col: '#fff' });
      menu(g, X.modes, this.at, 370);
      T(g, X.titleHint, W / 2, 482, 20);
    }
  };

  KAO.Select = class {
    constructor(cpu) { this.cpu = this.solo = cpu; const n = KAO.roster.length; this.cur = [0, Math.min(1, n - 1)]; this.ok = [false, false]; this.lv = 1; this.wait = 0; this.t = 0; this.at = -1; }   // at：選到第幾個場景，-1 還沒輪到、0 隨機
    step(ps, app) {
      this.t++; const n = KAO.roster.length, cols = Math.min(6, n);
      // 對電腦時，1P 先選自己、再替電腦選，最後選難度
      const turns = this.cpu ? [[this.ok[0] ? 1 : 0, ps[0]]] : [[0, ps[0]], [1, ps[1]]];
      if (app.keyboard.tapped('Escape')) return app.go(new KAO.Title());
      if (this.at >= 0) {                                     // 人選好了，選場景；兩個人都可以按
        const d = (any(ps, 'right') ? 1 : 0) - (any(ps, 'left') ? 1 : 0), m = KAO.stages.length + 1; if (d) { this.at = (this.at + d + m) % m; S.play('move'); }
        if (any(ps, 'kick')) { this.at = -1; this.ok[1] = false; if (!this.cpu) this.ok[0] = false; this.wait = 0; } else if (ps.some(yes)) this.begin(app); return;
      }
      for (const [i, p] of turns) {
        if (p.take('kick')) { const j = this.cpu && i && !this.ok[1] ? 0 : i; if (this.ok[j]) this.ok[j] = false; else if (!j) return app.go(new KAO.Title()); continue; }
        if (this.cpu && this.ok[1]) { const d = (p.take('right') ? 1 : 0) - (p.take('left') ? 1 : 0); if (d) { this.lv = KAO.clamp(this.lv + d, 0, 2); S.play('move'); } if (yes(p)) return this.places(ps); continue; }
        if (this.ok[i]) continue;
        const d = (p.take('right') ? 1 : 0) - (p.take('left') ? 1 : 0) + (p.take('down') ? cols : 0) - (p.take('up') ? cols : 0);
        if (d && this.cur[i] + d >= 0 && this.cur[i] + d < n) { this.cur[i] += d; S.play('move'); }
        if (yes(p)) { this.ok[i] = true; S.play('ok'); }
      }
      if (!this.cpu && this.ok[0] && this.ok[1] && ++this.wait > 35) this.places(ps);
      if (!this.ok[0] || !this.ok[1]) this.wait = 0;
    }
    places(ps) { S.play('ok'); this.at = 0; ps.forEach(p => p.clear()); }
    begin(app) { S.play('fight'); app.go(new KAO.Fight({ p: this.cur.map(i => KAO.roster[i]), cpu: this.cpu ? [null, this.lv] : [null, null], stage: KAO.stages[this.at - 1]?.id })); }
    // 選場景：中間一張大圖、左右看得到前後的場景，下面寫是誰的主場
    drawPlaces(g) {
      bg(g, '#3b3566', '#8a4a6a'); T(g, X.place, W / 2, 62, 46, { col: '#ffe15a' }); const L = [null, ...KAO.stages], n = L.length;
      for (const o of [-1, 1, 0]) {
        const s = L[(this.at + o + n) % n], z = o ? 0.26 : 0.5, w = W * z, h = H * z, x = W / 2 + o * 470, y = 290; g.save(); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 16); g.fillStyle = '#2a2444'; g.fill(); g.lineWidth = o ? 6 : 9; g.strokeStyle = o ? '#f6ead0' : '#ffe15a'; g.stroke(); g.clip();
        if (s) { g.translate(x - w / 2, y - h / 2); g.scale(z, z); g.translate(W / 2, KAO.GROUND); g.translate(-KAO.STAGE / 2, 0); s.draw(g, { x: KAO.STAGE / 2, z: 1 }, this.t); } else T(g, '？', x, y, o ? 110 : 200, { col: '#ffe15a' }); g.restore(); if (o) { g.fillStyle = 'rgba(30,18,40,.45)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 16); g.fill(); }
      }
      const s = L[this.at], c = s?.home && KAO.fighter(s.home), on = c && this.cur.some(i => KAO.roster[i] === c); T(g, `◀　${s ? s.name : X.anyPlace}　▶`, W / 2, 524, 44);
      if (c) { g.save(); g.translate(W / 2 - 300, 596); KAO.drawHead(g, c, 34, on ? 'win' : 'normal'); g.restore(); T(g, `${X.homeOf(c.name)}：${X.homeUp}`, W / 2 - 250, 596, 25, { align: 'left', col: on ? '#ffe15a' : '#fff' }); } else if (s) T(g, X.noHome, W / 2, 596, 25);
      T(g, X.placeHint, W / 2, 680, 20);
    }
    draw(g) {
      if (this.at >= 0) return this.drawPlaces(g);
      bg(g, '#3b3566', '#8a4a6a'); T(g, X.pick, W / 2, 52, 44, { col: '#ffe15a' });
      const R = KAO.roster, n = R.length, cols = Math.min(6, n), cw = 150, two = n > 6, ch = two ? 134 : 160, x0 = W / 2 - cols * cw / 2;
      R.forEach((c, i) => {
        const x = x0 + (i % cols) * cw, y = (two ? 396 : 400) + Math.floor(i / cols) * ch; g.fillStyle = '#f6ead0'; g.beginPath(); g.roundRect(x + 8, y, cw - 16, ch - 16, 14); g.fill();
        g.save(); g.translate(x + cw / 2, y + (two ? 46 : 58)); KAO.drawHead(g, c, two ? 33 : 38, 'normal'); g.restore(); T(g, c.name, x + cw / 2, y + ch - (two ? 41 : 38), 21, { col: '#2a1d24', w: 0 });
        this.cur.forEach((q, s) => { if (q !== i || this.cpu && s && !this.ok[0]) return; g.lineWidth = 7; g.strokeStyle = s ? '#3aa0f0' : '#f0503c'; const k = s * 7; g.beginPath(); g.roundRect(x + 8 + k, y + k, cw - 16 - k * 2, ch - 16 - k * 2, 14); g.stroke(); T(g, s ? (this.cpu ? X.cpu : '2P') : '1P', x + (s ? cw - 30 : 30), y - 2, 22, { col: s ? '#8fd0ff' : '#ffa898' }); });
      });
      [0, 1].forEach(s => {
        if (this.cpu && s && !this.ok[0]) return; const c = R[this.cur[s]], x = s ? W - 210 : 210, same = s && this.cur[0] === this.cur[1];
        KAO.drawStand(g, c, x, 338, 1.0, this.t, { dir: s ? -1 : 1, win: this.ok[s], face: this.ok[s] ? 'win' : 'normal', alt: same });
        const ix = s ? W - 350 : 350, al = { align: s ? 'right' : 'left' }; T(g, c.name, ix, 136, 38, al); T(g, c.title || '', ix, 176, Math.min(18, 272 / (c.title || ' ').length), { ...al, weight: 600 }); KAO.drawSkills(g, c, ix, 206, 18, 23, s > 0); if (this.ok[s]) T(g, X.ready, ix, 98, 26, { ...al, col: '#ffe15a' });
      });
      if (this.cpu && this.ok[1]) { g.fillStyle = 'rgba(30,18,40,.8)'; g.fillRect(0, 560, W, 90); T(g, `${X.level}　◀ ${X.levels[this.lv]} ▶　${X.start}`, W / 2, 605, 34, { col: '#ffe15a' }); }
      T(g, this.cpu ? X.soloHint : X.duoHint, W / 2, 690, 20);
    }
  };

  KAO.Fight = class {
    constructor(o) {
      this.o = o; this.solo = o.cpu[0] == null && o.cpu[1] != null; this.stage = o.plain ? null : KAO.stages.find(s => s.id === o.stage) || KAO.stages[Math.random() * KAO.stages.length | 0];   // plain：沒有背景也沒有主場，招式示範用
      this.M = new KAO.Match(...o.p, o.seed ?? (Math.random() * 1e9 | 0), this.stage?.home); this.ai = o.cpu.map((l, i) => l == null ? null : new KAO.Ai(i, l));
      this.fx = new KAO.Fx(); this.cam = { x: KAO.STAGE / 2, z: 1.3 };
      this.ui = { nope: [0, 0], say: [{ t: 0 }, { t: 0 }], combo: [{ n: 0, t: 0 }, { n: 0, t: 0 }], big: { s: '', t: 0, n: 1 } }; this.pause = false; this.at = 0; this.end = 0;
    }
    step(ps, app) {
      const M = this.M, kb = app.keyboard;
      if (M.phase === 'done') {                               // 打完：再打一場、重新選角
        if (this.end++ < 30) return ps.forEach(p => p.clear()); move(ps, this, 3); if (ps.some(yes)) this.choose(app, this.at); return;
      }
      if (kb.tapped('Escape')) { this.pause = !this.pause; this.at = 0; ps.forEach(p => p.clear()); }
      if (this.pause) { move(ps, this, 4); if (ps.some(yes)) { if (!this.at) this.pause = false; else this.choose(app, this.at - 1); } return; }
      this.advance(...[0, 1].map(i => this.ai[i] ? this.ai[i].raw(M) : ps[i].held)); ps.forEach(p => p.clear());
      const [a, b] = M.f, d = Math.abs(a.x - b.x), z = Math.min(KAO.clamp(W / (d + 480), 1, 1.5), M.shots.some(s => s.mv.shot.lob) ? 1.12 : 9), v = W / 2 / z, c = this.cam; c.z = KAO.lerp(c.z, z, 0.07); c.x = KAO.lerp(c.x, KAO.clamp((a.x + b.x) / 2, v, KAO.STAGE - v), 0.14);
    }
    // 推進一格：規則、火花、字幕。設定集的招式示範也用這個
    advance(r1, r2) { this.M.step(r1, r2); this.react(); this.fx.step(); const u = this.ui; u.big.t--; for (const i of [0, 1]) { u.nope[i]--; u.say[i].t--; u.combo[i].t--; } }
    choose(app, i) { S.play('ok'); app.go(i === 0 ? new KAO.Fight({ ...this.o, seed: undefined }) : i === 1 ? new KAO.Select(this.o.cpu[1] != null) : new KAO.Title()); }
    big(s, n) { this.ui.big = { s, t: n, n }; }
    // 規則發生的事 → 火花、聲音、大字
    react() {
      const M = this.M, fx = this.fx;
      for (const e of M.events) {
        if (e.mv?.say) this.ui.say[e.side] = { s: e.mv.say, t: 55, up: e.mv.sayUp || 0 };
        if (e.k === 'say') this.ui.say[e.side] = { s: e.s, t: 60, up: 0 };
        else if (e.k === 'radar') { fx.add('radar', e.x, e.y - 100); fx.add('text', e.x, e.y - M.f[e.side].m.H - 30, { s: X.radar }); }
        else if (e.k === 'stone') fx.add('dust', e.x, e.y); else if (e.k === 'slab') { fx.add('dust', e.x, 0); fx.shake = Math.max(fx.shake, 6); }
        else if (e.k === 'undo') { fx.add('undo', e.from, -90); fx.add('undo', e.x, -90); }
        else if (e.k === 'fart') this.ui.say[e.side].t = Math.min(this.ui.say[e.side].t, 6);   // 換「噗——！」出場
        else if (e.k === 'splash') { fx.add('dust', e.x, 0); fx.shake = Math.max(fx.shake, 9); } else if (e.k === 'tax') { const f = M.f[1 - e.side]; fx.add('text', e.x, e.y - M.f[e.side].m.H - 34, { s: X.lose(e.n) }); fx.add('text', f.x, f.y - f.m.H - 86, { s: X.gain(e.n) }); }
        else if (e.k === 'taunt') fx.add('text', e.x, e.y - M.f[e.side].m.H - 86, { s: X.gain(e.n) })   /* 在對話框上面 */;
        else if (e.k === 'hit') { fx.add('hit', e.x, e.y, { big: e.big }); fx.shake = e.big ? 11 : 4; this.ui.combo[e.by] = { n: e.combo, t: 60 }; }
        else if (e.k === 'guard') fx.add('guard', e.x, e.y); else if (e.k === 'land' || e.k === 'fall' || e.k === 'jump') fx.add('dust', e.x, 0);
        else if (e.k === 'nope') this.ui.nope[e.side] = 40; else if (e.k === 'super') { fx.shake = 8; fx.add('guard', e.x, e.y - 100); }
        else if (e.k === 'round') this.big(X.round(M.round), 70); else if (e.k === 'fight') this.big(X.fight, 45); else if (e.k === 'ko') this.big(X.ko, 110); else if (e.k === 'time') this.big(X.time, 110);
        if (!this.mute) S.play((e.k === 'cast' || e.k === 'swing') && e.mv?.sfx || e.k, e.big);
      }
    }
    // 場地和人，不含血條；hide＝不畫哪一個人
    world(g, t, app, hide = -1) {
      const M = this.M, c = this.cam, sh = this.fx.shake; g.save(); g.translate(W / 2 + Math.sin(t * 2.1) * sh, KAO.GROUND + Math.cos(t * 2.7) * sh * 0.6); g.scale(c.z, c.z); g.translate(-c.x, 0);
      this.stage?.draw(g, c, t);
      for (const f of M.f) { if (f.side === hide) continue; g.fillStyle = 'rgba(30,15,30,.28)'; g.beginPath(); g.ellipse(f.x, 4, f.m.H * 0.24 * KAO.clamp(1 + f.y / 500, 0.5, 1), 9, 0, 0, 7); g.fill(); }
      const same = this.o.p[0] === this.o.p[1], order = M.f[1].state === 'attack' ? [0, 1] : [1, 0];   // 出招的人畫在前面
      for (const s of M.shots) if (s.mv.shot.behind) { g.save(); g.translate(s.x, s.y); s.mv.shot.behind(g, s, c); g.restore(); }
      if (M.dome) KAO.drawDome(g, M.dome);
      const show = f => f.move || (f.state === 'win' ? f.c.winProp : M.phase === 'intro' && M.t > 18 && M.t < 84 ? f.c.introProp : null);
      for (const i of order) { if (i === hide) continue; const f = M.f[i], stone = f.pause > 0 && f.stone; if (f.boost > 0) KAO.drawBoost(g, f); (stone ? KAO.drawStone : KAO.drawFighter)(g, f.c, f.m, f.k, { face: M.phase === 'intro' && f.c.poses.intro && M.t > 24 && M.t < 84 ? 'focus' : f.face, alt: i === 1 && same, flash: f.move?.rank > 3, move: show(f), t: f.t, left: f.pause }); }
      for (const s of M.shots) if (s.t >= 0) KAO.drawShot(g, s, t); for (const f of M.f) { if (f.pause > 0 && !f.stone) KAO.drawPause(g, f); if (f.hush > 0) KAO.drawHush(g, f); } this.fx.draw(g); M.f.forEach((f, i) => { const q = this.ui.say[i]; if (q.t > 0) KAO.drawSay(g, q.s, f.x, f.y - f.m.H - 26 - (q.up || 0), Math.min(1, q.t / 10)); }); if (app.debug) this.shapes(g); g.restore();
    }
    draw(g, t, app) {
      const M = this.M; this.world(g, t, app); KAO.drawHud(g, M, this.ui);
      if (M.phase === 'done') { g.fillStyle = 'rgba(30,18,40,.62)'; g.fillRect(0, 0, W, H); const w = M.f[M.winner]; T(g, w ? X.win(w.c.name) : X.draw, W / 2, 220, 92, { col: '#ffe15a' }); if (w?.c.lines.win) T(g, `「${w.c.lines.win}」`, W / 2, 312, 32); menu(g, X.after, this.at, 420); }
      else if (this.pause) { g.fillStyle = 'rgba(30,18,40,.72)'; g.fillRect(0, 0, W, H); T(g, X.pause, W / 2, 130, 70, { col: '#ffe15a' }); menu(g, X.pauseMenu, this.at, 230, 52, 32); M.f.forEach((f, i) => { const x = i ? W - 60 : 60; T(g, `${f.c.name}　${X.skills}`, x, 196, 26, { align: i ? 'right' : 'left', col: '#ffe15a' }); KAO.drawSkills(g, f.c, x, 240, 21, 34, i > 0); }); KAO.drawKeys(g, 490, this.solo); T(g, X.skillHint, W / 2, 690, 19, { w: 0.12, weight: 700 }); }
    }
    // 按 0：看打擊範圍（紅＝打人、藍＝會被打到）和狀態，調招式用
    shapes(g) {
      const cap = (s, col) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = s.r * 2; g.beginPath(); g.moveTo(s.a.x, s.a.y); g.lineTo(s.b.x + 0.01, s.b.y); g.stroke(); };
      for (const f of this.M.f) { for (const h of KAO.hurtShapes(f.m, f.k)) cap(h, f.inv > 0 ? 'rgba(255,255,255,.3)' : 'rgba(60,140,255,.4)'); if (f.active) cap(f.hitShape(), 'rgba(255,40,40,.75)'); T(g, `${f.state} ${f.moveId && f.state === 'attack' ? f.moveId : ''} ${f.t}`, f.x, -f.m.H - 40 + f.y, 16); }
    }
  };
  // 一個人的出招表：選角和暫停畫面用
  KAO.drawSkills = (g, c, x, y, size, gap, right) => [...KAO.SLOTS.filter(([id]) => c.moves[id]), ...(c.radar ? [['', X.auto]] : [])].forEach(([id, key], i) => { const v = c.moves[id] || c.radar, n = v.name; T(g, right ? `${n}　${key}` : `${key}　${n}`, x, y + i * gap, size, { align: right ? 'right' : 'left', col: v.rank > 3 ? '#ffe15a' : id ? '#fff' : '#9fe8c8' }); });
  KAO.drawKeys = (g, y, solo) => {
    const rows = [['', ...(solo ? X.keyHeadSolo : X.keyHead)], ...X.keys];
    rows.forEach((r, i) => r.forEach((s, j) => T(g, s, [330, 600, 930][j], y + i * 38, 21, { col: i && j ? '#fff' : '#ffe15a', w: 0.12, weight: 700 })));
  };
}
