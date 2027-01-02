// 自由走動：地圖和地圖之間怎麼走、站在路邊的居民、按 Z 講話、自動存檔。
// 每一張可以走進去的地圖在 MAPS 登記一次：標題、音樂、出口（走到哪裡會去哪張地圖、從哪裡冒出來）、住在這裡的人、會追人的怪物
import * as THREE from 'three';
import { sheet, Sprite, Actor, Still, Stance, Beast, FOOT, APX, MAN, den } from './actor.js'; import { makeGuards } from './guards.js'; import { book } from './book.js'; import { CROWD, F } from './data.js'; import { slash, emote } from './fx.js';
import { fade, look, walk, toast, wait, turn, tween } from './director.js';
import { playMusic, sfx } from './audio.js';
import { grow, need, ITEMS, EQUIP, FOES } from './data.js'; import { stage } from './dialog.js';
import { pixTex, canvas } from './util.js'; import { cloth, PLAID } from './room.js'; import { breathe } from './life.js';

const PITCH = .60, POSE = ['doulunL', 'priestL', 'monkL', 'abbotL', 'patiaK', 'doulunS', 'abbotK', 'claireF', 'doulunX', 'patiaS', 'alusZ', 'claireZ', 'patiaC', 'hyumiS', 'patiaL', 'claireL', 'beggL', 'patiaG', 'hyumiL', 'obenL', 'claireK']; export const FOLK = {};                  // 居民的名字 → 第幾個人（people.py 的順序）。每人一張圖 assets/folk/名字.webp：三列＝正面、朝左、背面（手上拿東西的多一列朝右），13 格＝站、走 12 格（tools/art/folk.py）
CROWD.forEach((n, i) => { FOLK[n] = i; });
const SMALL = ['boy', 'kid', 'hyumi', 'simi', 'tail', 'joan', 'josen', 'aino', 'clara', 'elik'];
export class Folk extends Sprite {
  constructor(scene, pics, who, x, z, ground) { super(scene, pics[who], 96, 152, x, z, PITCH, .95, ground); this.img = pics[who]; this.pace = SMALL.includes(who) ? .50 : .62; this.tall = SMALL.includes(who) ? 1.35 : 1.74; this.fwd = FOOT / APX / Math.sin(PITCH); this.dir = 'down'; this.moving = false; this.phase = 0; this.breath = Math.random() * 3; LIVE.add(this); this.sync(0); }
  quit() { LIVE.delete(this); super.quit(); }
  idle() { this.sigh.value = breathe(performance.now() / 1000 + this.breath * 2, this.moving ? this.go : 0); this.cell(this.moving ? 1 + Math.floor(this.phase * 12) % 12 : 0, { down: 0, left: 1, right: this.rows > 3 ? 3 : 1, up: 2 }[this.dir]); this.mesh.scale.x = this.dir === 'right' && this.rows < 4 ? -1 : 1; }      // 手上拿東西的人有第四列（朝右），東西才會一直在同一隻手上；其他人左右翻過來就好
  kneel(on) { this.sink = on ? .46 * MAN : 0; this.tall = on ? 1.3 : 1.74; this.moving = false; this.sync(0); }                       // 長袍的人跪下：身體沉到地面底下一截就像跪著
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  sync(d) { if (this.moving) { this.go = Math.min(1, this.go + d / .4); this.phase = (this.phase + d / this.pace) % 1; } else { this.go = 0; this.phase = .1; } this.idle(); this.place(); }      // 腳步跟著走的距離動
}
// 居民和怪物的圖很大，顯示卡裡最多放 KEEP 張：換地圖時把最久沒看到的放掉。heat：黑幕的時候先在背景把圖解開、放進顯示卡，進場才不會頓
const LIVE = new Set(), HOT = new Map(), KEEP = 32; let here = null, tick = 0;
export function rest(scene) {
  for (const a of LIVE) if (a.mesh.parent === here || a.mesh.parent === scene) HOT.set(a.img, ++tick);
  here = scene; const now = new Set([...LIVE].filter(a => a.mesh.parent === scene).map(a => a.img)), old = [...HOT].sort((a, b) => b[1] - a[1]).slice(KEEP).map(q => q[0]).filter(i => !now.has(i));
  for (const i of old) { HOT.delete(i); sheet(i).dispose(); } if (old.length) for (const a of LIVE) if (old.includes(a.img)) a.tex.dispose();
}
const BUSY = new Map(), load = async (renderer, i) => { const b = await createImageBitmap(await (await fetch(i.src)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = sheet(i); t.image = b; renderer.initTexture(t); t.image = i; b.close(); HOT.set(i, ++tick); BUSY.delete(i); };
export const heat = (renderer, imgs) => Promise.all([...new Set(imgs.filter(i => i && !HOT.has(i)))].map(i => { if (!BUSY.has(i)) BUSY.set(i, load(renderer, i)); return BUSY.get(i); }));      // 正在載的不會再載一次
const dirTo = (a, b) => { const x = b.x - a.x, z = b.z - a.z; return Math.abs(x) > Math.abs(z) * 1.05 ? x > 0 ? 'right' : 'left' : z > 0 ? 'down' : 'up'; };

export function makeWorld(g, ch) {
  const MAPS = {}; g.maps = MAPS;
  // 一個站著的人。who：居民的名字，或團員這種有走路圖的（mil、des、bk、kris）；talk(npc)：按 Z 說什麼；wander：會在附近慢慢走動
  g.npc = (map, who, x, z, dir = 'down', talk, o = {}) => { const m = typeof map === 'string' ? g[map] : map, a = who in FOLK ? new Folk(m.scene, ch.people, who, x, z, m.height) : new Actor(m.scene, ch[who], x, z, PITCH); if (!(who in FOLK)) a.enter(m); Object.assign(a, { npc: who, x, z, dir, home: [x, z], dir0: dir, talk, map: m, ...o }); a.sync(0); (m.folk ||= []).push(a); return a; };
  g.leaveNpc = a => { a.quit(); const f = a.map.folk; f.splice(f.indexOf(a), 1); };
  g.clearFolk = (...ms) => { for (const m of ms) for (const a of [...(g[m]?.folk || [])]) g.leaveNpc(a); };
  // 特殊姿勢的圖（pose.png）：倒在地上、跪著、坐著。allOff：把台上的人全部收起來，換場時用
  g.stills = []; g.still = (map, name, x, z, o = {}) => { const s = new Still(map.scene, ch.pose, 136, POSE.indexOf(name), x, z, PITCH, { tall: .8, sw: name.endsWith('L') ? 1.7 : 1.1, ground: map.height, ...o }); g.stills.push(s); return s; };
  g.allOff = () => { for (const s of g.stances.splice(0)) s.dispose(); for (const s of g.stills.splice(0)) { s.mesh.removeFromParent(); s.shadow.removeFromParent(); } for (const a of [...g.cast, g.hold, g.point, g.pt, g.slip, g.blade, g.ache, ...g.court, ...Object.values(g.lie), ...g.cult, ...Object.values(g.pose), g.hug]) a.show(false); };
  // 倒在地上的騎士（down.png）；拔劍過招的人（戰鬥圖）：g.duel(地圖, 'alus', x, z, {flip})，cut(k)＝揮第 k 刀（0、1），打中時叫一次 on()
  g.fallen = (map, x, z, k = 0) => { const s = new Still(map.scene, ch.down, 136, k === 'al' ? 0 : k & 1 ? 2 : 3, x, z, PITCH, { tall: .75, sw: 1.7, flip: k > 1, ground: map.height }); g.stills.push(s); return s; };
  // 黑畫面中間打出大字，慢慢放大、淡掉（預言）
  g.verse = async (...lines) => { const e = document.querySelector('#verse'), o = typeof lines[0] === 'object' ? lines.shift() : {}; e.innerHTML = ''; e.classList.toggle('over', !!o.over); e.classList.add('on'); for (const s of lines) { e.innerHTML = ''; const q = document.createElement('span'); q.textContent = s; e.append(q); await wait(3.7); } e.classList.remove('on'); };
  // 黑畫面裡有人在叫名字：白字一個一個浮出來，再從右邊開始化成煙
  g.call = async text => { const e = document.querySelector('#call'), n = text.length; e.innerHTML = ''; [...text].forEach((s, i) => { const q = document.createElement('span'); q.textContent = s; q.style.animationDelay = `${(n - 1 - i) * .34}s`; e.append(q); }); e.classList.add('on'); await wait(4.6 + (n - 1) * .34); e.classList.remove('on'); };
  g.emote = (a, k, life) => emote(g.mapNow(), a, k, life);
  // 自己一張圖的姿勢（不在 pose.png 裡）：奧本夏瑪舉劍
  g.figure = (map, name, x, z, o = {}) => { const im = ch[name], s = new Still(map.scene, im, im.width / den(im), 0, x, z, PITCH, { tall: 1.7, sw: 1.0, ground: map.height, ...o }); g.stills.push(s); return s; };
  // 小東西（老鼠……）：兩格的小圖在地上跑
  g.critter = (map, name, x, z, o = {}) => { const im = ch[name], s = new Still(map.scene, im, im.width / den(im) / (o.n || 2), 0, x, z, PITCH, { tall: .4, sw: .4, ground: map.height, beast: true, ...o }); g.stills.push(s); s.go = async (X, v = 3) => { const x0 = s.x, d = X - x0; s.mesh.scale.x = d < 0 ? -1 : 1; await tween(Math.abs(d) / v, k => { s.cell(k * Math.abs(d) * 6 & 1, 0); s.at(x0 + d * k, s.z); }); s.cell(0, 0); }; return s; };
  g.draw = (map, L, tx, who = 'knight') => L.map(a => { a.strike?.(false); a.show(false); return g.duel(map, who, a.x, a.z, { flip: a.x < tx }); });      // 一群人一起拔劍（換成戰鬥的樣子），面向 tx
  g.stances = []; g.duel = (map, who, x, z, o) => { const s = new Stance(map, ch[who + 'B'], PITCH, x, z, o); s.F = F; s.cut = async (k = 0, on, o2 = {}) => { const q = k ? F.b : F.a; for (const [i, t] of [[0, .07], [1, .10], [2, .05]]) { s.frame(q + i); await wait(t); } s.frame(q + 3); sfx('slash'); const d = s.mesh.scale.x; slash(map.air, s.x - d * .7, map.height(s.x, s.z) + .78, s.z + .35, { size: 2.2, rot: k ? -.7 : .5, flip: !!k !== d < 0, color: 0xcfe0ff, ...o2 }); on?.(); await wait(.07); for (const [i, t] of [[4, .06], [5, .10], [6, .06]]) { s.frame(q + i); await wait(t); } s.idle(); }; g.stances.push(s); return s; };
  // 愛利思娜的影子：從石像上浮起來、發著白光的女子。grow(0～1) 慢慢出現
  g.spirit = (map, x, z, h = 3.0, img = ch.spirit) => { const t = sheet(img).clone(), m = new THREE.Mesh(new THREE.PlaneGeometry(h * ch.spirit.width / ch.spirit.height, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, map.height(x, z) + .5, z); m.rotation.x = -.35; map.air.add(m); let on = true; const y0 = m.position.y; (async () => { while (on) { m.position.y = y0 + Math.sin(performance.now() / 700) * .08; await wait(.02); } })(); return { x, z, mesh: m, tall: h * 1.04, grow(k) { m.material.opacity = k * .9; m.material.color.setScalar(.3 + .22 * k); }, out() { on = false; m.removeFromParent(); } }; };
  stage.more = () => [...(g.mapNow()?.folk || []), ...g.stills, ...g.stances];
  // 可以講話的人頭上的小泡泡
  const [c, q] = canvas(15, 13); q.fillStyle = '#5a4326'; q.fillRect(1, 0, 13, 9); q.fillRect(0, 1, 15, 7); q.fillRect(5, 9, 4, 1); q.fillRect(6, 10, 2, 2); q.fillStyle = '#f3e7c8'; q.fillRect(1, 1, 13, 7); q.fillRect(6, 8, 2, 2); q.fillStyle = '#8a3f1f'; for (const x of [4, 7, 10]) q.fillRect(x, 4, 2, 2);
  // 地圖剛蓋好時：放寶箱、告示牌、可以調查的東西。寶箱開過就記在存檔裡
  const GIFT = o => Object.entries(o).map(([k, n]) => { const p = g.party; if (k === 'money') { p.money += n; return `${n} 賽格`; } if (k === 'gear') { p.gear.push(n); return `【${EQUIP[n].name}】`; } p.bag[k] = (p.bag[k] || 0) + n; return `【${ITEMS[k].name}】${n} 個`; }).join('、'); g.gift = o => { const t = GIFT(o); sfx('item'); toast(`得到了${t}`); };
  g.setup = (k, m, o) => { if (o.set) return; o.set = true; (o.chests || []).forEach(([x, z, get, r = 1.5], i) => { const id = `${k}${i}`; if (g.done[id]) m.open?.(i)(1); g.spots.push({ map: m, x, z, r, use() { if (g.done[id]) return toast('箱子已經空了。'); g.done[id] = 1; if (m.open) g.lids({ open: m.open(i) }); g.gift(get); } }); }); (o.signs || []).forEach(([x, z, text, r = 1.4]) => g.spots.push({ map: m, x, z, r, use() { toast(text, 3.4); } })); o.spots?.(g, m)?.forEach(s => g.spots.push(Object.assign(s, { map: m, r: s.r || 1.3 }))); };
  // 住在這裡的人：每張地圖自己寫 people(g, 地圖)，走進去時才擺，依 g.era（演到第幾段）決定誰在、說什麼
  g.fill = (k, again) => { const o = MAPS[k]; if (!o?.people || !again && g[k].filled === g.era) return; g[k].filled = g.era; g.clearFolk(k); o.people(g, g[k]); };
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: pixTex(c), depthTest: false, transparent: true })); mark.scale.set(.46, .40, 1); mark.visible = false; mark.renderOrder = 9;
  const near = g.near = (map, h) => { let best = null, D = 1.45; for (const a of map.folk || []) { if (!a.talk || !a.mesh.visible) continue; const d = Math.hypot(a.x - h.x, a.z - h.z) - (a.far || 0), front = h.dir === dirTo(h, a) ? 0 : .3; if (d + front < D) { D = d + front; best = a; } } return best; };
  g.book = book; makeGuards(g); g.folkTick = (map, hero, dt, t) => {
    for (const s of g.stances) s.tick(dt); if (g.mode === 'play') for (const a of [...(map.folk || [])]) a.tick?.(dt, hero);
    for (const a of map.folk || []) { if (a.tick && g.mode === 'play') continue; if (a.wander && g.mode === 'play' && a.mesh.visible) { a.clock = (a.clock ?? Math.random() * 4) - dt; if (a.clock < 0) { if (a.goal) { a.goal = null; a.moving = false; a.clock = 1.5 + Math.random() * 3.5; } else { const r = Math.random() * 6.28; a.goal = [a.home[0] + Math.cos(r) * a.wander, a.home[1] + Math.sin(r) * a.wander * .7]; a.clock = 2.4; } } if (a.goal) { const dx = a.goal[0] - a.x, dz = a.goal[1] - a.z, d = Math.hypot(dx, dz), s = Math.min(d, .8 * dt), X = a.x + dx / d * s, Z = a.z + dz / d * s; if (d < .05 || !map.walkable(X, Z) || Math.hypot(hero.x - X, hero.z - Z) < .75) { a.goal = null; a.moving = false; a.clock = 1 + Math.random() * 3; } else { a.face(dx, dz); a.x = X; a.z = Z; a.moving = true; } a.sync(s); continue; } } a.idle(); }
    const a = g.mode === 'play' && near(map, hero), s = g.mode === 'play' && !a && g.spots.find(s => s.map === map && s.mark && !s.off && Math.hypot(hero.x - s.x, hero.z - s.z) < s.r); if (mark.visible = !!(a || s)) { if (mark.parent !== map.air) map.air.add(mark); const o = a ? [a.x, a.mesh.position.y + a.tall + .34, a.z] : [s.x, map.height(s.x, s.z) + (s.y || 1.5), s.z]; mark.position.set(o[0], o[1] + .05 * Math.sin(t * 5), o[2]); }
  };
  g.solid = (map, x, z, me) => (map.folk || []).some(a => { if (!a.mesh.visible || a.thin) return false; const d = Math.hypot(a.x - x, (a.z - z) * 1.3); return d < .46 && d < Math.hypot(a.x - me.x, (a.z - me.z) * 1.3); });      // 不能穿過站著的人
  g.chat = async (map, hero) => { const a = near(map, hero); if (!a) return false; g.mode = 'cut'; mark.visible = false; g.halt(); a.moving = false; a.goal = null; if (!a.fixed) { a.dir = dirTo(a, hero); a.sync(0); } hero.dir = dirTo(hero, a); hero.sync(0); look(hero.x * .6 + a.x * .4, hero.z * .6 + a.z * .4); await a.talk(a); if (g.mode === 'cut') { if (!a.fixed) { a.dir = a.dir0; a.sync(0); } g.resume(); } return true; };
  // 在幾張地圖之間自由走動。at：從哪張開始；stop(主角, 地圖)：回傳東西就停下來往下演；guard：{ 地圖: { 出口: async () => 擋下來的台詞 } }，擋住的出口主角會自己退回來
  g.roamer = async ({ hero, mate = null, at, tip = '', stop, guard = {}, wild = {} }) => {
    const spawn = () => { for (const b of wild[at] || (wild === false ? [] : MAPS[at].herd) || []) g.prowl(...b); }; g.sig = null; g.fill(at); if (!g.roam.length) spawn(); for (; ;) {
      const M = MAPS[at];
      let hit = null, out = null; g.play(hero, mate, g.tipNow ? g.tipNow() : tip, { leave: h => (hit = g.sig || stop?.(h, at)) || (out = g.ride || M.exits.find(e => e.on(h))) }); await g.gone(); g.ride = null; tip = ''; if (hit?.foe?.road) { await g.clash(hit.foe, hero); continue; } if (hit) { g.leave = null; return { hit, at }; }
      const no = guard[at]?.[out.id || out.to] || (out.shut ? async () => { if (typeof out.shut === 'function') return out.shut(g); toast(out.shut, 3); await wait(.2); } : null); if (no) { const r = await no(out); if (r !== true) { const [bx, bz] = out.back; await Promise.all([walk(hero, [bx, bz], 3), ...[mate].flat().filter(Boolean).map((a, i) => wait(.2 + i * .1).then(() => walk(a, [bx + (out.side || .8) * (i % 2 ? -1 : 1), bz + (i > 1 ? .5 : 0)], 3)))]); continue; } }
      await g.go(out, hero, mate); at = out.to; spawn(); for (const a of g[at].folk || []) if (a.road) { g.back(a); g.rest = Math.max(g.rest, 1.2); }
    }
  };
  // 走出一個出口：黑一下，換地圖，從那一頭冒出來，往前走兩步
  g.go = async (e, hero, mate, quiet) => { if (e.sound) sfx(e.sound); await fade(1, .4, e.white ? '#fff' : ''); if (e.coach) { toast(`馬車搖搖晃晃，走了大半天……`, 2.4); for (let i = 0; i < 4; i++) { sfx('grind'); await wait(.5); } } await g.need(e.to); g.fill(e.to); await heat(g.renderer, (g[e.to].folk || []).map(a => a.img)); const M = MAPS[e.to], [x, z] = e.at, d = e.dir || 'down', [dx, dz] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d], k = e.step ?? 1.1; g.enter(g[e.to]); if (M.music) playMusic(typeof M.music === 'function' ? M.music(g) : M.music, .7); g.focus(M.focus || 3.2);
    Object.assign(hero, { x: x - dx * k, z: z - dz * k, dir: d }); hero.show(true); const C = [mate].flat().filter(Boolean); C.forEach((a, i) => { Object.assign(a, { x: x - dx * k * (1.8 + i * .5), z: z - dz * k * (1.8 + i * .5), dir: d }); a.show(true); }); look(x, z); g.snap(); fade(0, .55); if (!quiet && M.title && !e.quiet) g.title(M.title); await Promise.all([walk(hero, [x, z], 2.8), ...C.map((a, i) => walk(a, [x - dx * (i > 1 ? 1.5 : .9) + (dz ? [.55, -.55, 0, .6][i] : 0), z - dz * (i > 1 ? 1.5 : .9) + (dx ? [.2, -.25, 0, .3][i] : 0)], 2.8))]); };
  g.sleep = (map, x, z, who, plaid, img) => { const q = sleeper(map, img || ch[who], x, z, who, plaid); (g.beds ||= []).push(q); return q; }; g.wakeAll = () => { for (const q of g.beds || []) q.removeFromParent(); g.beds = []; };
  g.oldBed = (map, x, z, who = 'elder', q = 'green') => { const [c, k] = canvas(192, 304); k.drawImage(ch.people[who], 0, 0, 192, 304, 0, 0, 192, 304); c.den = 2; return sleeper(map, c, x, z, who, q); };
  // ── 存檔：每一段開始時自動存一次（隊伍、錢、道具、開過的寶箱、做過的事）
  const KEY = 'sealwing', bot = /Headless/.test(navigator.userAgent) && !localStorage.getItem('sealwing-test');      // 截圖測試不存檔；要測存檔就先寫 sealwing-test
  g.done = {};
  // 隊伍：g.team('alus', 'claire') 換成這幾個人，其他人先在旁邊等（bench）；g.who('claire') 找到那個人的資料
  g.who = id => [...g.party.list, ...g.party.bench].find(d => d.id === id); g.team = (...ids) => { const p = g.party, all = [...p.list, ...p.bench]; p.list.splice(0, 9, ...ids.map(i => all.find(d => d.id === i))); p.bench = all.filter(d => !ids.includes(d.id)); };
  g.save = n => { if (!bot) try { localStorage.setItem(KEY, JSON.stringify({ n, party: g.party, done: g.done })); } catch { } }; g.wipe = () => { try { localStorage.removeItem(KEY); } catch { } }; g.saved = () => { if (bot) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  g.load = s => { const p = g.party; p.money = s.party.money; Object.assign(p.bag, s.party.bag); p.gear = s.party.gear || []; for (const d of [...s.party.list, ...(s.party.bench || [])]) Object.assign(g.who(d.id), d); g.team(...s.party.list.map(d => d.id)); g.done = s.done || {}; if (g.who('begg').young) g.young(); };
  // 直接從中間開始時，補上之前的劇情學到的特技、拿到的東西
  g.since = n => { const [pa, du] = g.party.list, b = g.party.bag; if (n > 15) { pa.skills.push('cure'); if (n < 17) b.letter = 1; } if (n > 14) g.party.money = Math.max(g.party.money, 300 + (n - 14) * 260); if (n > 27) g.done.king = 1; if (n > 29) Object.assign(g.done, { simask: 1, simi: 1, fairy: 1, begg: 1, coach: 1 }); if (n > 30) { g.done.vault = g.done.witch = 1; g.who('claire').skills.push('flames', 'isle'); g.who('begg').skills.push('slide'); } if (n > 31) { g.done.pelia = g.done.moved = 1; b.garlic = 1; } if (n > 32) { g.done.venn = g.done.ask10 = 1; pa.skills.push('raise'); } if (n > 16) { b.heal = Math.max(b.heal || 0, 6); b.heal2 = 2; b.magic = 2; }
    if (n > 40) g.done.maxdoor = g.done.maxbook = 1; if (n > 41) g.done.coco = 1; if (n > 42) g.done.jelgate = g.done.trio = g.done.peep = 1; if (n > 45) g.done.gold = g.done.maze1 = g.done.maze7 = 1; if (n > 46) g.done.gal = g.done.dark = 1; if (n > 47) g.done.gems = g.done.gem1 = 1; if (n > 50) { g.done.word = g.done.kris50 = 1; g.young(); g.level(31, 'begg'); }
    if (n > 53) { g.done.scroll = 1; b.scroll = 1; } if (n > 55) g.done.fort = g.done.bridge = 1; if (n > 56) g.done.moss = g.done.des56 = 1; if (n > 57) g.done.pelia57 = g.done.verse57 = 1; if (n > 58) g.done.pelia58 = 1; if (n > 59) g.done.out59 = g.done.serin59 = 1; if (n > 60) { const w = g.who('doulun'); g.done.kirai = 1; (g.party.gear ||= []).push('kirai'); w.blest = 1; w.hpMax += 100; w.apMax += 10; w.hp = w.hpMax; w.ap = w.apMax; } if (n > 61) g.done.seal60 = g.done.lever61 = g.done.isol61 = 1; if (n > 63) g.done.teri63 = g.done.cage = 1; if (n > 64) g.done.bye64 = 1; if (n > 65) g.done.hunt65 = 1; if (n > 66) g.done.kris66 = 1; if (n > 67) g.done.teri67 = 1; if (n > 68) g.done.word68 = 1; if (n > 69) g.done.spar69 = g.done.fran = 1; if (n > 70) g.done.old70 = 1; if (n > 71) g.done.espo71 = 1; if (n > 72) g.done.song72 = 1; if (n > 73) g.done.camp73 = 1; if (n > 74) g.done.rift74 = 1; if (n > 75) g.done.over75 = 1; if (n > 76) g.done.maze76 = 1; if (n > 77) g.done.kal77 = 1; if (n > 78) g.done.seal78 = 1; if (n > 79) g.done.wing79 = 1; if (n > 80) g.done.back80 = 1; if (n > 81) g.done.lake81 = 1; if (n > 82) g.done.vow82 = 1; if (n > 83) g.done.earth83 = 1; if (n > 84) g.done.bye84 = g.done.wood84 = 1; if (n > 86) g.done.crack86 = 1; if (n > 87) g.done.light87 = 1; if (n > 88) g.done.last88 = 1;
    if (n > 42) for (const [id, x] of [['claire', 'hell'], ['patia', 'aid']]) if (!g.who(id).skills.includes(x)) g.who(id).skills.push(x); };
  // 劇情給的經驗值：全隊都拿到；升級就補 HP
  g.exp = async n => { let up = 0; for (const d of g.party.list) { d.exp += n; while (d.exp >= need(d.lv)) { d.exp -= need(d.lv); grow(d); d.hp = d.hpMax; up = 1; } } sfx(up ? 'heal' : 'item'); toast(`經驗值增加了 ${n}${up ? '　　等級提升了！' : ''}`, 3); await wait(.3); };
  g.beast = (map, id, x, z) => { const K = FOES[id]; return new Beast(map.scene, g.pics[K.pic] || g.clamImg, x, z, PITCH, { ...K, ground: map.height }); };
  g.level = (lv, ...ids) => { for (const d of ids.length ? ids.map(g.who) : g.party.list) { while (d.lv < lv) grow(d); d.hp = d.hpMax; d.ap = d.apMax; } }; g.rest_ = () => { for (const d of g.party.list) { d.hp = d.hpMax; d.ap = d.apMax; } };
}
// 躺在床上睡覺的人：床是 room.js 的，這裡只放枕頭上的頭（從走路圖剪下來、把眼睛閉上）和蓋著被子的隆起
export function sleeper(map, img, x, z, who, q0 = 'blue') {
  const w = 40, h = 37, D = den(img), [c, g] = canvas(w * D, h * D); g.drawImage(img, 28 * D, 35 * D, w * D, h * D, 0, 0, w * D, h * D); g.scale(D, D); const E = SHUT[who]; if (E) for (const [ex, ey, ew] of E.eyes) { g.fillStyle = E.skin; g.fillRect(ex, ey - 1, ew, 3); g.fillStyle = E.line; g.fillRect(ex, ey + 1, ew, 1); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / APX, h / APX).rotateX(-1.1), new THREE.MeshStandardMaterial({ map: pixTex(c), alphaTest: .5, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 })); m.position.set(x, .72, z - .66); const bg = new THREE.SphereGeometry(.42, 18, 10), U = bg.attributes.uv, V = bg.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, V.getX(i) + .5, V.getZ(i) * 1.4 + .5); const b = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: cloth(...PLAID[q0]), roughness: 1 })); b.scale.set(.98, .24, 1.62); b.position.set(x, .47, z + .30); b.castShadow = true; const q = new THREE.Group(); q.add(m, b); map.scene.add(q); return q;
}
const SHUT = { patia: { skin: '#fcdcc0', line: '#5a3a34', eyes: [[14, 25, 4], [22, 25, 4]] }, doulun: { skin: '#fbd3a4', line: '#4a2c28', eyes: [[15, 20, 4], [22, 20, 4]] } };
