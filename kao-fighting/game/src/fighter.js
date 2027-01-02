// 一個打鬥中的人：狀態機。只有規則，不碰畫面和聲音；發生的事丟進 match.events，由畫面和音效去接。
// 狀態：idle walk crouch jump land attack guard hurt knock down getup win dodge（媽媽雷達自動閃開）
{
  const { clamp, lerp, ease, mixPose } = KAO, FREE = { idle: 1, walk: 1, crouch: 1 };
  const ARM = ['af1', 'af2', 'ab1', 'ab2'], BODY = ['lean', 'head'], REST = Object.keys(KAO.POSES.idle1).filter(k => ![...ARM, ...BODY, 'lf1', 'lf2', 'lb1', 'lb2', 'step'].includes(k));
  KAO.Fighter = class {
    constructor(c, side) { this.c = c; this.side = side; this.m = KAO.metrics(c.body); this.wins = 0; this.energy = 30; this.reset(); }
    reset() {
      this.x = KAO.STAGE / 2 + (this.side ? 170 : -170); this.y = 0; this.vx = this.vy = 0; this.dir = this.side ? -1 : 1;
      this.hp = this.show = this.c.stats.hp; this.inv = 0; this.combo = 0; this.back = this.low = false; this.move = null; this.aim = 0; this.walk = 0; this.airUsed = false; this.lag = 0; this.pause = this.hush = this.calm = this.boost = 0; this.stone = false; this.radar = this.c.radar ? this.c.radar.cd - this.c.radar.first : 0;
      this.hist = []; this.spring = {}; this.sq = 1; this.sv = this.hl = this.hv = 0; this.lx = this.x; this.wasAir = false; this.go('idle'); this.pose = { ...this.c.poses.idle1 }; this.bones();
    }
    go(s) { this.state = s; this.t = 0; }
    get air() { return this.y < 0; }
    get free() { return !!FREE[this.state]; }
    // lift：騎在東西上的招式，人離地多高（只有出招時）
    bones() { const v = this.state === 'attack' && this.move, lift = v && v.lift ? v.lift * ease(clamp(this.t / v.s, 0, 1)) * ease(clamp((v.s + v.a + v.r - this.t) / 9, 0, 1)) : 0; this.k = KAO.skeleton(this.m, this.pose, this.x, this.y - lift, v && v.spin && this.t > 3 && this.t < v.s + v.a + v.r - 8 ? -this.dir : this.dir, this.aim);   // spin：轉過去用背後對著對手
      Object.assign(this.k, { sq: this.sq, x: this.x, y: this.y, lag: this.hl * this.dir }); }

    // 每格一次
    step(pad, opp, M) {
      if (this.calm > 0) this.calm--; if (this.boost > 0) this.boost--; if (this.c.radar && M.phase === 'fight') this.radar = Math.min(this.c.radar.cd, this.radar + 1);   // calm：剛被石化過，還不會再石化；boost：攻擊力提升剩幾格；radar：自動閃避充到哪裡
      if (this.pause > 0) { this.pause--; this.bones(); return; }   // 被「暫停」定住：整個人停在這一格，跳到一半也停在空中
      this.hist.push({ x: this.x, hp: this.hp }); if (this.hist.length > 150) this.hist.shift();   // 最近 2.5 秒，給「復原」這類招式用
      this.t++; if (this.inv > 0) this.inv--; if (this.hush > 0) this.hush--;
      const toward = this.dir > 0 ? 'right' : 'left', away = this.dir > 0 ? 'left' : 'right';
      this.back = !!pad.held[away] && !pad.held[toward]; this.low = !!pad.held.down; this.alert = false;
      if (this.free) this.control(pad, opp, M, toward);
      else if (this.state === 'jump') { if (!this.airUsed) this.attack(pad, opp, M); }
      else if (this.state === 'attack') this.moving(pad, opp, M);
      else if (this.state === 'hurt' || this.state === 'guard') { if (this.t >= this.stun) { this.combo = 0; this.go(this.low ? 'crouch' : 'idle'); } }
      else if (this.state === 'dodge') { if (this.t > 15) this.go('idle'); }
      else if (this.state === 'land') { if (this.t >= this.lag) this.go('idle'); }
      else if (this.state === 'down') { if (this.t > 26 && this.hp > 0) { this.go('getup'); this.inv = 26; } }
      else if (this.state === 'getup') { if (this.t > 16) { this.combo = 0; this.go('idle'); } }
      this.physics(M); this.posing(M); this.flex(); this.bones();
      this.show = this.show > this.hp ? Math.max(this.hp, this.show - (this.state === 'hurt' || this.state === 'knock' ? 0 : 0.8)) : this.hp;
    }
    control(pad, opp, M, toward) {
      if (opp.x !== this.x) this.dir = opp.x > this.x ? 1 : -1;
      if (this.attack(pad, opp, M)) return;
      const h = pad.held, st = this.c.stats, side = (h.right ? 1 : 0) - (h.left ? 1 : 0);
      this.alert = this.back && M.threat(this, opp);          // 對手正在出招又按著後：站住擋，不要往後走
      if (h.up) { this.go('jump'); this.vy = -16.5 * Math.sqrt(st.jump); this.vx = side * 5.2 * st.speed; this.y = -0.01; this.airUsed = false; M.emit('jump', this); return; }
      if (h.down) { if (this.state !== 'crouch') this.go('crouch'); this.vx = 0; return; }
      if (side && !this.alert) { if (this.state !== 'walk') this.go('walk'); this.vx = side * (side === this.dir ? 4.4 : 3.5) * st.speed; return; }
      this.vx = 0; if (this.state !== 'idle') this.go('idle');
    }
    // 看按了什麼、能不能出；minRank＝連段時只能接更大的招
    attack(pad, opp, M, minRank = 0) {
      const inAir = this.air, pick = (b, id) => { if (!pad.has(b)) return false; const mv = this.c.moves[id]; if (mv.rank <= minRank) return false; pad.take(b); return this.start(id, mv, opp, M); };
      if (!inAir && this.skill(pad, opp, M, minRank)) return true;
      return pick('kick', inAir ? 'akick' : this.low ? 'sweep' : 'kick') || pick('punch', inAir ? 'apunch' : this.low ? 'cpunch' : 'punch');
    }
    // 絕招：按下拳或腳的時候，前面的方向有沒有湊成指令。late＝普通拳腳剛出手，方向晚一點點才到，改出絕招
    skill(pad, opp, M, minRank, late = false) {
      if (this.hush > 0) return false;                          // 被「噓」：只剩普通的拳腳
      for (const [b, s] of [['punch', 'P'], ['kick', 'K']]) {
        if (!pad.has(b) && !(late && pad.late(b))) continue;
        for (const cmd of pad.commands(b, this.dir)) {
          const id = cmd + s, mv = this.c.moves[id]; if (!mv || mv.rank <= minRank) continue;
          if (mv.shot && mv.rank < 4 && M.shots.some(q => q.side === this.side && q.mv.rank < 4)) continue;   // 自己的飛行道具還在場上，不能再丟
          const cost = KAO.cost(mv); if (this.energy < cost) { pad.drop(b, this.dir, cmd); M.emit('nope', this); continue; }
          pad.used(); this.energy -= cost; if (mv.rank > 3) M.emit('super', this); return this.start(id, mv, opp, M);
        }
      }
      return false;
    }
    start(id, mv, opp, M) {
      this.go('attack'); this.moveId = id; this.move = mv; this.touched = false; this.from = this.pose; if (!mv.air) this.vx = 0; else this.airUsed = true;
      if (mv.inv) this.inv = mv.inv;
      // 瞄準：手腳對準對手的胸口，大人打小孩、小孩打大人都打得到；角度有上限，跳太高還是打不到
      this.aimAt(mv.pose[1], mv.limb, opp); M.emit(mv.rank > 2 ? 'cast' : 'swing', this, { mv }); return true;
    }
    aimAt(pose, limb, opp) {
      this.aim = 0; const hit = this.c.poses[pose];
      if (hit.aim && limb) {
        const k = KAO.skeleton(this.m, hit, this.x, this.y, this.dir), o = k[limb][0], tx = (opp.k.head.x + opp.k.hip.x) / 2, ty = lerp(opp.k.head.y, opp.k.hip.y, 0.45);
        this.aim = clamp(90 - Math.atan2(ty - o.y, Math.max(30, Math.abs(tx - o.x))) * 180 / Math.PI - hit[limb + '1'], -42, 24) / hit.aim;
      }
    }
    moving(pad, opp, M) {
      const mv = this.move, end = mv.s + mv.a + mv.r;
      if (mv.rank < 3 && !mv.air && !this.touched && this.t <= 5 && this.skill(pad, opp, M, 2, true)) return;
      if (this.touched && !this.air && this.t <= mv.s + mv.a + 9 && this.attack(pad, opp, M, mv.rank)) return;
      if (this.t === mv.s) {
        if (mv.vx) this.vx = mv.vx * this.dir;
        if (mv.vy) { this.vy = -mv.vy; this.y = -0.01; }
      }
      if (mv.shot && this.t === mv.s + (mv.shot.at || 0)) M.shoot(this, mv, opp);
      if (this.t > mv.s + mv.a && !this.air) this.vx *= 0.7;
      mv.onFrame?.(this, opp, M);                              // 特別的招式可以自己接手（見 docs/architecture.md）
      if (this.t >= end) { this.aim = 0; this.move = null; if (this.air) { this.lag = mv.lag || 5; this.airUsed = true; this.go('jump'); } else this.go(mv.low && this.low ? 'crouch' : 'idle'); }
    }
    get active() { const v = this.move; return this.state === 'attack' && !!v.limb && !this.touched && this.t >= v.s && this.t < v.s + v.a; }
    // 打人的範圍：出招的那隻手或腳，粗細跟畫出來的一樣；body 的招式是整個人撞上去
    hitShape() { const l = this.k[this.move.limb]; const mv = this.move; if (mv.shape) return mv.shape(this); if (mv.body) return { a: this.k.hip, b: l[2], r: this.m.half }; if (mv.reach) { const d = Math.hypot(l[2].x - l[1].x, l[2].y - l[1].y), q = mv.reach * this.m.H / d; return { a: l[1], b: { x: l[2].x + (l[2].x - l[1].x) * q, y: l[2].y + (l[2].y - l[1].y) * q }, r: this.m.hand * 1.15 }; }
      return { a: l[1], b: l[2], r: mv.limb === 'lf' ? this.m.foot * 1.5 : this.m.hand * 1.15 }; }
    get face() {
      const s = this.state; if (s === 'attack') { const e = this.move.face; return typeof e === 'function' ? e(this.t) : e || 'attack'; }
      if (s === 'dodge') return 'focus'; return s === 'hurt' || s === 'knock' || s === 'down' ? 'hurt' : s === 'win' ? 'win' : 'normal';
    }
    canGuard(mv) { return !this.pause && this.back && !this.air && (this.free || this.state === 'guard') && !(mv.level === 'low' && !this.low) && !(mv.level === 'high' && this.low); }

    physics(M) {
      this.x += this.vx;
      if (this.air) {
        this.y += this.vy; this.vy += KAO.GRAVITY;
        if (this.y >= 0) {
          this.y = 0; this.vy = 0; M.emit('land', this);
          if (this.state === 'knock') { this.go('down'); this.vx *= 0.4; M.emit('fall', this); }
          else if (this.state === 'win') this.vx = 0;
          else { this.lag = this.state === 'attack' ? this.move.lag || 5 : this.lag || 4; this.move = null; this.aim = 0; this.vx = 0; this.go('land'); }
        }
      } else if (!this.free && this.state !== 'attack') { this.vx *= 0.82; if (this.state !== 'land') this.lag = 0; }
      this.x = clamp(this.x, 60, KAO.STAGE - 60);
    }
    // 這一格的姿勢。出招照格數走；其他狀態往目標姿勢靠過去
    posing(M) {
      const P = this.c.poses, s = this.state, V = this.spring; let to, k = 0.3, soft = true;
      if (s === 'attack') {                                       // 蓄力（慢進）→ 出手（越來越快）→ 停住、回彈一點 → 慢慢收回
        const mv = this.move, w = Math.ceil(mv.s * 0.6), t = this.t, hold = mv.s + mv.a + 2, a = P[mv.pose[0]], b = P[mv.pose[1]], from = this.from;
        if (t <= w) this.pose = mixPose(from, a, 1 - (1 - t / w) ** 2); else if (t <= mv.s) this.pose = mixPose(a, b, ((t - w) / (mv.s - w)) ** 1.5);
        else if (t <= hold) { this.pose = { ...b }; const q = Math.exp(-(t - mv.s) * 0.5) * Math.sin((t - mv.s) * 1.1); this.pose.lean += q * 7; this.pose.head -= q * 8; }
        else this.pose = mixPose(b, mv.air ? P.fall : mv.low ? P.crouch : KAO.idlePose(P, 0), ease(clamp((t - hold) / (mv.r - 2), 0, 1)));
        for (const i in V) V[i] = 0; return;
      }
      if (s === 'idle' && M.phase === 'intro' && P.intro && M.t > 14 && M.t < 84) { to = P.intro; k = 0.16; }
      else if (s === 'idle') to = this.alert ? P.guard : KAO.idlePose(P, this.t);
      else if (s === 'walk') { this.walk += this.vx * this.dir / (KAO.STRIDE * (this.m.thigh + this.m.shin)); to = KAO.walkPose(this.walk, this.vx * this.dir < 0); k = Math.min(1, 0.3 + this.t * 0.09); }
      else if (s === 'crouch') to = this.alert ? P.cguard : P.crouch;
      else if (s === 'jump') { to = mixPose(P.jump, P.fall, clamp((this.vy + 6) / 12, 0, 1)); k = 0.24; }
      else if (s === 'guard') { to = this.low ? P.cguard : P.guard; k = 0.6; }
      else if (s === 'hurt') { to = this.t > this.stun * 0.6 ? KAO.idlePose(P, 0) : this.gut ? P.gut : P.hurt; k = this.t > this.stun * 0.6 ? 0.2 : 0.5; }
      else { to = P[s]; k = s === 'getup' ? Math.min(0.3, 0.035 * this.t) : s === 'win' ? 0.13 : s === 'land' ? 0.45 : 0.22; soft = s !== 'down' && s !== 'knock'; }
      const o = { ...this.pose };
      for (const i of REST) o[i] += (to[i] - o[i]) * k;
      // 上半身像有彈性：手比身體慢一點到、到了會微微晃一下
      for (const i of [...BODY, ...ARM]) { if (!soft) { o[i] += (to[i] - o[i]) * k; V[i] = 0; continue; } const arm = ARM.includes(i); V[i] = ((V[i] || 0) + (to[i] - o[i]) * k * (arm ? 0.5 : 0.62)) * (arm ? 0.64 : 0.58); o[i] += V[i]; }
      o.af2 = Math.max(o.af2, o.af1); if (o.cross < 0.5 && to.cross < 0.5) o.ab2 = Math.max(o.ab2, o.ab1);
      this.pose = mixPose(o, o, 0);
    }
    // 小動態：跳起來拉長、落地壓扁、頭慢半拍。只影響畫面，不影響判定
    flex() {
      const air = this.y < 0 && this.state !== 'knock'; if (this.wasAir && !(this.y < 0)) this.sv = -0.075; this.wasAir = this.y < 0;
      this.sv = (this.sv + ((air ? 1 + clamp(Math.abs(this.vy) * 0.005, 0, 0.07) : 1) - this.sq) * 0.24) * 0.72; this.sq += this.sv;
      const v = clamp(-(this.x - this.lx) * this.dir * 0.9, -7, 7); this.lx = this.x; this.hv = (this.hv + (v - this.hl) * 0.16) * 0.7; this.hl += this.hv;
    }
  };
}
