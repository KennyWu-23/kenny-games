// 自由走動：地圖和地圖之間怎麼走、站在路邊的居民、按 Z 講話、自動存檔。
// 每一張可以走進去的地圖在 MAPS 登記一次：標題、音樂、出口（走到哪裡會去哪張地圖、從哪裡冒出來）、住在這裡的人、會追人的怪物
import * as THREE from 'three';
import { Sprite, Actor, Still, FOOT, APX, MAN } from './actor.js';
import { fade, look, walk, toast, wait, turn } from './director.js';
import { playMusic, sfx } from './audio.js';
import { grow, need, ITEMS, EQUIP } from './data.js'; import { stage } from './dialog.js';
import { pixTex, canvas } from './util.js'; import { cloth, PLAID } from './room.js';

const PITCH = .60, POSE = ['doulunL', 'priestL', 'monkL', 'abbotL', 'patiaK', 'doulunS', 'abbotK']; export const FOLK = {};                  // 居民圖 folk.png：名字 → 第幾個人（people.py 的順序，每人 6 格：正面、側面朝左、背面，各兩格呼吸）
'priest nun monk abbot raya suesa mage evan smith witch wife maid lida elicia rosa girl man elder keeper painter maris clerk guard boy kid sina'.split(' ').forEach((n, i) => { FOLK[n] = i; });
export class Folk extends Sprite {
  constructor(scene, img, who, x, z, ground) { super(scene, img, 96, 152, x, z, PITCH, .95, ground); this.n = FOLK[who]; this.rows = Math.round(img.height / 152); this.tall = who === 'boy' || who === 'kid' ? 1.35 : 1.74; this.fwd = FOOT / APX / Math.sin(PITCH); this.dir = 'down'; this.moving = false; this.phase = 0; this.breath = Math.random() * 3; this.sync(0); }
  idle() { const c = { down: 0, left: 2, right: 2, up: 4 }[this.dir] + (!this.moving && (performance.now() / 1000 + this.breath) % 3 > 1.7 ? 1 : 0), k = this.n * 6 + c; this.cell(k % this.cols, k / this.cols | 0); this.mesh.scale.x = this.dir === 'right' ? -1 : 1; }
  kneel(on) { this.sink = on ? .46 * MAN : 0; this.tall = on ? 1.3 : 1.74; this.moving = false; this.sync(0); }                       // 長袍的人跪下：身體沉到地面底下一截就像跪著
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  sync(d) { if (this.moving) { this.phase += d; this.hop = Math.abs(Math.sin(this.phase * 3.6)) * .05; } else this.hop = 0; this.idle(); this.place(); }      // 長袍的人走路看不到腳：輕輕一上一下就好
}
const dirTo = (a, b) => { const x = b.x - a.x, z = b.z - a.z; return Math.abs(x) > Math.abs(z) * 1.05 ? x > 0 ? 'right' : 'left' : z > 0 ? 'down' : 'up'; };

