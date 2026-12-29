'use strict';
// 有自己一套玩法的妖怪（行為寫在這裡，圖在 beasts4.js、beasts5.js）。
// 赤焰谷 爆竹鼠、寒霜嶺 雪獾、荒墳坡 紙人、蜃氣沙漠 沙狐賊：寫在後半段。千機城：機關都可以反過來利用
//   木人：從背後打它的發條鑰匙，發條倒轉，幾秒內幫你撞別的機關、也壓得動重踩板；再打它就換方向走
//   機關弩：打一下轉四分之一圈，馬上往新的方向射一箭；箭會傷到別的妖怪，也射得開機關開關
//   滾輪：順著打的方向滾出去，一路輾過妖怪，撞到牆才受傷
//   拼裝兵：頭、身體、腳分開亂跑，過一會兒湊起來變成一隻；打散了只要還有兩塊就會再組起來
//   銅哨兵：背對著人敲三下銅鑼再回頭，回頭的時候看到有人在動就射
// game.js 接的地方：run（每一格的行為）、hit（被打到）、down（被打倒）、bolt（弩箭飛行）、tame（碰到不會受傷）、weight（踩得動重踩板）、moved
(function () {
  const F = G.foes = {}, DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]], NEXT = { 0: 2, 2: 1, 1: 3, 3: 0 }; let K = null;
  const S = () => G.st, P = () => S().p, once = (k, s, t) => { if (!S().flags[k]) { S().flags[k] = true; K.toast(s, t || 2.8); } };
  const dirTo = (x, y) => Math.abs(x) > Math.abs(y) ? (x < 0 ? 2 : 3) : (y < 0 ? 1 : 0), len = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = (v, m) => Math.floor(v / 16) * 16 + m;
  F.init = k => { K = k; };
  const kept = e => !!e.keep && !(typeof e.keep === 'string' && S().flags[e.keep]); // 謎題用的：打不壞；keep 寫旗標名的話，解開以後就跟一般的一樣
  // 被打的時候從哪一邊來：b 是打過來的位置
  const from = (e, x, y) => [x == null ? P().x : x, y == null ? P().y : y];
  const HARD = { gbolt: 1, roll: 1, ally: 1, bomb: 1, thunder: 1 }; // 弩箭、滾輪、倒轉的木人、爆炸、雷：機關怕的
  const others = (e, r, f) => S().ents.filter(o => o !== e && o.enemy && !o.dead && !o.under && !o.ghost && !o.boss && !o.dying && !o.corpse && !(o.type === 'turret' && !o.up) && !(o.state === 'ally') && len(o.x - e.x, o.y - e.y) < r && (!f || f(o)));
  const kill = e => { e.dead = true; K.countKill(e); K.fall_(e); K.fx(e.x, e.y - 10, 'bloom', 0.7); K.drop(e.x, e.y, true); K.snd('defeat'); };
  F.tame = e => e.state === 'ally' || !!e.shove || e.type === 'gongman' || (e.type === 'kitbot' && e.state !== 'walk') || (e.type === 'kitpart' && e.air > 0)
    || e.type === 'snowroll' || e.type === 'paperdoll' || e.type === 'sandfox' || (e.type === 'popmouse' && (e.lit || e.wet > 0)) || (e.type === 'snowbadger' && e.state === 'lost'); // 雪球、紙人自己算；沙狐賊不傷人
  F.weight = pl => S().ents.some(o => o.type === 'puppet' && o.state === 'ally' && Math.abs(o.x - pl.x) < 8 && Math.abs(o.y - pl.y) < 8);

  // ───── 木人 ─────
  function puppet(e, dt, dist, dx, dy) {
    e.st += dt; const D = DIRS[e.face];
    if (e.state === 'walk') {
      if (!K.moveB(e, D[0] * 26 * dt, D[1] * 26 * dt) || (e.turn -= dt) <= 0) { e.face = Math.floor(Math.random() * 4); e.turn = 1 + Math.random() * 2; }
      const al = Math.abs(dx) < 8 ? (dy > 0 ? 0 : 1) : Math.abs(dy) < 8 ? (dx > 0 ? 3 : 2) : -1;
      if (al >= 0 && dist < 110 && e.st > 0.8) { e.face = al; e.state = 'wind'; e.st = 0; K.snd('ratchet'); }
    } else if (e.state === 'wind') { if (e.st >= 0.45) { e.state = 'dash'; e.st = 0; } }
    else if (e.state === 'dash') { const hit = !K.moveB(e, D[0] * 120 * dt, D[1] * 120 * dt); if (hit || e.st > 0.8) { e.state = 'dizzy'; e.st = 0; if (hit) { K.fx(e.x + D[0] * 8, e.y - 8, 'spark'); K.snd('bonk', 1, 0.6); } } }
    else if (e.state === 'dizzy') { if (e.st >= 1.1) { e.state = 'walk'; e.st = 0; } } // 衝完頭昏一下：繞到背後的好機會
    else if (e.state === 'ally') ally(e, dt, D);
    else if (e.state === 'rest' && e.st >= 3) { e.x = e.hx; e.y = e.hy; e.state = 'walk'; e.st = 0; e.under = false; K.fx(e.x, e.y - 8, 'puff'); K.snd('clack', 0.9, 0.5); } // 謎題用的：散架以後在原位再組好
  }
  function ally(e, dt, D) {
    e.life -= dt; e.cd2 = Math.max(0, (e.cd2 || 0) - dt); if (Math.random() < dt * 5) K.fx(e.x - D[0] * 7, e.y - 12, 'spark', 0.25);
    if (e.life <= 0) {
      K.snd('clatter'); K.fx(e.x, e.y - 8, 'puff');
      if (kept(e)) { e.state = 'rest'; e.st = 0; e.under = true; } else kill(e);
      return;
    }
    let go = null; if (!kept(e)) { // 找最近的機關撞過去（木甲將軍也算）
      if (e.foe && (e.foe.dead || e.foe.under || e.foe.state === 'ally' || len(e.foe.x - e.x, e.foe.y - e.y) > 150)) e.foe = null;
      e.skip = Math.max(0, (e.skip || 0) - dt);
      if (!e.foe && !e.skip) e.foe = S().ents.filter(o => o !== e && o.mech && o.enemy && !o.dead && !o.under && o.state !== 'ally' || (o.boss && o.kind === 'mecha' && !o.dead && !o.dying && !o.under)).map(o => [len(o.x - e.x, o.y - e.y), o]).filter(q => q[0] < 110).sort((a, b) => a[0] - b[0]).map(q => q[1])[0] || null;
      go = e.foe;
    }
    if (go) {
      const x = go.x - e.x, y = go.y - e.y, d = len(x, y) || 1; e.face = dirTo(x, y);
      if (d < (go.boss ? 24 : 15)) { if (!e.cd2) { e.cd2 = 0.5; K.damage(go, 2, e.x, e.y, 'ally'); e.kvx = -x / d * 90; e.kvy = -y / d * 90; e.kt = 0.12; K.snd('bonk', 1.1, 0.7); } return; }
      const x0 = e.x, y0 = e.y; K.moveB(e, x / d * 72 * dt, y / d * 72 * dt); e.stuck = len(e.x - x0, e.y - y0) < 20 * dt ? (e.stuck || 0) + dt : 0;
      if (e.stuck > 0.5) { e.stuck = 0; e.foe = null; e.skip = 1.2; e.face = Math.floor(Math.random() * 4); } // 中間隔著牆：先往別的方向走走看
      return;
    }
    // 沒有目標：照著面向直直走，靠到格子的正中間；碰到牆就原地踏步，等人再打一下
    if (D[0]) { const c = near(e.y - 1, 14) - e.y; if (Math.abs(c) > 0.3) K.moveB(e, 0, Math.sign(c) * Math.min(Math.abs(c), 30 * dt)); } else { const c = near(e.x, 8) - e.x; if (Math.abs(c) > 0.3) K.moveB(e, Math.sign(c) * Math.min(Math.abs(c), 30 * dt), 0); }
    if (!K.moveB(e, D[0] * 52 * dt, D[1] * 52 * dt)) { e.stuck = (e.stuck || 0) + dt; if (!kept(e) && e.stuck > 0.3) { e.stuck = 0; e.face = Math.floor(Math.random() * 4); } }
  }
  function puppetHit(e, n, x, y, src) {
    if (HARD[src]) return e.state === 'ally' ? true : kept(e) ? tink(e) : null;
    const u = e.x - x, v = e.y - y, d = len(u, v) || 1, D = DIRS[e.face];
    if (e.state === 'ally') { e.face = dirTo(u, v); e.foe = null; e.skip = 0.7; e.stuck = 0; e.flash = 0.18; K.snd('clack', 1.2, 0.8); K.fx(e.x, e.y - 10, 'spark', 0.3); return true; }
    if (src === 'ring' || (u * D[0] + v * D[1]) / d < 0.6) return kept(e) ? tink(e) : null; // 正面、側面打：照常受傷
    e.state = 'ally'; e.st = 0; e.life = kept(e) ? 14 : 8; e.foe = null; e.skip = 0; e.cd2 = 0; e.stuck = 0; e.flash = 0.18; e.kt = 0; if (e.jam) e.jam = 0;
    K.snd('ratchet', 1.25); K.snd('clack', 1.5, 0.7, 0.12); K.fx(e.x - D[0] * 7, e.y - 12, 'hitring', 0.4); K.hitStop(0.05);
    once('pphint', '發條倒著轉了！木人改站在你這邊！', 3.2);
    return true;
  }
  const tink = e => { e.flash = 0.18; K.fx(e.x, e.y - 10, 'spark', 0.3); K.snd('clang', 1.2, 0.6); return true; };

  // ───── 機關弩 ─────
  function xbow(e, dt, dist, dx, dy, add) {
    e.cd -= dt; const D = DIRS[e.face];
    if (e.aim > 0) {
      e.aim -= dt;
      if (e.aim <= 0) { add.push({ type: 'shot', kind: 'gbolt', own: e, x: e.x + D[0] * 10, y: e.y - 8 + D[1] * 10, vx: D[0] * 160, vy: D[1] * 160, life: 2.4, t: 0 }); K.snd('arrow', 0.8, 1.2); e.cd = 1.4; e.turned = false; }
      return;
    }
    const along = dx * D[0] + dy * D[1], side = Math.abs(dx * D[1] - dy * D[0]);
    if (along > 0 && along < 170 && side < 9 && e.cd <= 0) { e.aim = 0.45; K.snd('ratchet', 0.9); }
    else if (e.cd <= -0.6 && !e.hold) { e.face = NEXT[e.face]; e.cd = 0.4; K.snd('clack', 1.4, 0.3); }
  }
  function xbowHit(e, n, src) {
    if (HARD[src] || src === 'ring') return kept(e) ? tink(e) : null;
    e.face = NEXT[e.face]; e.aim = 0.4; e.turned = true; K.snd('clack', 1.1, 0.9); once('xbhint', '機關弩被打得轉了方向！');
    if (kept(e)) return tink(e);
    if (e.steel) once('sthint', '這把弩是鋼打的，刀棍只刮得出一點痕跡……', 2.6);
    return e.steel ? n * 0.34 : null; // 鋼弩：刀棍只刮得掉一點點，借另一把弩的箭才射得壞
  }
  // 弩箭：打得到開關、傷得到別的妖怪（回傳 true＝這支箭用掉了）
  F.bolt = e => {
    const q = K.aimTile(e.x, e.y, e.vx, (c, x, y) => K.isSw(x, y)); if (q) { K.fx(e.x, e.y, 'spark'); K.hitSwitch(q[0], q[1]); return true; }
    for (const o of S().ents) {
      if (!o.enemy || o.dead || o === e.own || o.under || o.ghost || o.boss || o.dying || o.corpse || o.flash > 0 || (o.type === 'turret' && !o.up) || !K.reach(o, e.x, e.y, 7)) continue;
      if (o.state === 'ally') return false; if (o.shove) { K.fx(e.x, e.y, 'spark'); return true; }
      K.damage(o, 3, e.x - e.vx, e.y - e.vy, 'gbolt'); return true;
    }
    return false;
  };

  // ───── 滾輪 ─────
  function roller(e, dt) {
    if (e.shove) {
      const s = e.shove, q = 205 * dt; e.spin += dt * 30; s.t += dt; if (Math.random() < dt * 14) K.fx(e.x - s.x * 8, e.y - 2, 'puff', 0.3);
      for (const o of others(e, 16, o => !s.hits.includes(o))) { s.hits.push(o); K.damage(o, 3, e.x, e.y, 'roll'); S().quake = Math.max(S().quake || 0, 0.12); }
      if (K.moveB(e, s.x * q, s.y * q) && s.t < 3) return;
      const w = K.aimTile(e.x + s.x * 12, e.y - 6 + s.y * 12, s.x, (c, x, y) => K.isSw(x, y)); if (w) K.hitSwitch(w[0], w[1]);
      e.shove = null; e.axis = s.x ? 'h' : 'v'; e.v = -(s.x || s.y); e.hp--; e.flash = 0.2; K.fx(e.x + s.x * 8, e.y - 8, 'spark'); K.fx(e.x, e.y - 6, 'rubble'); K.snd('clang', 0.7); S().quake = Math.max(S().quake || 0, 0.15); if (e.hp <= 0) kill(e);
      return;
    }
    e.spin += dt * 10; if (!K.moveB(e, e.axis === 'h' ? e.v * 70 * dt : 0, e.axis === 'v' ? e.v * 70 * dt : 0)) e.v = -e.v;
  }
  function rollerHit(e, x, y, src) {
    if (HARD[src] || src === 'ring') return e.shove && src !== 'ring' ? true : null;
    const D = DIRS[dirTo(e.x - x, e.y - y)]; e.shove = { x: D[0], y: D[1], t: 0, hits: [] }; e.flash = 0.18; e.jam = 0; K.snd('clang', 0.85); K.snd('drag', 1.3, 0.7, 0.05); K.hitStop(0.05); K.fx(e.x - D[0] * 8, e.y - 8, 'hitring', 0.4);
    once('rlhint', '滾輪順著你打的方向滾出去了！'); return true;
  }

  // ───── 拼裝兵 ─────
  const PV = [58, 44, 76], PHP = [0, 2, 3, 4]; // 頭、身體、腳跑多快；湊到幾塊有多少體力
  const partsOf = e => (e.parts || []).filter(o => !o.dead);
  function scatter(e, ids, burst) {
    e.state = 'apart'; e.st = 0; e.under = true; e.wait = 2.6 + Math.random() * 0.8;
    e.parts = ids.map((k, i) => { const a = i / ids.length * 6.283 + Math.random() * 1.2, o = { type: 'kitpart', part: k, own: e, x: e.x, y: e.y, hp: 1, enemy: true, mech: true, minion: true, flash: burst ? 0.28 : 0, kt: burst ? 0.22 : 0.1, kvx: Math.cos(a) * 130, kvy: Math.sin(a) * 100, t: Math.random() * 3, wt: 0, wx: 0, wy: 0, air: 0, room: e.room, bounds: e.bounds }; S().ents.push(o); return o; });
  }
  function kitbot(e, dt, dist, dx, dy, add) {
    const L = partsOf(e); e.st += dt;
    if (!e.parts && e.state !== 'walk') { scatter(e, [0, 1, 2]); return; }
    if (e.state === 'apart') {
      if (!L.length) { e.dead = true; K.countKill(e); K.drop(e.lx == null ? e.x : e.lx, e.ly == null ? e.y : e.ly, true); K.snd('defeat'); return; }
      const b = L.find(o => o.part === 1) || L.find(o => o.part === 2) || L[0]; e.x = b.x; e.y = b.y;
      if (L.length > 1 && e.st >= e.wait) { e.state = 'call'; e.st = 0; e.base = b; b.hold = true; if (dist < 190) K.snd('ratchet', 0.8); } // 一塊站住、抖一抖，其他的跳過來
      return;
    }
    if (e.state === 'call') {
      if (e.base.dead || L.length < 2) { L.forEach(o => { o.hold = false; o.jump = null; o.air = 0; }); e.state = 'apart'; e.st = 0; e.wait = 2.2; return; }
      if (e.st >= 0.55) for (const o of L) if (o !== e.base && !o.jump) { o.jump = { x: o.x, y: o.y, t: 0 }; if (dist < 190) K.snd('hop', 1.2, 0.5); }
      if (e.st < 1.05) return;
      const ids = L.map(o => o.part).sort(); L.forEach(o => { o.dead = true; }); e.x = e.base.x; e.y = e.base.y; e.ids = ids; e.parts = []; e.under = false; e.state = 'walk'; e.st = 0; e.hp = PHP[ids.length]; e.flash = 0; e.cd = 0.8; e.wt = 0; K.fx(e.x, e.y - 12, 'puff'); K.fx(e.x, e.y - 14, 'spark'); if (dist > 190) return; K.snd('clatter', 1.2); K.snd('clang', 0.8, 0.6, 0.1); S().quake = Math.max(S().quake || 0, 0.12);
      if (dist < 130) once('kbhint', '零件湊成了拼裝兵！要趁散開的時候打！', 3); return;
    }
    const has = k => e.ids.includes(k); e.cd -= dt;
    if (e.state === 'walk') { // 沒有頭就看不到路，到處亂走；沒有腳就走得慢
      const v = has(2) ? 30 : 15; let x = dx, y = dy;
      if (!has(0) || dist > 160) { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.wx = Math.cos(a); e.wy = Math.sin(a); e.wt = 0.8 + Math.random(); } x = e.wx; y = e.wy; }
      const d = len(x, y) || 1; if (!K.moveB(e, x / d * v * dt, y / d * v * dt)) e.wt = 0;
      if (dist < 44 && e.cd <= 0) { e.state = 'raise'; e.st = 0; K.snd('inhale', 0.8, 0.5); }
    } else if (e.state === 'raise') { if (e.st >= 0.6) { e.state = 'slam'; e.st = 0; add.push({ type: 'wave', x: e.x, y: e.y, t: 0, r0: 8, v: 105, max: 44, hit: false }); K.fx(e.x, e.y - 2, 'puff'); K.snd('thud', 0.8, 1.2); S().quake = Math.max(S().quake || 0, 0.2); } }
    else if (e.state === 'slam' && e.st >= 0.9) { e.state = 'walk'; e.st = 0; e.cd = 1.4; }
  }
  function kitpart(e, dt, dist, dx, dy) {
    if (!e.own || e.own.dead) { e.dead = true; return; }
    if (e.jump) { const j = e.jump, b = e.own.base; j.t += dt; const k = Math.min(1, j.t / 0.45); e.x = j.x + (b.x - j.x) * k; e.y = j.y + (b.y - j.y) * k; e.air = Math.sin(k * Math.PI) * 18 + k * (e.part === 0 ? 14 : 6); return; }
    if (e.hold) return;
    e.wt -= dt; if (e.wt <= 0) { e.wt = 0.35 + Math.random() * 0.5; const a = dist < 74 ? Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 1.5 : Math.random() * 6.283; e.wx = Math.cos(a); e.wy = Math.sin(a); }
    const v = PV[e.part] * (partsOf(e.own).length === 1 ? 0.8 : 1); if (!K.moveB(e, e.wx * v * dt, e.wy * v * dt)) e.wt = Math.min(e.wt, 0.06);
  }

  // ───── 銅哨兵 ─────
  const SEE = 138, sees = e => { const p = P(), x = p.x - e.x, y = p.y - e.y, d = len(x, y); if (p.cloak > 0 || d > SEE) return false; for (let k = 8; k < d; k += 5) if (K.shotBlocked(e.x + x * k / d, e.y - 7 + y * k / d)) return false; return true; };
  function gongman(e, dt, dist, dx, dy, add) {
    e.st += dt;
    if (e.state === 'beat') { // 背對著人敲鑼：打得到
      if (dist < 200) e.face = dirTo(dx, dy) ^ 1;
      if (dist > SEE + 24) e.met = false; else if (!e.met) { e.met = true; e.beats = Math.min(e.beats, 1); e.st = 0; } // 有人剛走進來：敲一下就回頭，不能一口氣衝過去
      if (e.beats > 0) { if (e.st >= e.gap) { e.st = 0; e.beats--; e.gap = 0.34 + Math.random() * 0.2; if (dist < 190) K.snd('gong', 1.5, 0.6); } }
      else if (e.st >= 0.36) { e.state = 'turn'; e.st = 0; if (dist < 190) K.snd('ratchet', 1.3, 0.8); }
    } else if (e.state === 'turn') { if (e.st >= 0.3) { e.state = 'watch'; e.st = 0; e.face = dirTo(dx, dy); if (dist < 190) K.snd('clack', 0.8); } }
    else if (e.state === 'watch') {
      e.face = dirTo(dx, dy); e.see = sees(e);
      if (e.see && e.st > 0.14 && K.moving()) { e.state = 'shoot'; e.st = 0; e.n = 0; K.snd('clack', 1.8); once('gmhint', '銅哨兵回頭時，看到有東西在動就射！', 3); }
      else if (e.st >= 1.3) back(e);
    } else if (e.state === 'shoot') {
      const d = len(dx, dy) || 1; e.face = dirTo(dx, dy);
      if (e.n < 3 && e.st >= 0.2 + e.n * 0.2) { e.n++; add.push({ type: 'shot', kind: 'gbolt', pain: 2, own: e, x: e.x + dx / d * 9, y: e.y - 12 + dy / d * 9, vx: dx / d * 215, vy: (dy + 5) / d * 215, life: 1.1, t: 0 }); K.snd('arrow', 1.1, 0.9); }
      if (e.st >= 0.95) back(e);
    }
  }
  const back = e => { e.state = 'beat'; e.st = 0; e.beats = 3; e.gap = 0.4; e.see = false; };
  function gongHit(e, src) {
    if (HARD[src] || src === 'ring') return null;
    if (e.state !== 'beat') { K.fx(e.x, e.y - 12, 'spark', 0.3); K.snd('clang'); e.flash = 0.16; return true; } // 正面是一整塊銅
    if (e.beats > 0) e.beats--; e.st = 0; return null;
  }

  // ───── 爆竹鼠（赤焰谷）：打一下點著引線飛出去，炸到別的妖怪、裂石；自己也會點著了追過來。水龍珠澆熄 ─────
  const BANG = { bomb: 1, thunder: 1, flame: 1, gbolt: 1 }; // 火和爆炸：馬上引爆（一隻接一隻）
  const light = (e, sec) => { if (!e.lit) { K.snd('fuse', 1, 1); e.lit = true; } e.fuse = sec; };
  function popmouse(e, dt, dist, dx, dy) {
    e.st += dt; e.cd -= dt;
    if (e.wet > 0) { e.wet -= dt; stroll(e, dt, 16); return; } // 引線濕了：垂頭喪氣地走，打得死、不會炸
    if (e.lit) { e.fuse -= dt; if (e.fuse <= 0) { blow(e); return; } }
    if (e.fly) { // 被打飛：越滑越慢，碰到妖怪馬上炸、碰到牆停住
      const s = e.fly, q = s.v * dt; s.v -= 260 * dt; e.spin = (e.spin || 0) + dt * 14;
      if (others(e, 14, o => o.type !== 'popmouse' || !o.fly).length) { blow(e); return; }
      if (s.v < 25 || !K.moveB(e, s.x * q, s.y * q)) { if (s.v >= 25) { K.snd('bonk', 1.2, 0.6); K.fx(e.x + s.x * 7, e.y - 7, 'spark', 0.3); e.fuse = Math.min(e.fuse, 0.4); } e.fly = null; }
      return;
    }
    const d = dist || 1;
    if (e.lit) { if (!e.mine && dist < 200) K.moveB(e, dx / d * 60 * dt, dy / d * 60 * dt); return; } // 自己點著了：直直追過來；被打飛的摔昏了，留在原地等爆炸
    if (dist < 60 && e.cd <= 0) { light(e, 2); e.self = true; K.snd('squeak', 1.1); K.fx(e.x, e.y - 16, 'spark', 0.3); return; }
    if (dist < 130) { e.wt -= dt; if (e.wt <= 0) { const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.8; e.wx = Math.cos(a); e.wy = Math.sin(a); e.wt = 0.25 + Math.random() * 0.3; e.go = Math.random() < 0.72; } if (e.go) K.moveB(e, e.wx * 50 * dt, e.wy * 50 * dt); } // 跑跑停停地靠過來
    else stroll(e, dt, 26);
  }
  const stroll = (e, dt, v) => { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.283; e.go = Math.random() < 0.65; e.wx = Math.cos(a); e.wy = Math.sin(a); e.wt = 0.6 + Math.random() * 1.2; } if (e.go && !K.moveB(e, e.wx * v * dt, e.wy * v * dt)) e.wt = Math.min(e.wt, 0.05); };
  function blow(e) { if (e.dead) return; e.dead = true; K.countKill(e); K.explode(e.x, e.y - 5); if (e.mine) K.drop(e.x, e.y, true); }
  function popHit(e, x, y, src) {
    if (src === 'bolt' || src === 'iceShot' || src === 'pureShot') { if (e.lit) once('pmhint2', '引線澆熄了！爆竹鼠垂頭喪氣……', 2.6); e.lit = false; e.fly = null; e.wet = 5; K.snd('steam', 1.3, 0.7); K.fx(e.x, e.y - 14, 'steam'); return 0; }
    if (BANG[src]) { e.wet = 0; e.mine = true; light(e, Math.min(e.lit ? e.fuse : 9, 0.1 + Math.random() * 0.14)); return true; }
    if (e.wet > 0) return null;
    const u = e.x - x, v = e.y - y, d = len(u, v) || 1; e.fly = { x: u / d, y: v / d, v: 200 }; light(e, !e.lit ? 0.95 : e.mine ? e.fuse : clamp(e.fuse, 0.45, 0.95)); e.mine = true; e.flash = 0.16; e.kt = 0;
    K.snd('bonk', 1.3, 0.9); K.snd('squeak', 1.3, 0.8, 0.04); K.fx(e.x, e.y - 8, 'hitring', 0.35); K.hitStop(0.05); once('pmhint', '引線點著了！把牠打到別的妖怪那邊去！', 3);
    return true;
  }

  // ───── 雪獾（寒霜嶺）：推著雪球走，越滾越大再放出去。趁小打碎；大的打回去，會輾過牠自己 ─────
  const kick = (b, x, y, v, mine) => { b.roll = { x, y, v, t: 0, hits: [] }; b.mine = mine; };
  function snowbadger(e, dt, dist, dx, dy) {
    e.st += dt; e.cd -= dt; const D = DIRS[e.face], b = e.ball;
    if (e.state === 'walk') {
      if (dist < 150 && e.cd <= 0) {
        e.face = dirTo(dx, dy); const F1 = DIRS[e.face], o = { type: 'snowroll', own: e, x: e.x + F1[0] * 13, y: e.y + F1[1] * 11, r: 4, hp: 1, enemy: true, trick: true, minion: true, flash: 0, kt: 0, kvx: 0, kvy: 0, t: 0, spin: 0, room: e.room, bounds: e.bounds };
        if (K.canStand(o, o.x, o.y) && inB(o)) { S().ents.push(o); e.ball = o; e.state = 'push'; e.st = 0; K.snd('puff', 0.8); } else e.cd = 0.5;
      } else if (dist < 150 && dist > 60) K.moveB(e, dx / dist * 20 * dt, dy / dist * 20 * dt); else stroll(e, dt, 18);
    } else if (e.state === 'push') {
      if (!b || b.dead || b.roll) { startle(e); return; }
      b.r = Math.min(12, b.r + 3.1 * dt); b.spin += dt * 6; const v = 30, side = D[0] ? Math.sign(dy) * Math.min(1, Math.abs(dy) / 6) : Math.sign(dx) * Math.min(1, Math.abs(dx) / 6), sx = D[0] ? 0 : side * 17 * dt, sy = D[0] ? side * 17 * dt : 0;
      if (Math.random() < dt * 5) K.fx(b.x, b.y - 1, 'puff', 0.3);
      const ok = K.moveB(b, D[0] * v * dt, D[1] * v * dt); if (sx || sy) K.moveB(b, sx, sy); // 一邊推一邊對準
      const tx = b.x - D[0] * (b.r + 7), ty = b.y - D[1] * (b.r * 0.7 + 7), l = len(tx - e.x, ty - e.y); if (l > 0.5) K.moveB(e, (tx - e.x) / l * Math.min(l, 55 * dt), (ty - e.y) / l * Math.min(l, 55 * dt));
      const lined = D[0] ? Math.abs(dy) < 12 : Math.abs(dx) < 12;
      if (!ok || e.st > 3.6 || (b.r > 9.4 && lined) || dist > 220) { kick(b, D[0], D[1], 135, false); e.ball = null; e.state = 'rest'; e.st = 0; if (dist < 190) { K.snd('swipe', 0.7, 0.8); K.snd('drag', 1.4, 0.6, 0.05); } }
    } else if (e.state === 'rest') { if (e.st >= 0.9) { e.state = 'walk'; e.st = 0; e.cd = 1.3; } }
    else if (e.state === 'lost' && e.st >= 1.5) { e.state = 'walk'; e.st = 0; e.cd = 0.8; }
  }
  const inB = o => { const b = o.bounds; return !b || (o.x > b[0] && o.x < b[2] && o.y > b[1] && o.y < b[3]); };
  const startle = e => { e.ball = null; e.state = 'lost'; e.st = 0; };
  const splat = (b, hot) => { if (b.dead) return; b.dead = true; K.fx(b.x, b.y - b.r * 0.7, hot ? 'steam' : 'frost'); K.fx(b.x, b.y - b.r * 0.6, 'puff'); if (b.r > 7) { K.fx(b.x - 6, b.y - 3, 'puff'); K.fx(b.x + 6, b.y - 3, 'puff'); } K.snd(hot ? 'steam' : 'puff', hot ? 1.1 : 0.7, 1.4); const o = b.own; if (o && !o.dead && o.ball === b) startle(o); };
  function snowroll(e, dt) {
    const p = P(), s = e.roll; if (!s) { if (!e.own || e.own.dead || e.own.ball !== e) splat(e); }
    if (e.dead) return;
    if (!e.mine && !p.leap && !p.dash && len(p.x - e.x, (p.y - e.y) * 1.2) < e.r + 4) { K.hurt(e.r > 8 ? 2 : 1, e.x, e.y); splat(e); return; }
    if (!s) return;
    const q = s.v * dt; s.t += dt; e.spin += dt * 16; e.r = Math.min(13, e.r + dt * 1.5); if (Math.random() < dt * 14) K.fx(e.x - s.x * e.r, e.y - 2, 'puff', 0.3);
    for (const o of others(e, e.r + 8, o => o.type !== 'snowroll' && !s.hits.includes(o))) { s.hits.push(o); K.damage(o, 3, e.x - s.x * 12, e.y - s.y * 12, 'snow'); S().quake = Math.max(S().quake || 0, 0.12); }
    if (!K.moveB(e, s.x * q, s.y * q) || s.t > 2.6) { if (s.t <= 2.6) { K.snd('thud', 1.1); S().quake = Math.max(S().quake || 0, 0.1); } splat(e); }
  }
  function rollHit(e, x, y, src) {
    if (src === 'flame' || src === 'bomb' || src === 'thunder' || src === 'flare') { splat(e, src === 'flame' || src === 'flare'); return true; }
    if (src === 'iceShot') return 0; if (src === 'snow') return true;
    if (e.r < 7.2) { splat(e); once('sbhint', '趁雪球還小打碎了！雪獾嚇了一跳！', 2.6); return true; }
    const D = DIRS[dirTo(e.x - x, e.y - y)], o = e.own; kick(e, D[0], D[1], 165, true); if (o && o.ball === e) startle(o); e.flash = 0.16;
    K.snd('bonk', 0.8); K.snd('drag', 1.5, 0.7, 0.04); K.hitStop(0.05); K.fx(e.x - D[0] * e.r, e.y - e.r * 0.7, 'hitring', 0.4); once('sbhint2', '雪球滾回去了！', 2); return true;
  }

  // ───── 紙人（荒墳坡）：面對著它就貼成一張薄紙，砍不到；轉過身它就無聲地靠過來。引到身邊再回頭揮 ─────
  const watched = e => { const p = P(), D = DIRS[p.dir], x = e.x - p.x, y = e.y - p.y, d = len(x, y) || 1; return !(p.cloak > 0) && d < 180 && (x * D[0] + y * D[1]) / d > 0.5; }; // 跟揮擊一樣是前方 120 度
  const thin = e => e.state === 'flat';
  function paperdoll(e, dt, dist, dx, dy) {
    e.st += dt; if (e.lite > 0 && (e.lite -= dt) <= 0) { burnUp(e); return; }
    if (e.soak > 0) { e.soak -= dt; return; } // 被水淋濕：軟趴趴的，動不了也變不薄
    const w = watched(e);
    if (e.state === 'flat') { e.un = w ? 0 : e.un + dt; if (e.un > 0.22) { e.state = 'stalk'; e.st = 0; e.seen = 0; } return; }
    if (w) { e.seen += dt; if (e.state === 'raise') e.state = 'stalk'; if (e.seen >= 0.75) { e.state = 'flat'; e.st = 0; e.un = 0; if (dist < 150) K.snd('rustle', 1.2); } return; } // 剛被看到：愣一下，這時候砍得到
    e.seen = 0; const d = dist || 1;
    if (e.state === 'stalk') {
      if (dist > 150) { stroll(e, dt, 12); return; }
      if (dist > 15) K.moveB(e, dx / d * 46 * dt, dy / d * 46 * dt); e.rs = (e.rs || 0) - dt; if (e.rs <= 0) { e.rs = 0.42; K.snd('rustle', 0.9, Math.max(0.25, 1 - dist / 170)); } // 越靠近沙沙聲越大
      if (dist < 19) { e.state = 'raise'; e.st = 0; }
    } else if (e.state === 'raise') { if (e.st >= 0.6) { e.state = 'slap'; e.st = 0; K.snd('swipe', 1.3, 0.7); if (dist < 24 && !P().leap) K.hurt(1, e.x, e.y); } }
    else if (e.state === 'slap' && e.st >= 1) { e.state = 'stalk'; e.st = 0; }
  }
  function burnUp(e) { // 燒起來：旁邊的紙人也跟著燒
    if (e.dead) return; e.dead = true; K.countKill(e); K.fx(e.x, e.y - 8, 'burn'); K.fx(e.x, e.y - 14, 'boom'); K.snd('burn', 1.2); K.drop(e.x, e.y, true);
    for (const o of S().ents) if (o.type === 'paperdoll' && !o.dead && !(o.lite > 0) && len(o.x - e.x, o.y - e.y) < 40) o.lite = 0.3;
  }
  function paperHit(e, src) {
    if (src === 'flame' || src === 'bomb' || src === 'thunder') { burnUp(e); return true; }
    if (src === 'bolt' || src === 'pureShot') { e.soak = 4; e.state = 'stalk'; e.seen = 0; K.fx(e.x, e.y - 10, 'splash'); K.snd('splash', 1.2, 0.7); once('pdhint2', '紙人濕掉了，軟趴趴的！', 2.4); return 0; }
    if (thin(e) && !(e.soak > 0)) { if (!e.tink || S().t - e.tink > 0.3) { e.tink = S().t; K.snd('rustle', 1.4); K.fx(e.x, e.y - 12, 'puff', 0.25); } once('pdhint', '薄得砍不到……轉過身去會怎麼樣？', 3); return true; }
    e.seen = Math.max(0, e.seen - 0.3); return null;
  }

  // ───── 沙狐賊（蜃氣沙漠）：不傷人，摸走一點錢就跑；跑一段要喘一口氣，跑遠了就鑽進沙裡，再從附近冒出來 ─────
  function sandfox(e, dt, dist, dx, dy) {
    e.st += dt; e.cd -= dt; const p = P(), d = dist || 1;
    if (e.state === 'prowl') {
      if (!e.got && p.money > 0 && e.cd <= 0 && dist < 130) { e.state = 'sneak'; e.st = 0; } else if (e.got && dist < 60) bolt(e, dx, dy); else stroll(e, dt, 28);
    } else if (e.state === 'sneak') {
      if (dist > 170 || p.money <= 0) { e.state = 'prowl'; e.st = 0; return; }
      const a = Math.atan2(dy, dx) + Math.sin(e.t * 5) * 0.5 * Math.min(1, dist / 60); if (!K.moveB(e, Math.cos(a) * 66 * dt, Math.sin(a) * 66 * dt)) K.moveB(e, -Math.sin(a) * 50 * dt, Math.cos(a) * 50 * dt);
      if (dist < 12) {
        const n = Math.min(10, p.money); p.money -= n; e.got = n; S().flags.foxLoot = (S().flags.foxLoot || 0) + n; K.snd('coin', 0.8); K.snd('yip', 1, 1, 0.1); K.fx(p.x, p.y - 10, 'spark', 0.3); K.toast('被沙狐賊偷走了 ' + n + ' 兩！', 2.4); bolt(e, dx, dy);
      }
    } else if (e.state === 'run') { // 跑：往外跑，碰到牆就換個方向
      if ((e.wt -= dt) <= 0) { e.wt = 0.3; e.a = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 1; } const v = e.st < 0.35 ? 150 : 104; if (!K.moveB(e, Math.cos(e.a) * v * dt, Math.sin(e.a) * v * dt)) { e.a += 1.2 + Math.random() * 1.6; e.wt = 0.35; }
      if (Math.random() < dt * 12) K.fx(e.x, e.y - 1, 'puff', 0.3);
      if (e.st > 1.3) { e.state = dist > 105 && dist < 9000 && e.got ? 'dig' : 'pant'; e.st = 0; if (e.state === 'dig') { K.fx(e.x, e.y - 2, 'sand'); if (dist < 200) K.snd('sand', 1.2, 0.7); } }
    } else if (e.state === 'pant') { if (e.st >= 1.25) { if (dist < 90) bolt(e, dx, dy); else { e.state = e.got ? 'dig' : 'prowl'; e.st = 0; } } } // 喘氣：追上去打的機會
    else if (e.state === 'dig') { if (e.st >= 0.45) { e.state = 'hide'; e.st = 0; e.under = true; e.wait = 1.6 + Math.random() * 1.2; } }
    else if (e.state === 'hide') {
      if (e.st < e.wait) return; e.st = 0; e.wait = 0.4;
      for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, r = 58 + Math.random() * 36, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, o = { x, y, bounds: e.bounds }; if (K.canStand(e, x, y) && inB(o) && !K.shotBlocked((x + p.x) / 2, (y + p.y) / 2 - 7)) { e.x = x; e.y = y; e.state = 'gloat'; e.under = false; K.fx(x, y - 2, 'sand'); K.snd('sand', 1.3, 0.6); K.snd('yip', 1.15, 0.7, 0.15); return; } } // 主角在走不到的地方：再等一下
    } else if (e.state === 'gloat') { e.face = dx < 0 ? -1 : 1; if (e.st > 0.7 && dist < 42 || e.st > 2.4) bolt(e, dx, dy); } // 坐下來數錢：先愣一下才會跑
  }
  const bolt = (e, dx, dy) => { e.state = 'run'; e.st = 0; e.wt = 0.3; e.a = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 0.8; };
  function foxDown(e) { // 偷過的錢全部還來；每一隻第一次被打倒時，自己藏的 10 兩也掉出來（只有一次，不能拿來刷錢）
    const f = S().flags, k = 'fox_' + e.home, n = f.foxLoot || 0, m = f[k] ? 0 : 10; f[k] = true; f.foxLoot = 0; if (!n && !m) return; P().money += n + m; K.snd('coin'); K.snd('coin', 1.15, 0.8, 0.12);
    for (let i = 0; i < (n && m ? 4 : 2); i++) K.fx(e.x + (i - 1.5) * 5, e.y - 8 - (i % 2) * 4, 'coinfly', 0.5 + i * 0.08);
    K.toast(n && m ? `搶回 ${n} 兩，還多了 ${m} 兩私房錢！` : n ? `搶回了 ${n} 兩！` : `沙狐賊掉了 ${m} 兩私房錢！`, 2.6);
  }

  // ───── 接到 game.js ─────
  const RUN = { puppet, xbow, roller, kitbot, kitpart, gongman, popmouse, snowbadger, snowroll, paperdoll, sandfox };
  F.run = (e, dt, dist, dx, dy, add) => { const f = RUN[e.type]; if (!f) return false; f(e, dt, dist, dx, dy, add); return true; };
  // 被打到：回傳 true＝處理完了（不扣血）、數字＝改成扣這麼多、null＝照常
  F.hit = (e, n, x, y, src) => {
    [x, y] = from(e, x, y);
    if (e.type === 'popmouse') return popHit(e, x, y, src); if (e.type === 'snowroll') return rollHit(e, x, y, src); if (e.type === 'paperdoll') return paperHit(e, src);
    if (e.type === 'sandfox') { if (e.state !== 'run') bolt(e, x - e.x, y - e.y); return null; }
    if (src === 'iceShot') return kept(e) ? 0 : null;
    return e.type === 'puppet' ? puppetHit(e, n, x, y, src) : e.type === 'xbow' ? xbowHit(e, n, src) : e.type === 'roller' ? rollerHit(e, x, y, src) : e.type === 'gongman' ? gongHit(e, src) : e.type === 'kitpart' && e.jump ? null : null;
  };
  // 體力歸零：回傳 true＝自己處理
  F.down = e => {
    if (e.type === 'kitbot') { e.hp = 1; K.fx(e.x, e.y - 12, 'rubble'); K.snd('clatter'); K.hitStop(0.06); scatter(e, e.ids, true); return true; }
    if (e.type === 'kitpart') { e.dead = true; e.own.lx = e.x; e.own.ly = e.y; K.fall_(e); K.fx(e.x, e.y - 6, 'rubble'); K.snd('crumble', 1.4, 0.7); return true; }
    if (e.type === 'sandfox') foxDown(e);
    return false;
  };
  F.make = (d, e) => {
    if (d.type === 'puppet') Object.assign(e, { hp: 3, state: 'walk', st: 0, face: d.face != null ? d.face : Math.floor(Math.random() * 4), turn: 1 + Math.random() * 2, hx: e.x, hy: e.y });
    else if (d.type === 'xbow') Object.assign(e, { hp: d.steel ? 5 : 3, fixed: true, face: d.face != null ? d.face : Math.floor(Math.random() * 4), cd: 1.2 + Math.random(), aim: 0 });
    else if (d.type === 'roller') Object.assign(e, { hp: 2, axis: d.axis || 'h', v: 1, spin: 0 });
    else if (d.type === 'kitbot') Object.assign(e, { hp: 4, state: 'apart', st: 0, under: true, ids: [0, 1, 2], wt: 0, wx: 0, wy: 0, cd: 1 });
    else if (d.type === 'gongman') Object.assign(e, { hp: 5, fixed: true, state: 'beat', st: Math.random() * 0.4, beats: 3, gap: 0.5, face: d.face || 0 });
    else if (d.type === 'popmouse') Object.assign(e, { hp: 1, trick: true, st: 0, cd: 0.8 + Math.random(), wt: 0, wx: 0, wy: 0, lit: false, fuse: 0, wet: 0 });
    else if (d.type === 'snowbadger') Object.assign(e, { hp: 3, trick: true, cold: true, state: 'walk', st: 0, cd: 0.8 + Math.random(), face: 0, wt: 0, wx: 0, wy: 0 });
    else if (d.type === 'paperdoll') Object.assign(e, { hp: 2, trick: true, fixed: true, state: 'stalk', st: 0, seen: 0, un: 0, wt: 0, wx: 0, wy: 0 });
    else if (d.type === 'sandfox') Object.assign(e, { hp: 2, trick: true, state: 'prowl', st: 0, cd: 1, wt: 0, wx: 0, wy: 0, got: 0, home: S().map + '_' + d.x + '_' + d.y });
    else return false;
    e.enemy = true; if (!e.trick) e.mech = true; // trick：不是機關、但也有自己的一套
    if (d.area) e.bounds = [d.area[0] * 16 + 6, d.area[1] * 16 + 8, (d.area[2] + 1) * 16 - 6, (d.area[3] + 1) * 16 - 1]; // 野外的：不走出這個範圍
    return true;
  };
  F.lean = { xbow: 1, roller: 1, gongman: 1, kitbot: 1, popmouse: 1, paperdoll: 1, sandfox: 1 }; // 迷宮後段加的體力不算在這些身上（打它們本來就要多花工夫）
})();
