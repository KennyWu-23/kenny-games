// 會巡邏的敵人（皇宮的騎士、地下水道的混混……）：照路線走來走去，看到主角就追過來，碰到才開打；跑遠了就回去繼續巡邏。跟森林的怪物一樣，躲得過就不用打
import { fade, say, toast } from './director.js';
import { sfx } from './audio.js';
import { makeWatch } from './watch.js';
export function makeGuards(g) {
  // path：來回走的點；foes：開打時有誰；must：不能逃跑；sees：看多遠；boss：打贏以後做什麼
  g.guard = (map, x, z, o = {}) => { const a = g.npc(map, o.who || 'knight', x, z, o.dir || 'down', null, { fixed: true }); Object.assign(a, { foes: ['knight'], path: [[x, z]], i: 0, rest: 1 + Math.random(), st: 'walk', sees: 4.6, ...o }); a.tick = (dt, h) => tick(a, dt, h); return a; };
  const step = (a, dx, dz, s) => { const M = a.map, d = Math.hypot(dx, dz) || 1, X = dx / d * s, Z = dz / d * s, ok = (x, z) => M.walkable(x, z) && !(M.folk || []).some(o => o !== a && o.mesh.visible && !o.thin && Math.hypot(o.x - x, o.z - z) < .5 && Math.hypot(o.x - x, o.z - z) < Math.hypot(o.x - a.x, o.z - a.z)); let m = 0; if (ok(a.x + X, a.z + Z)) { a.x += X; a.z += Z; m = s; } else if (Math.abs(X) > 1e-4 && ok(a.x + Math.sign(X) * s, a.z)) { a.x += Math.sign(X) * s; m = s; } else if (Math.abs(Z) > 1e-4 && ok(a.x, a.z + Math.sign(Z) * s)) { a.z += Math.sign(Z) * s; m = s; } a.face(dx, dz); a.moving = m > 0; a.sync(m); return m; };
  const clear = (a, h) => { const M = a.map; for (let k = .2; k < 1; k += .12) if (!M.walkable(a.x + (h.x - a.x) * k, a.z + (h.z - a.z) * k)) return false; return true; };
  function tick(a, dt, h) {
    if (a.off) return; const dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz), calm = g.calm > 0 || g.rest > 0;
    if (a.st === 'walk') {
      const [tx, tz] = a.path[a.i], X = tx - a.x, Z = tz - a.z, D = Math.hypot(X, Z); a.gait = g.WALK; if (D < .06) { a.moving = false; a.sync(0); if ((a.rest -= dt) < 0) { a.i = (a.i + 1) % a.path.length; a.rest = 1.1; } } else if (!step(a, X, Z, Math.min(D, 1.25 * dt))) { a.rest -= dt; if (a.rest < 0) { a.i = (a.i + 1) % a.path.length; a.rest = 1; } }
      const [fx, fz] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[a.dir]; if (!calm && (d < 1.7 || d < a.sees && (dx * fx + dz * fz) / d > .35) && clear(a, h)) { a.st = 'spot'; a.n = .5; a.moving = false; a.face(dx, dz); a.sync(0); g.alarm(a); }
    } else if (a.st === 'spot') { if ((a.n -= dt) < 0) a.st = 'chase'; }
    else { a.gait = g.RUN; if (calm || d > 8.5) { a.st = 'walk'; return; } step(a, dx, dz, 2.9 * dt); if (d < .82) g.sig = { foe: a }; }
  }
  // 躲守衛：watch 是守衛的路線（watch.js）；走進光裡就要打一場，打贏那個守衛就不見了；goal(h) 成立就過關
  g.sneak = async ({ hero, mate, map, watch, goal, tip, line = '在那裡！', name = '騎士' }) => {
    let busy = false, clue = false; const play = t => { g.play(hero, mate, t, { leave: goal }); g.onPlay = (dt, h) => W.tick(dt, h); }, W = makeWatch(g, map, watch, { async onCaught(a, near) {
      if (busy) return; if (near) { if (!clue) { clue = true; toast('呼……差點被發現了。', 1.8); } return; } busy = true; const keep = g.leave; g.mode = 'cut'; hero.moving = false; hero.sync(0); a.face(hero.x - a.x, hero.z - a.z); a.sync(0); hero.face(a.x - hero.x, a.z - hero.z); hero.sync(0); await say(a, name, line); const r = await g.fight({ foes: a.foes }); if (r === 'win') W.drop(a); else g.calm = 3.5; fade(0, .5); busy = false; g.leave = keep; play(''); } });
    play(tip); await g.gone(); g.onPlay = null; g.leave = null; while (W.G.length) W.drop(W.G[0]);
  };
  // 野外路上的騎士（road：第一次追到人說什麼）：不管演到哪一段，被追到就打；打輸或逃走，騎士回到原來的地方
  g.back = a => { a.st = 'walk'; a.i = 0; [a.x, a.z] = a.path[0]; a.moving = false; a.sync(0); };
  g.clash = async (a, h) => { g.sig = null; for (const [p, r] of [[a, h], [h, a]]) { p.face(r.x - p.x, r.z - p.z); p.moving = false; p.sync(0); } if (!g.warned) { g.warned = true; await say(a, a.name || '騎士', a.road()); } if (await g.fight({ foes: a.foes }) === 'win') g.leaveNpc(a); else { g.back(a); g.calm = 3.6; } await fade(0, .5); };
  // 跟 g.roamer 一樣自由走動，被追到就打；打輸或逃走，敵人回到自己的崗位。first(a)：第一次被追到時說的話
  g.hunt = async o => {
    let at = o.at, said = false; for (; ;) {
      const q = await g.roamer({ ...o, at }); at = q.at; const a = q.hit?.foe; if (!a) return q; g.sig = null; const h = o.hero; for (const [p, r] of [[a, h], [h, a]]) { p.face(r.x - p.x, r.z - p.z); p.moving = false; p.sync(0); } if (!said && o.first) { said = true; await o.first(a); }
      const r = await g.fight({ foes: a.foes, canFlee: !a.must, ...a.fight }); if (r === 'win') { a.boss?.(); g.leaveNpc(a); } else { a.st = 'walk'; [a.x, a.z] = a.path[0]; a.sync(0); g.calm = 3.6; } await fade(0, .5);
    }
  };
}