export function makeWorld(g, ch) {
  const MAPS = {}; g.maps = MAPS;
  // 一個站著的人。who：居民的名字，或團員這種有走路圖的（mil、des、bk、kris）；talk(npc)：按 Z 說什麼；wander：會在附近慢慢走動
  g.npc = (map, who, x, z, dir = 'down', talk, o = {}) => { const m = typeof map === 'string' ? g[map] : map, a = who in FOLK ? new Folk(m.scene, ch.folk, who, x, z, m.height) : new Actor(m.scene, ch[who], x, z, PITCH); if (!(who in FOLK)) a.enter(m); Object.assign(a, { npc: who, x, z, dir, home: [x, z], dir0: dir, talk, map: m, ...o }); a.sync(0); (m.folk ||= []).push(a); return a; };
  g.leaveNpc = a => { a.mesh.removeFromParent(); a.shadow.removeFromParent(); const f = a.map.folk; f.splice(f.indexOf(a), 1); };
  g.clearFolk = (...ms) => { for (const m of ms) for (const a of [...(g[m]?.folk || [])]) g.leaveNpc(a); };
  // 特殊姿勢的圖（pose.png）：倒在地上、跪著、坐著。allOff：把台上的人全部收起來，換場時用
  g.stills = []; g.still = (map, name, x, z, o = {}) => { const s = new Still(map.scene, ch.pose, 136, POSE.indexOf(name), x, z, PITCH, { tall: .8, sw: name.endsWith('L') ? 1.7 : 1.1, ground: map.height, ...o }); g.stills.push(s); return s; };
  g.allOff = () => { for (const s of g.stills.splice(0)) { s.mesh.removeFromParent(); s.shadow.removeFromParent(); } for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...g.court, ...Object.values(g.lie), ...g.cult, ...Object.values(g.pose), g.hug]) a.show(false); };
  // 愛利思娜的影子：從石像上浮起來、發著白光的女子。grow(0～1) 慢慢出現
  g.spirit = (map, x, z, h = 3.0) => { const t = pixTex(ch.spirit), m = new THREE.Mesh(new THREE.PlaneGeometry(h * ch.spirit.width / ch.spirit.height, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, map.height(x, z) + .5, z); m.rotation.x = -.35; map.air.add(m); let on = true; const y0 = m.position.y; (async () => { while (on) { m.position.y = y0 + Math.sin(performance.now() / 700) * .08; await wait(.02); } })(); return { x, z, mesh: m, tall: h * 1.04, grow(k) { m.material.opacity = k * .9; m.material.color.setScalar(.3 + .22 * k); }, out() { on = false; m.removeFromParent(); } }; };
  stage.more = () => [...(g.mapNow()?.folk || []), ...g.stills];
  // 可以講話的人頭上的小泡泡
  const [c, q] = canvas(15, 13); q.fillStyle = '#5a4326'; q.fillRect(1, 0, 13, 9); q.fillRect(0, 1, 15, 7); q.fillRect(5, 9, 4, 1); q.fillRect(6, 10, 2, 2); q.fillStyle = '#f3e7c8'; q.fillRect(1, 1, 13, 7); q.fillRect(6, 8, 2, 2); q.fillStyle = '#8a3f1f'; for (const x of [4, 7, 10]) q.fillRect(x, 4, 2, 2);
  // 地圖剛蓋好時：放寶箱、告示牌、可以調查的東西。寶箱開過就記在存檔裡
  const GIFT = o => Object.entries(o).map(([k, n]) => { const p = g.party; if (k === 'money') { p.money += n; return `${n} 賽格`; } if (k === 'gear') { p.gear.push(n); return `【${EQUIP[n].name}】`; } p.bag[k] = (p.bag[k] || 0) + n; return `【${ITEMS[k].name}】${n} 個`; }).join('、'); g.gift = o => { const t = GIFT(o); sfx('item'); toast(`得到了${t}`); };
  g.setup = (k, m, o) => { if (o.set) return; o.set = true; (o.chests || []).forEach(([x, z, get, r = 1.5], i) => { const id = `${k}${i}`; if (g.done[id]) m.open?.(i)(1); g.spots.push({ map: m, x, z, r, use() { if (g.done[id]) return toast('箱子已經空了。'); g.done[id] = 1; if (m.open) g.lids({ open: m.open(i) }); g.gift(get); } }); }); (o.signs || []).forEach(([x, z, text, r = 1.4]) => g.spots.push({ map: m, x, z, r, use() { toast(text, 3.4); } })); o.spots?.(g, m)?.forEach(s => g.spots.push(Object.assign(s, { map: m, r: s.r || 1.3 }))); };
  // 住在這裡的人：每張地圖自己寫 people(g, 地圖)，走進去時才擺，依 g.era（演到第幾段）決定誰在、說什麼
  g.fill = (k, again) => { const o = MAPS[k]; if (!o?.people || !again && g[k].filled === g.era) return; g[k].filled = g.era; g.clearFolk(k); o.people(g, g[k]); };
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: pixTex(c), depthTest: false, transparent: true })); mark.scale.set(.46, .40, 1); mark.visible = false; mark.renderOrder = 9;
  const near = g.near = (map, h) => { let best = null, D = 1.45; for (const a of map.folk || []) { if (!a.talk || !a.mesh.visible) continue; const d = Math.hypot(a.x - h.x, a.z - h.z) - (a.far || 0), front = h.dir === dirTo(h, a) ? 0 : .3; if (d + front < D) { D = d + front; best = a; } } return best; };
  g.folkTick = (map, hero, dt, t) => {
    for (const a of map.folk || []) { if (a.wander && g.mode === 'play' && a.mesh.visible) { a.clock = (a.clock ?? Math.random() * 4) - dt; if (a.clock < 0) { if (a.goal) { a.goal = null; a.moving = false; a.clock = 1.5 + Math.random() * 3.5; } else { const r = Math.random() * 6.28; a.goal = [a.home[0] + Math.cos(r) * a.wander, a.home[1] + Math.sin(r) * a.wander * .7]; a.clock = 2.4; } } if (a.goal) { const dx = a.goal[0] - a.x, dz = a.goal[1] - a.z, d = Math.hypot(dx, dz), s = Math.min(d, .8 * dt), X = a.x + dx / d * s, Z = a.z + dz / d * s; if (d < .05 || !map.walkable(X, Z) || Math.hypot(hero.x - X, hero.z - Z) < .75) { a.goal = null; a.moving = false; a.clock = 1 + Math.random() * 3; } else { a.face(dx, dz); a.x = X; a.z = Z; a.moving = true; } a.sync(s); continue; } } a.idle(); }
    const a = g.mode === 'play' && near(map, hero), s = g.mode === 'play' && !a && g.spots.find(s => s.map === map && s.mark && !s.off && Math.hypot(hero.x - s.x, hero.z - s.z) < s.r); if (mark.visible = !!(a || s)) { if (mark.parent !== map.air) map.air.add(mark); const o = a ? [a.x, a.mesh.position.y + a.tall + .34, a.z] : [s.x, map.height(s.x, s.z) + (s.y || 1.5), s.z]; mark.position.set(o[0], o[1] + .05 * Math.sin(t * 5), o[2]); }
  };
  g.solid = (map, x, z, me) => (map.folk || []).some(a => { if (!a.mesh.visible || a.thin) return false; const d = Math.hypot(a.x - x, (a.z - z) * 1.3); return d < .46 && d < Math.hypot(a.x - me.x, (a.z - me.z) * 1.3); });      // 不能穿過站著的人
  g.chat = async (map, hero) => { const a = near(map, hero); if (!a) return false; g.mode = 'cut'; mark.visible = false; hero.moving = false; hero.sync(0); if (g.mateNow()) { g.mateNow().moving = false; g.mateNow().sync(0); } a.moving = false; a.goal = null; if (!a.fixed) { a.dir = dirTo(a, hero); a.sync(0); } hero.dir = dirTo(hero, a); hero.sync(0); look(hero.x * .6 + a.x * .4, hero.z * .6 + a.z * .4); await a.talk(a); if (g.mode === 'cut') { if (!a.fixed) { a.dir = a.dir0; a.sync(0); } g.resume(); } return true; };
  // 在幾張地圖之間自由走動。at：從哪張開始；stop(主角, 地圖)：回傳東西就停下來往下演；guard：{ 地圖: { 出口: async () => 擋下來的台詞 } }，擋住的出口主角會自己退回來
  g.roamer = async ({ hero, mate = null, at, tip = '', stop, guard = {}, wild = {} }) => {
    const spawn = () => { for (const b of wild[at] || (wild === false ? [] : MAPS[at].herd) || []) g.prowl(...b); }; g.sig = null; g.fill(at); if (!g.roam.length) spawn(); for (; ;) {
      const M = MAPS[at];
      let hit = null, out = null; g.play(hero, mate, g.tipNow ? g.tipNow() : tip, { leave: h => (hit = g.sig || stop?.(h, at)) || (out = M.exits.find(e => e.on(h))) }); await g.gone(); tip = ''; if (hit) { g.leave = null; return { hit, at }; }
      const no = guard[at]?.[out.id || out.to] || (out.shut ? async () => { if (typeof out.shut === 'function') return out.shut(g); toast(out.shut, 3); await wait(.2); } : null); if (no) { const r = await no(out); if (r !== true) { const [bx, bz] = out.back; await Promise.all([walk(hero, [bx, bz], 3), mate && wait(.2).then(() => walk(mate, [bx + (out.side || .8), bz], 3))]); continue; } }
      await g.go(out, hero, mate); at = out.to; spawn();
    }
  };
  // 走出一個出口：黑一下，換地圖，從那一頭冒出來，往前走兩步
  g.go = async (e, hero, mate, quiet) => { if (e.sound) sfx(e.sound); await fade(1, .4); await g.need(e.to); g.fill(e.to); const M = MAPS[e.to], [x, z] = e.at, d = e.dir || 'down', [dx, dz] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d], k = e.step ?? 1.1; g.enter(g[e.to]); if (M.music) playMusic(M.music, .7); g.focus(M.focus || 3.2);
    Object.assign(hero, { x: x - dx * k, z: z - dz * k, dir: d }); hero.show(true); if (mate) { Object.assign(mate, { x: x - dx * k * 1.8, z: z - dz * k * 1.8, dir: d }); mate.show(true); } look(x, z); g.snap(); fade(0, .55); if (!quiet && M.title && !e.quiet) g.title(M.title); await Promise.all([walk(hero, [x, z], 2.8), mate && walk(mate, [x - dx * .9 + (dz ? .55 : 0), z - dz * .9 + (dx ? .2 : 0)], 2.8)]); };
  g.sleep = (map, x, z, who, plaid, img) => { const q = sleeper(map, img || ch[who], x, z, who, plaid); (g.beds ||= []).push(q); return q; }; g.wakeAll = () => { for (const q of g.beds || []) q.removeFromParent(); g.beds = []; };
  // ── 存檔：每一段開始時自動存一次（隊伍、錢、道具、開過的寶箱、做過的事）
  const KEY = 'sealwing', bot = /Headless/.test(navigator.userAgent) && !localStorage.getItem('sealwing-test');      // 截圖測試不存檔；要測存檔就先寫 sealwing-test
  g.done = {};
  g.save = n => { if (!bot) try { localStorage.setItem(KEY, JSON.stringify({ n, party: g.party, done: g.done })); } catch { } }; g.wipe = () => { try { localStorage.removeItem(KEY); } catch { } }; g.saved = () => { if (bot) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  g.load = s => { const p = g.party; p.money = s.party.money; Object.assign(p.bag, s.party.bag); p.gear = s.party.gear || []; s.party.list.forEach((d, i) => Object.assign(p.list[i], d)); g.done = s.done || {}; };
  // 直接從中間開始時，補上之前的劇情學到的特技、拿到的東西
  g.since = n => { const [pa, du] = g.party.list, b = g.party.bag; if (n > 15) { pa.skills.push('cure'); if (n < 17) b.letter = 1; } if (n > 14) g.party.money = Math.max(g.party.money, 300 + (n - 14) * 260); if (n > 16) { b.heal = Math.max(b.heal || 0, 6); b.heal2 = 2; b.magic = 2; } };
  g.level = lv => { for (const d of g.party.list) { while (d.lv < lv) grow(d); d.hp = d.hpMax; d.ap = d.apMax; } }; g.rest_ = () => { for (const d of g.party.list) { d.hp = d.hpMax; d.ap = d.apMax; } };
}
// 躺在床上睡覺的人：床是 room.js 的，這裡只放枕頭上的頭（從走路圖剪下來、把眼睛閉上）和蓋著被子的隆起
export function sleeper(map, img, x, z, who, q0 = 'blue') {
  const w = 40, h = 37, [c, g] = canvas(w, h); g.drawImage(img, 28, 35, w, h, 0, 0, w, h); const E = SHUT[who]; if (E) for (const [ex, ey, ew] of E.eyes) { g.fillStyle = E.skin; g.fillRect(ex, ey - 1, ew, 3); g.fillStyle = E.line; g.fillRect(ex, ey + 1, ew, 1); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / APX, h / APX).rotateX(-1.1), new THREE.MeshStandardMaterial({ map: pixTex(c), alphaTest: .5, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 })); m.position.set(x, .72, z - .66); const bg = new THREE.SphereGeometry(.42, 18, 10), U = bg.attributes.uv, V = bg.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, V.getX(i) + .5, V.getZ(i) * 1.4 + .5); const b = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: cloth(...PLAID[q0]), roughness: 1 })); b.scale.set(.98, .24, 1.62); b.position.set(x, .47, z + .30); b.castShadow = true; const q = new THREE.Group(); q.add(m, b); map.scene.add(q); return q;
}
const SHUT = { patia: { skin: '#fcdcc0', line: '#5a3a34', eyes: [[14, 25, 4], [22, 25, 4]] }, doulun: { skin: '#fbd3a4', line: '#4a2c28', eyes: [[15, 20, 4], [22, 20, 4]] } };
