// 電腦對手：跟人一樣只交出「按了哪些鍵」，不偷看也不作弊。level 0 簡單、1 普通、2 困難。
KAO.Ai = class {
  constructor(side, level = 1) { this.near = 0; this.side = side; this.lv = level; this.q = []; }
  raw(M) {
    const me = M.f[this.side], op = M.f[1 - this.side], R = M.rng, near = me.dir > 0 ? 'right' : 'left', far = me.dir > 0 ? 'left' : 'right';
    if (M.phase !== 'fight') { this.q = []; return {}; }
    this.near ||= KAO.reach(me.m) + 10;
    if (this.q.length) { const s = this.q[0]; if (--s[1] <= 0) this.q.shift(); return s[0]; }
    // 接下來要按的鍵排成一列：[按哪些, 幾格]。最後放開一格，下一次按才算新的一下
    const queue = L => { this.q = [...L.map(([k, n]) => [k, n]), [{}, 1]]; return this.q[0][0]; }, act = (n, ...b) => queue([[Object.fromEntries(b.map(k => [k, true])), n]]);
    const d = Math.abs(op.x - me.x) - me.m.push - op.m.push, V = me.c.moves, slow = [16, 7, 2][this.lv], good = [0.25, 0.55, 0.82][this.lv], r = R();
    // 手上有哪些絕招、現在放得起哪一個：發射的遠遠放、衝撞的中距離放、往上打的對付跳過來的人。指令也是一個方向一個方向按出來的
    const mine = M.shots.some(s => s.side === me.side), any = ok => { if (me.hush > 0) return; const L = KAO.SLOTS.map(s => s[0]).filter(id => V[id] && V[id].rank < 4 && me.energy >= KAO.cost(V[id]) && ok(V[id])); return L[R() * L.length | 0]; }, cast = id => queue(KAO.typed(id, me.dir, [5, 3, 2][this.lv]));
    const shot = mine ? null : any(v => v.shot), rush = any(v => v.vx > 8 && !v.vy), rise = any(v => v.vy), undo = any(v => v.use === 'undo'), freeze = any(v => v.use === 'freeze'), taunt = any(v => v.use === 'taunt'), hush = any(v => v.use === 'hush'), tax = any(v => v.use === 'tax');
    if (undo && d > 130 && me.hist.length > 100 && me.hist[0].hp - me.hp > 14 && r < good) return cast(undo);
    if (op.pause > 10 && me.free) return d > this.near ? act(4, near) : act(3, 'kick');
    if (freeze && !op.pause && d > 90 && d < 270 && r < good * 0.12) return cast(freeze);
    if (hush && !op.hush && d > 60 && d < 190 && r < good * (op.energy >= KAO.SUPER ? 0.3 : 0.1)) return cast(hush);
    if (tax && op.energy >= 25 && d > 10 && d < V[tax].range - 20 && r < good * (op.energy >= KAO.SUPER ? 0.3 : 0.1)) return cast(tax);
    if (taunt && (d > 300 || op.state === 'down' && d > 60) && me.energy < 90 && !M.shots.some(s => s.side !== me.side) && R() < good * 0.3) return cast(taunt);
    if (freeze && V[freeze].hold && !op.pause && op.state === 'attack' && d < 200 && r < good * 0.12) return cast(freeze);
    if (M.threat(me, op) && r < good) return op.move && op.move.level === 'low' ? act(12, far, 'down') : act(12, far);
    if (me.state === 'attack' && me.touched && r < good) return me.move.rank < 2 ? act(2, 'kick') : rush || shot ? cast(rush || shot) : act(4);
    if (op.state === 'down' || op.inv > 8) return r < 0.5 ? act(10, far) : act(8 + slow);
    if (me.energy >= KAO.SUPER && !me.hush && d < 260 && r < 0.3) return cast(R() < 0.5 ? '236236P' : '236236K');
    if (op.air && d < 110 && r < good) return rise ? cast(rise) : act(3, 'punch');
    if (d > 330) return r < 0.62 ? act(18, near) : r < 0.8 && shot ? cast(shot) : r < 0.9 ? act(6, near, 'up') : act(8 + slow);
    if (d > this.near) return r < 0.55 ? act(7, near) : r < 0.7 ? act(5, near, 'up') : r < 0.8 && (rush || shot) ? cast(shot && (!rush || R() < 0.6) ? shot : rush) : r < 0.88 ? act(9, far) : act(4 + slow);
    if (me.state === 'jump') return act(3, r < 0.6 ? 'kick' : 'punch');
    return r < 0.34 ? act(3, 'punch') : r < 0.54 ? act(3, 'kick') : r < 0.7 ? act(3, 'down', 'kick') : r < 0.8 ? act(9, far) : r < 0.86 && (rise || rush || shot) ? cast(rise || rush || shot) : act(3 + slow);
  }
};
