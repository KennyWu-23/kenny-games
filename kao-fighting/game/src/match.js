// 一場對打：回合、打擊、飛行道具、時間。同樣的種子＋同樣的按鍵＝同樣的結果。
// phase：intro（喊開始）→ fight → over（分出勝負）→ 下一回合或 done
// 喊開始時按的拳腳不算，方向有記著：開打前先搓好，一開打按拳就是絕招
{
  const { clamp, lerp } = KAO;
  KAO.Match = class {
    constructor(c1, c2, seed = 1, home = null) { this.rng = KAO.rng(seed); this.f = [new KAO.Fighter(c1, 0), new KAO.Fighter(c2, 1)]; for (const f of this.f) f.home = f.c.id === home; this.pads = [new KAO.Pad(), new KAO.Pad()]; this.round = 0; this.events = []; this.log = []; this.next(); }
    next() { this.round++; for (const f of this.f) { f.reset(); if (f.home) f.energy = Math.min(100, f.energy + KAO.HOME.energy); } this.pads.forEach(p => p.clear()); this.shots = []; this.dome = null; this.time = KAO.ROUND_SEC * KAO.FPS; this.stop = this.slow = 0; this.phase = 'intro'; this.t = 0; this.result = null; }
    emit(k, f, more) { this.events.push({ k, side: f ? f.side : -1, x: f ? f.x : 0, y: f ? f.y : 0, ...more }); }
    // 對手的攻擊是不是快到了（用來決定按著後要走路還是擋）
    threat(me, opp) {
      const d = Math.abs(opp.x - me.x), v = opp.move;
      return opp.state === 'attack' && opp.t <= v.s + v.a && d < (v.vx ? 420 : v.range || 210) || this.shots.some(s => s.side !== me.side && s.left > 0 && (s.mv.shot.sky ? s.t > s.mv.shot.lead - 8 && Math.abs(me.x - s.x) < s.r + 50 : s.mv.shot.lob ? s.t > s.mv.shot.lob - 14 && Math.abs(me.x - s.aim) < 130 : s.mv.shot.beam ? s.t > s.mv.shot.lead - 16 && (me.x - s.x) * s.dir > -60 : (me.x - s.x) * s.vx > 0 && Math.abs(me.x - s.x) < 260));
    }
    // 第一格從身體中間掃到手前面，貼身時才不會從對手背後冒出來
    shoot(f, mv, o) {
      const h = f.k.af[2], w = mv.shot;
      // 拋到對手頭上的籃框、再掉下來砸人。aim 是籃框在哪裡，會跟著對手，快進框時才停住
      if (w.lob) { const x = h.x, y = h.y - w.r0; this.shots.push({ side: f.side, mv, x, y, px: x, py: y, x0: x, y0: y, aim: o.x, rim: -o.m.H - w.over, vx: f.dir, vy: 0, r: w.r0, left: 1, wait: 0, t: 0 }); return; }
      // sky：從天上掉下來的。預測對手等一下會在哪裡（foresee），落點 lead 格前就先亮出來
      if (w.foresee) { const q = this.foresee(o, w.lead + w.sky), x = clamp(q.x, f.x - w.range, f.x + w.range); this.emit('say', f, { s: q.s }); this.shots.push({ side: f.side, dir: f.dir, mv, x, y: -w.top, px: x, py: -w.top, cx: h.x, cy: h.y, r: w.r, vx: 0, vy: 0, left: 1, wait: 0, t: 0 }); return; }
      // fan：一次丟好幾個，每個自己的速度和高度；from：從身體的哪裡出來（往前多少、離地多高），不是從手上
      for (const [i, [speed, up, more]] of (w.fan || [[w.speed, w.up || 0]]).entries()) {
      const x = w.back ? clamp(f.x - f.dir * w.back, -100, KAO.STAGE + 100) : w.from ? f.x + f.dir * w.from[0] : h.x + f.dir * w.r, y = w.from ? w.from[1] : w.y ?? h.y;   // back：從背後衝出來的
      this.shots.push({ side: f.side, dir: f.dir, mv, i, x, y, px: w.back ? x : f.x, py: y, vx: speed * f.dir, vy: -up, hops: 0, r: w.r0 || w.r, left: mv.shot.hits, wait: 0, t: -i * (w.each || 0), x0: f.x, ...more }); if (!i) this.toss(this.shots.at(-1));   // each：一個接一個，隔幾格才出來；more：這一個自己的大小、能不能打倒（down）
      }
    }
    // 這個飛行道具現在打得到的範圍。beam：從嘴巴噴出去的一長條 [多長, 往下多少]，慢慢變長
    span(s) {
      const w = s.mv.shot, q = w.h || 0; if (w.beam) { const k = clamp((s.t - w.lead) / 10, 0, 1); return { a: { x: s.x, y: s.y }, b: { x: s.x + s.dir * w.beam[0] * k, y: s.y + w.beam[1] * k }, r: s.r }; }
      return q ? { a: { x: s.x, y: s.y - q }, b: { x: s.x, y: s.y + q }, r: s.r } : { a: { x: s.px, y: s.py }, b: s, r: s.r };
    }
    // 拋出去的：飛向籃框 → 進框 → 直直掉下來 → 打完彈開
    lob(s) {
      const w = s.mv.shot, o = this.f[1 - s.side], n = ++s.t; s.px = s.x; s.py = s.y;
      if (s.out) { s.out--; s.x -= s.vx * 5; s.y = Math.min(-s.r, s.y + s.vy); s.vy = s.y >= -s.r ? -s.vy * 0.6 : s.vy + 0.9; return; }
      if (n <= w.lob) {
        if (n < w.lob - 20) s.aim += clamp(o.x - s.aim, -9, 9); const q = n / w.lob; s.r = lerp(w.r0, w.r, q); s.x = lerp(s.x0, s.aim, q); s.y = lerp(s.y0, s.rim, q) - 4 * w.peak * q * (1 - q); s.vy = s.y - s.py;
        if (n === w.lob) this.emit('swish', this.f[s.side], { x: s.x });
      } else { s.vy += 0.9; s.y += s.vy; if (s.y > -s.r) { s.y = -s.r; this.bounce(s); this.emit('hop', this.f[s.side], { x: s.x }); } }
    }
    // aimed：出來的那一刻對準對手站的地方，這麼多格之後落在那裡（對手一直動就躲得掉）
    toss(s) { const w = s.mv.shot; if (w.aimed) s.vx = clamp((this.f[1 - s.side].x - s.x) / w.aimed, -14, 14) || s.dir * 0.1; }
    // 神諭：照對手現在在做的事，推算 n 格以後會走到哪裡
    foresee(o, n) {
      const side = o.vx * o.dir, free = o.free || o.state === 'jump'; let x = o.x, s = '會站著發呆！';
      if (o.air) { let y = o.y, v = o.vy, i = 0; while (y < 0 && i < n) { y += v; v += KAO.GRAVITY; i++; } x += o.vx * i; s = '會落在這裡！'; } else if (free && Math.abs(o.vx) > 1) { x += o.vx * n; s = side > 0 ? '會往前走！' : '會往後退！'; } else if (o.state === 'crouch') s = '會蹲著不動！'; else if (o.state === 'attack') { s = '正要出招！'; if (o.vx) x += o.vx * 8; }
      return { x: clamp(x, 60, KAO.STAGE - 60), s: '我看到了，' + (o.air ? '' : '他') + s };
    }
    // 暫停鈕：範圍裡的對手和他丟出來的東西，時間停住幾格。擋不住；動作停在那一格，時間到從那裡接著做
    hold(f, mv) {
      const o = this.f[1 - f.side]; this.dome = { x: f.x, r: mv.range, t: mv.hold, n: mv.hold }; if (Math.abs(o.x - f.x) < mv.range && o.inv <= 0 && !o.pause && o.state !== 'down') { o.pause = mv.hold; o.stone = false; this.emit('pause', o); }
      for (const s of this.shots) if (s.side !== f.side && s.t >= 0 && Math.abs(s.x - f.x) < mv.range) s.hold = mv.hold;
    }
    // 媽媽雷達：充飽的時候，站著、走路、蹲著快被打到會自己閃開，用掉就重新充。大絕招閃不掉；自己有在擋就不用
    sense(o, mv) { const R = o.c.radar; if (!R || o.radar < R.cd || !o.free || o.air || o.pause || mv.rank > 3 || o.canGuard(mv)) return false; o.radar = 0; o.inv = R.inv; o.go('dodge'); o.vx = -o.dir * 10; this.emit('radar', o); return true; }
    bounce(s) { s.left = 0; s.out = 40; s.vy = -4; }

    step(raw1, raw2) {
      const frozen = this.stop > 0; this.events.length = 0;
      this.pads[0].set(raw1, frozen); this.pads[1].set(raw2, frozen);
      if (frozen) { this.stop--; return; }                     // 打中的瞬間停幾格，才有打到的感覺
      if (this.slow > 0 && this.slow-- % 2) return;            // K.O. 慢動作
      const [a, b] = this.f; this.t++; if (this.dome && --this.dome.t <= 0) this.dome = null;
      if (this.phase === 'intro') { if (this.t === 1) this.emit('round'); if (this.t >= 110) { this.phase = 'fight'; this.t = 0; this.pads.forEach(p => { p.buf = {}; }); this.emit('fight'); } }
      const live = this.phase === 'fight', p = live ? this.pads : [IDLE, IDLE];
      a.step(p[0], b, this); b.step(p[1], a, this);
      this.apart(a, b); a.bones(); b.bones();
      if (live) {
        const hits = [this.contact(a, b), this.contact(b, a)];  // 先看完兩邊再算，同時打中就是互相打到
        if (hits[0]) this.hit(a, b, a.move, hits[0]); if (hits[1]) this.hit(b, a, hits[1].mv, hits[1]);
      }
      this.flying(live);
      if (live) { if (this.phase === 'fight' && --this.time <= 0) this.finish('time'); }
      else if (this.phase === 'over') this.ending();
    }
    contact(f, o) {
      if (!f.active || o.inv > 0 || o.state === 'down' || o.state === 'knock' && o.combo >= 8 || f.move.freeze && o.pause) return null;
      const s = f.hitShape(); for (const h of KAO.hurtShapes(o.m, o.k)) { const at = KAO.touch(s, h); if (at) return this.sense(o, f.move) ? null : { ...at, mv: f.move }; } return null;
    }
    hit(f, o, mv, at, shot) {
      if (!shot) f.touched = true; if (mv.freeze && o.calm) mv = { ...mv, freeze: 0, dmg: mv.again };   // 剛石化過的人不會馬上再石化，只痛一下
      if (mv.bill) mv = { ...mv, dmg: KAO.bill(f, mv) };       // 算總帳：自己被打掉越多血，打得越痛
      const air = o.air;
      const dir = shot ? Math.sign(shot.vx) || shot.dir || f.dir : mv.around ? Math.sign(o.x - f.x) || f.dir : f.dir, big = mv.rank > 2;
      if (o.canGuard(mv)) {
        const chip = big ? mv.dmg * 0.1 : 0; o.hp = Math.max(1, o.hp - chip); o.stun = Math.max(8, mv.stun - 6); o.go('guard'); o.vx = dir * mv.push * 0.9; o.energy = Math.min(100, o.energy + 3);
        this.stop = 5; this.emit('guard', o, { x: at.x, y: at.y });
      } else if (mv.freeze) { o.pause = mv.freeze; o.calm = mv.freeze + mv.calm; o.stone = !!mv.stone; o.vx = 0; this.emit(mv.stone ? 'stone' : 'pause', o); return; }
      else if (mv.hush) { o.hush = o.hushed = mv.hush; if (!o.air) { o.move = null; o.aim = 0; o.vx = 0; o.gut = false; o.go('hurt'); o.stun = mv.stun; } this.emit('hush', o); return; }   // 噓：愣一下，接下來幾秒放不出絕招
      else if (mv.tax) { const n = Math.min(o.energy, mv.tax); o.energy -= n; f.energy = Math.min(100, f.energy + n); if (!o.air) { o.move = null; o.aim = 0; o.vx = 0; o.gut = false; o.go('hurt'); o.stun = mv.stun; } this.emit('tax', o, { n: Math.round(n) }); return; }   // 查帳：不扣血，把對手的氣拿過來
      else {
        o.pause = 0; o.combo++; const dmg = mv.dmg * f.c.stats.power * (f.home ? KAO.HOME.power : 1) * (f.boost > 0 ? KAO.BOOST : 1) * Math.max(0.4, 1 - (o.combo - 1) * 0.12);   // 連段越長，每下越不痛
        o.hp = Math.max(0, o.hp - dmg); f.energy = Math.min(100, f.energy + dmg * [1.3, 1.3, 0.7, 0][mv.rank - 1]); o.energy = Math.min(100, o.energy + dmg * 0.7);
        o.move = null; o.aim = 0; o.gut = mv.low || at.y > o.k.sh.y + 6; o.dir = -dir; const fall = air || mv.down || o.hp <= 0 || o.combo >= 8;
        if (fall) { o.go('knock'); o.vy = -(o.hp <= 0 ? 11 : 8); o.vx = dir * (3 + mv.push * 0.35); o.y = Math.min(o.y, -0.01); o.lag = 0; } else { o.go('hurt'); o.stun = mv.stun; o.vx = dir * mv.push; }
        this.stop = Math.round(clamp(4 + mv.dmg * 0.6, 6, 13)); this.emit('hit', o, { x: at.x, y: at.y, dmg, big: big || mv.dmg >= 9, combo: o.combo, by: f.side });
        if (o.hp <= 0) this.finish('ko');
      }
      // 對手已經貼牆時，換自己被推開，不然牆角會被一直打
      if (!shot && !f.air && !mv.vx && (dir > 0 ? o.x > KAO.STAGE - 100 : o.x < 100)) { f.x -= dir * mv.push * 3; f.bones(); }
    }
    // 兩個人不能重疊，也不能離得比畫面還遠
    apart(a, b) {
      const L = 60, R = KAO.STAGE - 60, gone = f => f.state === 'down' || f.state === 'knock', need = a.m.push + b.m.push, high = a.y < b.y ? [a, b] : [b, a];
      if (!gone(a) && !gone(b) && Math.abs(a.x - b.x) < need && high[1].y - high[0].y < high[1].m.H * 0.75) {
        const s = a.x === b.x ? (a.side ? 1 : -1) : Math.sign(a.x - b.x), mv = (need - Math.abs(a.x - b.x)) / 2; a.x += s * mv; b.x -= s * mv;
        for (const [f, o] of [[a, b], [b, a]]) { const c = clamp(f.x, L, R); if (c !== f.x) { o.x += c - f.x; f.x = c; } }
      }
      const far = Math.abs(a.x - b.x) - 1060; if (far > 0) { const s = Math.sign(a.x - b.x); a.x -= s * far / 2; b.x += s * far / 2; }
    }
    flying(live) {
      for (const s of this.shots) {
        const w = s.mv.shot; if (s.hold > 0) { s.hold--; continue; } if (s.t < 0) { if (++s.t === 0) { this.emit('cast', this.f[s.side]); this.toss(s); } continue; } if (w.lob) this.lob(s); else { if (s.t++) { s.px = s.x; s.py = s.y; } s.x += s.vx; }
        if (w.turn) { s.vx -= s.dir * w.turn; if (s.vx * s.dir < 0 && (s.x - this.f[s.side].x) * s.dir < 10) s.left = s.out = 0; }   // 會飛回來的，回到手上就收起來
        if (w.dive) { s.y += s.vy; s.vy += w.g; if (s.vy > 0 && s.y > -20 && s.y - s.vy <= -20) this.emit(w.land, this.f[s.side], { x: s.x }); if (s.y > 30 && s.vy > 0) s.left = 0; s.out = s.vy > 0 && s.y > w.dive ? 0 : 1; }   // 從地下跳起來、越過頭上、再潛下去
        else if (w.g) { s.y += s.vy; s.vy += w.g; if (s.y > -s.r && s.vy > 0) { s.y = -s.r; s.vy = -w.hop; if (++s.hops > w.hops) s.left = 0; else this.emit(w.boing || 'hop', this.f[s.side], { x: s.x }); } }   // 會彈的
        if (w.sky) { const n = s.t - w.lead; if (w.top) s.y = -lerp(w.top, s.r, clamp(n / w.sky, 0, 1)); if (n === (w.top ? w.sky : 0)) this.emit(w.land, this.f[s.side], { x: s.x }); if (n > w.sky + 2) s.left = 0; }   // lead 幾格後才掉，掉 sky 格到地上
        if (w.life) { s.out = w.life - s.t; if (s.out <= 0) s.left = 0; }   // 會留在場上一陣子的：打完次數還看得到，時間到才消失
        if (w.grow) s.r = lerp(w.r0, w.r, Math.min(1, s.t / w.grow));
        if (s.wait > 0) s.wait--; const o = this.f[1 - s.side], f = this.f[s.side];
        if (!w.lob && !w.sky) for (const q of this.shots) if (q !== s && q.t >= 0 && !q.mv.shot.lob && !q.mv.shot.sky && q.side !== s.side && s.left > 0 && q.left > 0 && !(s.t < w.lead) && !(q.t < q.mv.shot.lead) && (w.beam || q.mv.shot.beam ? KAO.touch(this.span(s), this.span(q)) : Math.hypot(q.x - s.x, q.y - s.y) < q.r + s.r)) { const n = Math.min(s.left, q.left); s.left -= n; q.left -= n; this.emit('guard', f, { x: (s.x + q.x) / 2, y: s.y }); }
        if (live && this.phase === 'fight' && s.left > 0 && !s.wait && !(s.t < w.lob) && !(s.t < w.lead) && o.inv <= 0 && o.state !== 'down') {
          // 連續打好幾下的飛行道具，最後一下才把人打倒
          const last = s.left === 1, mv = { ...s.mv, down: (s.mv.down || s.down) && last }, seg = this.span(s);
          for (const h of KAO.hurtShapes(o.m, o.k)) { const at = KAO.touch(seg, h); if (at) { if (this.sense(o, mv)) break; this.hit(f, o, mv, at, s); s.left--; s.wait = w.gap || (w.turn ? 16 : 5); if (w.lob) this.bounce(s); if (w.turn && !s.left) s.out = 1; break; } }
        }
      }
      this.shots = this.shots.filter(s => (s.left > 0 || s.out > 0) && s.x > -120 && s.x < KAO.STAGE + 120 && s.t < 240);
    }
    finish(why) {
      if (this.phase !== 'fight') { if (why === 'ko' && this.result) this.result.win = -1; return; }   // 同一格互相打倒＝平手
      this.phase = 'over'; this.t = 0; const [a, b] = this.f, win = a.hp > b.hp ? 0 : b.hp > a.hp ? 1 : -1;
      this.result = { why, win }; if (why === 'ko') this.slow = 60; this.emit(why);
    }
    ending() {
      const r = this.result, w = this.f[r.win];
      if (this.t === 1) this.f.forEach((f, i) => { if (r.win < 0 || r.win === i) f.wins++; this.log.push(f.hp); });
      if (this.t > 40 && w && !w.air && w.state !== 'win' && (w.free || w.state === 'land')) { w.go('win'); w.vx = 0; }
      if (this.t > 190) { if (this.f.some(f => f.wins >= KAO.WINS)) { this.phase = 'done'; const [a, b] = this.f; this.winner = a.wins === b.wins ? -1 : a.wins > b.wins ? 0 : 1; } else this.next(); }
    }
  };
  const IDLE = new KAO.Pad();   // 喊開始、分出勝負以後，兩邊都當作沒按
}
