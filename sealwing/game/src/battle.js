// 集氣條戰鬥（規則照原作影片量出來的，見 docs/battle.md）：
// 每人一條集氣條，滿了變紅、可以下指令。選指令的時候其他人和敵人的條不會停，只是慢成三分之一，像在屏氣凝神；出手的人跑回原位，自己的條才重新開始跑。
// 兩個人接連打中同一隻，HIT 會一直往上加、傷害也跟著變大。敵人腳下的方格變成紅色驚嘆號＝牠快要出手了。
import * as THREE from 'three';
import { Sprite, Beast } from './actor.js';
import { HOMES, SPOTS, floorY } from './arena.js';
import { say, wait, tween, until, shake, fade, view, toast } from './director.js';
import { slash, stab, burst, dust, bolt } from './fx.js';
import { stage } from './dialog.js';
import { sfx, playMusic } from './audio.js';
import { FACES } from './faces.js';
import { F, DASH, BREATH, CUT, SLOW, CHAIN, STEP, SKILLS, ITEMS, FOES, need, stat, armor, quick, grow } from './data.js';

const $ = s => document.querySelector(s), BW = 192, BH = 176, COLS = 11, v = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a);
export class Fighter extends Sprite {                        // 戰鬥小人：一律面向左邊
  constructor(scene, img, pitch) { super(scene, img, BW, BH, 0, 0, pitch, 1, floorY); this.tall = 1.75; this.scene = scene; this.f = -1; this.show(false); this.ghosts = []; this.gi = 0; this.gt = 0; }
  frame(i) { if (i === this.f) return; this.f = i; this.cell(i % COLS, i / COLS | 0); }
  ghost(tint = 0x8fa4e8, rot = 0) {                                    // 殘影
    if (this.ghosts.length < 9) { const t = this.tex.clone(), m = new THREE.Mesh(this.mesh.geometry, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, alphaTest: .02, side: THREE.DoubleSide })); t.version = 1; m.renderOrder = 2; this.scene.add(m); this.ghosts.push({ m, t, a: 0 }); }
    const o = this.ghosts[this.gi++ % 9]; if (!o) return; o.t.offset.copy(this.tex.offset); o.m.position.copy(this.mesh.position); o.m.position.z -= .02; o.m.scale.copy(this.mesh.scale); o.m.rotation.z = rot; o.m.material.color.set(tint); o.a = .5; o.m.visible = true;
  }
  fadeGhosts(dt) { for (const o of this.ghosts) { o.a -= dt * 1.7; o.m.visible = o.a > 0; o.m.material.opacity = Math.max(0, o.a); } }
}

// 打贏的時候說的話
const CHEER = { patia: ['萬歲！贏了贏了！', '嘿嘿，我很厲害吧？', '哈哈哈，真好玩！'], doulun: ['……結束了。', '哼，就這點本事？', '別擋在我前面。'], alus: ['呼……結束了。', '……好險。', '一場硬仗。'], claire: ['我們贏了。', '這樣就可以了嗎？', '大家都沒事吧？'], begg: ['唉呀……我的腰……', '老人家也是很有用的！', '別欺負老人啊。'], fion: ['……結束了呢。', '大地聽得見我的話。', '手腳俐落，真好。'] };
// 人形的敵人：跟我方用同一套動作，只是左右翻過來。倒下時單膝跪地，不會碎掉
class Rival extends Fighter {
  constructor(scene, img, x, z, ground) { super(scene, img, .60); this.x = x; this.z = z; this.ground = ground; this.size = 1; this.wide = .34; this.squash = 0; this.rival = true; this.flip = true; this.frame(F.idle); this.sync(); this.show(true); }
  pose() {} sync() { this.place(); this.mesh.scale.x = this.flip ? -1 : 1; }
  dispose() { for (const o of this.ghosts) { o.m.removeFromParent(); o.m.material.dispose(); o.t.dispose(); } this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
}

// arenas：戰場（cave 洞穴、grove 森林……），每張地圖開打時指定用哪一個；pics：怪物的圖；heat：開打前先把怪物的圖放進顯示卡
export function makeBattle({ arenas, pics, party, fighters, cam, heat }) {
  let arena = arenas.cave, S = arena.scene; const move = k => { arena = arenas[k] || arenas.cave; if (S === arena.scene) return; S = arena.scene; for (const f of Object.values(fighters)) { f.enter(arena); f.scene = S; for (const o of f.ghosts) S.add(o.m); } };
  const ui = $('#bt'), plates = $('#bt .plates'), bag = party.bag; let B = null;

  const at = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight]; };
  const pop = (cls, text, x, y, z, ms = 900) => { const e = document.createElement('div'), [X, Y] = at(x, y, z); e.className = 'pop ' + cls; e.textContent = text; e.style.left = X + 'px'; e.style.top = Y + 'px'; ui.append(e); setTimeout(() => e.remove(), ms); };
  // 誰說了什麼：頭像加一句話，浮在他頭上，不打斷戰鬥
  const note = (u, text, face = 'calm', ms = 1700) => { $(`#bt .note[data-u="${u.d.id}"]`)?.remove(); const e = document.createElement('div'), [X, Y] = at(u.home[0], u.s.tall + .15, u.home[1]); e.className = 'note'; e.dataset.u = u.d.id; e.innerHTML = `<img alt=""><b>${u.d.name}</b><p></p>`; e.querySelector('img').src = FACES[u.d.name][face] || FACES[u.d.name].calm; e.querySelector('p').textContent = text; e.style.left = Math.min(innerWidth - 20, X) + 'px'; e.style.top = Math.max(Y - innerHeight * .05, innerHeight * .285) + 'px'; ui.append(e); setTimeout(() => e.remove(), ms); };
  const fallen = () => B.units.filter(u => u.d && u.state === 'down');
  const live = side => B.units.filter(u => u.side === side && u.hp > 0), over = () => !B || B.over;

  // ── 畫面上的資料
  function drawParty() { for (const u of B.units) if (u.row) { u.row.querySelector('.hp').innerHTML = `<b>${Math.ceil(u.hp)}</b>/ ${u.hpMax}`; u.row.classList.toggle('low', u.hp <= u.hpMax * .3); } }
  function bars() {
    for (const u of B.units) {
      if (u.row) { u.fill.style.transform = `scaleX(${u.hp > 0 ? Math.max(0, u.gauge) : 0})`; u.row.classList.toggle('full', u.state === 'ready'); u.row.classList.toggle('sel', B.menu?.u === u); }
      else if (u.hp > 0) { const [x, y] = at(u.s.x, arena.height(u.s.x, u.s.z) - .16, u.s.z); u.plate.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; u.bar.style.transform = `scaleX(${u.hp / u.hpMax})`; u.plate.classList.toggle('warn', u.state === 'warn'); }
    }
  }
  const options = m => m.stage === 'root' ? [['攻擊', 1], ['防禦', 1], ['特技', 1], ['道具', Object.entries(bag).some(([k, n]) => n > 0 && !ITEMS[k].key)], ['逃跑', B.canFlee]]
    : m.stage === 'skill' ? m.u.d.skills.map(k => { const s = SKILLS[k]; return [s.name, m.u.d.ap >= s.ap && m.u.d.xp >= s.xp, `AP ${s.ap}　XP ${s.xp}`, s.tip, k]; })
      : m.stage === 'item' ? Object.entries(bag).filter(([k, n]) => n > 0 && !ITEMS[k].key).map(([k, n]) => [ITEMS[k].name, !ITEMS[k].up || fallen().length > 0, `× ${n}`, ITEMS[k].tip, k]) : [];
  function drawMenu() {
    const m = B.menu, c = $('#bt .cmd'), s = $('#bt .sub'), card = $('#bt .card'); c.classList.toggle('on', !!m); card.classList.toggle('on', !!m); s.classList.toggle('on', !!m && (m.stage === 'skill' || m.stage === 'item')); ui.classList.toggle('slow', !!m); $('#bt .ptr').hidden = !(m && m.stage === 'target'); if (!m) return;
    const d = m.u.d; card.querySelector('img').src = FACES[d.name].calm; card.querySelector('.st').innerHTML = `<b>${d.name}</b><span>LEVEL ${d.lv}</span><span>HP <i>${Math.ceil(m.u.hp)}</i>/ ${m.u.hpMax}</span><span>AP <i>${d.ap}</i>/ ${d.apMax}</span><span>XP <i>${d.xp}</i>/ 100</span>`;
    const list = (box, opts, on) => { box.innerHTML = ''; opts.forEach(([t, ok, r, tip], i) => { const e = document.createElement('div'); e.className = `${ok ? '' : 'no'} ${i === on ? 'on' : ''}`; e.innerHTML = `<span>${t}</span>${r ? `<em>${r}</em>` : ''}`; e.onpointerdown = q => { q.stopPropagation(); if (box === c && m.stage !== 'root') { for (const u of B.units) paint(u, 0); m.stage = 'root'; } m.i = i; choose(); }; e.onpointerenter = () => { if ((box === c) === (m.stage === 'root') && m.i !== i) { m.i = i; drawMenu(); } }; box.append(e); if (i === on && tip) { const p = document.createElement('p'); p.textContent = tip; e.after(p); } }); };
    list(c, options({ ...m, stage: 'root' }), m.stage === 'root' ? m.i : m.root); if (m.stage === 'skill' || m.stage === 'item') list(s, options(m), m.i);
  }
  function openMenu(u) { B.menu = { u, stage: 'root', i: 0, root: 0 }; B.held = false; drawMenu(); if (B.tip) { $('#hint').innerHTML = B.tip; $('#hint').classList.add('on'); } }
  function closeMenu() { if (!B.menu) return; B.menu.u.s.flash.value = 0; for (const u of B.units) paint(u, 0); B.menu = null; drawMenu(); $('#hint').classList.remove('on'); }
  const paint = (u, k) => { const c = u.s.mesh.material.color; c.set(u.tint); if (k) c.lerp(new THREE.Color(3, .25, .2), k); };
  function command(kind, t, key) { const u = B.menu.u; closeMenu(); B.queue.splice(B.queue.indexOf(u), 1); u.guard = false; ({ atk: () => attack(u, t), skill: () => SKILL[key](u, t), item: () => useItem(u, t, key), guard: () => guard(u), run: () => runAway(u) })[kind](); }
  function target(m, side, then, dead = false) { m.back = { stage: m.stage, i: m.i }; m.stage = 'target'; m.side = side; m.then = then; m.dead = dead; m.list = (dead ? fallen() : live(side)).sort((a, b) => side ? a.s.z - b.s.z : a.s.x - b.s.x); m.i = Math.max(0, side ? m.list.indexOf(B.last) : m.list.indexOf(m.u)); drawMenu(); }
  function choose() {
    const m = B.menu; if (!m) return;
    if (m.stage === 'target') { const t = m.list[m.i]; if (!t || t.hp <= 0 !== m.dead) return; sfx('ok'); if (m.side) B.last = t; m.then(t); return; }
    const o = options(m)[m.i]; if (!o) return; if (!o[1]) { sfx('no'); if (m.stage === 'root') toast(m.i === 4 ? '這一場不能逃！' : '身上沒有道具。', 1.2); else toast(m.stage === 'item' ? '沒有人倒下，用不到。' : 'AP 或 XP 不夠。', 1.2); return; }
    sfx('ok');
    if (m.stage === 'root') { m.root = m.i; if (m.i === 0) target(m, 1, t => command('atk', t)); else if (m.i === 1) command('guard'); else if (m.i === 4) command('run'); else { m.stage = m.i === 2 ? 'skill' : 'item'; m.i = 0; drawMenu(); } }
    else if (m.stage === 'skill') { if (SKILLS[o[4]].self || SKILLS[o[4]].all) command('skill', m.u, o[4]); else if (SKILLS[o[4]].up && !fallen().length) sfx('no'); else target(m, SKILLS[o[4]].hp || SKILLS[o[4]].ally ? 0 : 1, t => command('skill', t, o[4]), !!SKILLS[o[4]].up); } else target(m, 0, t => command('item', t, o[4]), !!ITEMS[o[4]].up);
  }
  function back() {
    const m = B.menu; if (!m) { if (B.queue.length) { openMenu(B.queue[0]); } return; } sfx('move');
    if (m.stage === 'target') { for (const u of B.units) paint(u, 0); Object.assign(m, m.back); drawMenu(); } else if (m.stage !== 'root') { m.stage = 'root'; m.i = m.root; drawMenu(); } else { closeMenu(); B.held = true; }   // 先等等：讓條繼續跑，等另一個人也滿了再一起上
  }
  function key(code) {
    if (B?.go) { if (['KeyZ', 'Enter', 'Space'].includes(code)) B.go(); return; } if (!B || B.over || B.talk) return;
    const m = B.menu, d = { ArrowUp: -1, KeyW: -1, ArrowLeft: -1, KeyA: -1, ArrowDown: 1, KeyS: 1, ArrowRight: 1, KeyD: 1 }[code];
    if (['KeyZ', 'Enter', 'Space'].includes(code)) { if (m) choose(); else if (B.queue.length) openMenu(B.queue[0]); } else if (code === 'KeyX' || code === 'Backspace') back();
    else if (code === 'Tab' && m && B.queue.length > 1) { sfx('move'); B.queue.push(B.queue.shift()); closeMenu(); openMenu(B.queue[0]); }
    else if (d && m) { const n = m.stage === 'target' ? m.list.length : options(m).length; if (m.stage === 'target') for (const u of B.units) paint(u, 0); if (n > 1) sfx('move'); m.i = (m.i + d + n) % n; drawMenu(); }
  }

  // ── 打中
  const gainXp = (u, n) => { if (u.d) u.d.xp = Math.min(100, u.d.xp + n); };
  function hit(u, t, base, o = {}) {
    if (t.hp <= 0) return; const linked = B.clock - (t.hitAt ?? -9) < CHAIN; t.chain = linked ? t.chain + 1 : 1; t.hitAt = B.clock; const n = t.chain, mul = Math.min(2, 1 + STEP * (n - 1)), dmg = Math.max(1, Math.round(base * rnd(.88, 1.14) * mul * (t.guard ? .4 : 1) * (t.shell > 0 ? (t.shell--, .5) : 1) * (t.soft || 1) * (u.k?.fiery ? B.sea ? 1.2 : B.wet ? .62 : 1 : 1) * (t.d ? armor(t.d) : 1)));
    t.hp = Math.max(t.d && B.safe ? 1 : 0, t.hp - dmg); if (t.d) t.d.hp = t.hp; const s = t.s, y = s.tall * .55;
    pop(t.side ? 'dmg' : 'dmg me', dmg, s.x + (t.side ? [-.42, .1, -.1, .4][n % 4] : 0), s.mesh.position.y + s.tall * .75, s.z); if (t.side && n > 1) { pop('hits', `${n} HIT!!`, s.x + .9, s.mesh.position.y + s.tall + .75, s.z, 1000); B.best = Math.max(B.best, n); }
    tween(.16, k => { s.flash.value = (1 - k) * (t.side ? .42 : .8); }); shake(t.side ? .16 + Math.min(.3, n * .04) : .3); B.stop = .045 + Math.min(.05, n * .008); if (u.side === 0) gainXp(u, n > 1 ? 6 : 5); gainXp(t, 8);
    if (t.side) { sfx(s.rival ? 'hit' : 'crack'); burst(arena.air, s.x + .2, s.mesh.position.y + y, s.z + .3, { n: 7 + n, glow: 1.3, ...(s.rival ? { color: [0xffe2b8, 0xffffff] } : {}) }); if (t.state !== 'act') { if (s.rival) t.hurt = .34; else if (t.hp > 0) s.play('hurt', true); } if (t.hp > 0) tween(.18, k => { s.squash = .3 * (1 - k); }); }
    else { sfx(t.guard ? 'guard' : 'hit'); burst(arena.air, s.x, s.mesh.position.y + y, s.z + .2, { n: 8, color: [0xffe2b8, 0xffffff], glow: 1.8 }); if (t.state !== 'act' && !t.guard) { t.hurt = .34; } }
    drawParty(); if (t.hp <= 0) fall(t, u); return dmg;
  }
  // 打倒的當下就拿錢和經驗：下最後一刀的人拿全部，其他人一半；夠了當場升級
  function reward(t, by) {
    const K = t.k, money = Math.round(K.money * rnd(.85, 1.2)), drop = Math.random() < K.loot * .5; party.money += money; B.money += money; if (drop) { bag.heal++; B.drop++; } if (by?.d) { B.closer = by; note(by, `拿到 ${money} 賽格${drop ? '、恢復劑' : ''}。`); }
    for (const u of live(0)) { const d = u.d; d.exp += u === by ? K.exp : Math.ceil(K.exp / 2); while (d.exp >= need(d.lv)) { d.exp -= need(d.lv); grow(d); u.hpMax = d.hpMax; u.hp = d.hp = Math.min(d.hpMax, u.hp + 10); levelUp(u); } }
    drawParty();
  }
  async function levelUp(u) { await until(() => !B || u.state !== 'act'); await wait(.12); if (!B) return; sfx('item'); pop('lv', 'LEVEL UP', u.s.x, u.s.mesh.position.y + u.s.tall + .35, u.s.z, 1500); for (const k of u.d.fresh?.splice(0) || []) note(u, `學會了特技【${SKILLS[k].name}】！`, 'calm', 2600); for (let i = 0; i < 26 && B; i++) { const a = i * .7; burst(arena.air, u.s.x + Math.cos(a) * .5, u.s.mesh.position.y + .1 + i * .02, u.s.z + .1 + Math.sin(a) * .2, { n: 1, v: .2, up: 2.6, g: -.4, size: .06, life: .7, color: [0x9fd0ff, 0xffffff], glow: 2.2 }); await wait(.025); } }
  // 怪物倒下：翻倒在地上，停一下，再從下往上散掉
  async function topple(s) { const h = s.hop, air = arena.air; s.play('fall', true); s.squash = 0; burst(air, s.x, s.mesh.position.y + .4 * s.size, s.z + .1, { n: 14, v: 2.6, up: 3.4, size: .1 * Math.max(.7, s.size), life: .7, glow: 1.1 }); await tween(.4, k => { s.hop = h * (1 - k * k); s.sync(); }); dust(air, s.x, s.z); sfx('land'); await wait(.45); s.mesh.castShadow = false; await tween(.45, k => { s.melt(k); s.shadow.material.opacity = 1 - k; }); s.show(false); }
  function fall(t, by) {
    if (t.side && t.s.rival) { reward(t, by); sfx('land'); shake(.35); t.state = 'dead'; t.plate.remove(); t.s.hop = 0; t.s.place(); t.s.frame(F.down); dust(arena.air, t.s.x, t.s.z); }
    else if (t.side) { reward(t, by); sfx('break'); shake(.5); t.state = 'dead'; t.plate.remove(); topple(t.s); }
    else { t.state = 'down'; t.gauge = 0; t.guard = false; const i = B.queue.indexOf(t); if (i >= 0) B.queue.splice(i, 1); if (B.menu?.u === t) closeMenu(); }
    if (B.menu?.stage === 'target') { const m = B.menu; m.list = m.list.filter(u => u.hp > 0 !== m.dead); if (!m.list.length) { closeMenu(); } else { m.i = Math.min(m.i, m.list.length - 1); drawMenu(); } }
    if (!live(1).length) B.over = 'win'; else if (!live(0).length) B.over = 'lose'; if (B.over) closeMenu();
  }

  // 一刀的中間格：raise＝起手舉起來到快砍中（t 秒），lower＝砍中之後甩過去、收回來（t 秒）
  // 出刀的節奏。BEAT：每一格停幾秒（起手、舉到底、半路｜砍中、過去、收到底、回來）；蓄力久、揮得快、收刀停一下。沒寫的人照原來平均分
  const BEAT = { doulun: [.05, .13, .025, .075, .03, .14, .05], patia: [.04, .09, .02, .07, .025, .1, .045], alus: [.06, .15, .025, .08, .03, .16, .055], claire: [.05, .14, .02, .08, .03, .12, .06] };      // 派蒂亞輕快、阿路思沉重；克蕾亞用刺的（平刺、往上刺輪流），收手瞄準停久一點、刺出去最快
  const MAN = [.04, .10, .02, .075, .025, .10, .04];          // 人形的敵人：總長跟以前一樣（.4 秒），只是蓄力、收刀停久一點，揮的那幾格變快
  const raise = async (s, q, t, b) => { for (const [i, k] of [[0, .32], [CUT.up, .42], [2, .26]]) { s.frame(q + i); await wait(b ? b[i] : t * k); } };
  const lower = async (u, q, t, b) => { for (const [i, k] of [[CUT.hit, .26], [4, .18], [5, .36], [CUT.last, .2]]) { if (u.hp > 0) u.s.frame(q + i); await wait(b ? b[i] : t * k); } };
  // 人形的敵人：跑過來砍，再跳回去
  async function swing(u, aim) {
    begin(u); const s = u.s, a = live(0), rest = a.filter(q => q.state !== 'act'), t = aim || (rest.length ? rest : a)[Math.random() * (rest.length || a.length) | 0]; if (!t) { end(u); return; } sfx('dash'); await dash(u, t.s.x - .8, t.s.z + .1, 11);
    const sets = u.k.hits > 1 ? [F.a, F.b] : [F.a]; for (const q of sets) { if (u.hp <= 0 || t.hp <= 0) break; await raise(s, q, .16, MAN); if (u.hp <= 0) break; s.frame(q + CUT.hit); sfx('slash'); slash(arena.air, t.s.x - .1, t.s.mesh.position.y + .8, t.s.z + .35, { size: (u.k.arc || 2.4) * .85, rot: q === F.a ? .5 : -.7, flip: q !== F.a, color: u.k.glow || 0xffd8b0 }); hit(u, t, rnd(...u.k.atk)); await lower(u, q, .24, MAN); }
    if (u.hp > 0) await home(u); end(u);
  }
  // ── 我方行動
  const pick = t => t?.hp > 0 ? t : live(1).sort((a, b) => Math.hypot(a.s.x - t.s.x, a.s.z - t.s.z) - Math.hypot(b.s.x - t.s.x, b.s.z - t.s.z))[0];
  function dash(u, tx, tz, speed = 13) {                     // 跑到某一點，後面拖著殘影
    const s = u.s; let run = 0; return until((o, dt) => { const dx = tx - s.x, dz = tz - s.z, d = Math.hypot(dx, dz), go = Math.min(d, speed * dt); if (d > .001) { s.x += dx / d * go; s.z += dz / d * go; } run += go; s.frame(F.run + (run / .21 | 0) % DASH); s.place(); if ((s.gt += dt) > .035) { s.gt = 0; s.ghost(u.side ? 0xd8a08f : undefined); } return d - go < .02 || u.side && u.hp <= 0; });
  }
  async function approach(u, t) {                             // 跑過去；半路目標倒了，就自動換最近的一隻
    sfx('dash'); for (; ;) { t = pick(t); if (!t) return null; const side = (t.slot = (t.slot || 0) + 1) % 2; await dash(u, t.s.x + .62 * t.s.wide + .54, t.s.z + (side ? .14 : -.3)); if (t.hp > 0) return t; if (over()) return null; }
  }
  async function home(u) { const s = u.s, X = s.x, Z = s.z, [hx, hz] = u.home; s.frame(F.idle); sfx('leap'); await tween(.36, k => { s.x = X + (hx - X) * k; s.z = Z + (hz - Z) * k; s.hop = 3.2 * k * (1 - k); s.place(); if ((s.gt += .016) > .05) { s.gt = 0; s.ghost(); } }); s.hop = 0; s.place(); }
  const begin = u => { u.state = 'act'; u.gauge = 0; B.busy++; if (u.side && u.burn > 0 && u.hp > 0) { u.burn--; for (let i = 0; i < 10; i++) burst(arena.air, u.s.x + rnd(-.4, .4), u.s.mesh.position.y + i * .14, u.s.z + .2, { n: 3, v: .5, up: 2.6, g: 1, size: .17, life: .5, color: [0xffd27a, 0xff4a1a], glow: 3.4 }); hit(u.burner, u, u.burnd * lava()); } }, end = u => { B.busy--; if (u.hp > 0) u.state = 'wait'; };
  async function cut(u, t, set, base, o) {                    // 一刀：蓄勢 → 斬 → 收
    const s = u.s, b = BEAT[u.d.id]; await raise(s, set, .1, b); s.frame(set + CUT.hit); sfx(o.stab ? 'stab' : u.d.id === 'patia' ? 'knife' : 'slash'); if (t.hp > 0 || o.over) { if (o.bolt) { sfx('steal'); bolt(arena.air, t.s.x + .1, t.s.mesh.position.y + .5 * t.s.size + .15, t.s.z + .4); } if (o.stab) stab(arena.air, t.s.x + (set === LOW ? .55 : .25), t.s.mesh.position.y + (set === F.b ? 1.2 : set === LOW ? .35 : .51) * u.s.tall, t.s.z + .35, { ...o, rot: set === F.b ? .36 : set === LOW ? -.42 : 0, size: set === LOW ? 1.7 : 2.6 }); else slash(arena.air, t.s.x + .1, t.s.mesh.position.y + .6 * t.s.size + .1, t.s.z + .35, { ...o, size: (o.size || 2) * .78 }); hit(u, t, base); } await lower(u, set, .21, b);
  }
  const LOW = 44;                                            // 克蕾亞往下刺的那 7 格：矮的敵人用，平刺會從牠頭上飛過去（看起來刺到才算刺到）
  const ARC = { alus: [{ size: 2.7, rot: .5, color: 0xcfe0ff }], claire: [{ stab: true, color: 0xffc890 }], begg: [{ size: 1.6, rot: .5, color: 0xd8c0ff }], patia: [{ size: 1.9, rot: .4, color: 0xb8ffd0 }, { size: 1.7, rot: 2.2, color: 0xb8ffd0 }], doulun: [{ size: 2.6, rot: .5 }, { size: 2.6, rot: -.7, flip: true }] };
  async function attack(u, t) {
    begin(u); t = await approach(u, t); if (t) { const first = ARC[u.d.id][0], q = !first.stab ? F.a : t.s.tall < u.s.tall * .5 ? LOW : t.s.tall >= u.s.tall && (u.turn = !u.turn) === false ? F.b : F.a; await cut(u, t, q, stat(u.d, 'atk'), first); if (u.d.hits > 1 && t.hp > 0) await cut(u, t, F.b, stat(u.d, 'atk'), ARC[u.d.id][1]); } await home(u); end(u);
  }
  const pay = (u, k) => { u.d.ap -= SKILLS[k].ap; u.d.xp -= SKILLS[k].xp; };
  // 火海：戰場的地面鋪一層流動的岩漿，打完就收掉
  const lava = () => B.sea ? 1.5 : B.wet ? .7 : 1; let magma; const sea = (on, wet) => { if (!magma) { magma = new THREE.Mesh(new THREE.PlaneGeometry(34, 22, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, k: { value: 0 }, w: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 p; uniform float time, k, w; float h(vec2 q){ vec3 h3 = fract(q.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 q = floor(p.xz * 16.) / 16.; float t = floor(time * 10.) / 10., a = n(q * .9 + vec2(t * .22, -t * .12)) * .6 + n(q * 2.3 - vec2(t * .3, t * .1)) * .4, v = smoothstep(.055, .0, abs(a - .5)), b = smoothstep(.5, .8, a); vec3 c = mix(vec3(.075, .016, .014), vec3(.95, .20, .03), v) + vec3(.13, .018, .0) * b; c = mix(c, vec3(.03, .12, .22) + vec3(.34, .60, .72) * v * .6 + vec3(.02, .08, .12) * b, w); gl_FragColor = vec4(c, .82 * k * smoothstep(12., 7., length(p.xz * vec2(.72, 1.)))); }` })); magma.renderOrder = 1; magma.material.polygonOffset = true; magma.material.polygonOffsetFactor = -6; } B.sea = on && !wet; B.wet = !!(on && wet); magma.material.uniforms.w.value = wet ? 1 : 0; if (on) B.soil = false; if (magma.parent !== arena.scene) { magma.removeFromParent(); arena.scene.add(magma); } magma.position.y = .10; magma.visible = on; if (on) tween(.8, k => { magma.material.uniforms.k.value = k; }); };
  const SKILL = {
    async steal(u, t) {                                       // 神偷術：只偷，不扣血
      begin(u); pay(u, 'steal'); t = await approach(u, t); let msg = '哎呀，撲了個空……', face = 'worry';
      if (t) { await raise(u.s, F.b, .16); u.s.frame(F.b + CUT.hit); sfx('steal'); burst(arena.air, t.s.x + .3, t.s.mesh.position.y + .5 * t.s.size, t.s.z + .3, { n: 9, v: 1.6, up: 2.4, size: .07, color: [0xffe08a, 0xffffff], glow: 2 }); tween(.18, k => { t.s.squash = .5 * (1 - k); }); await wait(.3);
        if (t.stolen) msg = '牠身上已經空空如也了！'; else if (Math.random() < .2) msg = '什麼都沒有！'; else { t.stolen = true; face = 'grin'; if (Math.random() < .3 + (t.k.loot || 0)) { bag.heal++; msg = '哇，偷到了！是恢復劑！'; } else { const n = Math.round(t.k.money * rnd(.8, 1.3)); party.money += n; msg = `哇，偷到了！${n} 賽格！`; } } }
      note(u, msg, face, 2000); await home(u); end(u);
    },
    async four(u, t) {                                        // 四連擊：衝到面前，刀影散開蓄勢，再四下閃電般的連斬
      begin(u); pay(u, 'four'); t = await approach(u, t);
      if (t) { const s = u.s; s.frame(F.a); await wait(.04); s.frame(F.a + CUT.up); sfx('charge'); for (let i = 0; i < 9; i++) { s.ghost(0xc4d4ff, (i - 4) * .11); s.flash.value = i * .03; await wait(.055); } s.flash.value = 0;
        for (let i = 0; i < 4; i++) { if (t.hp <= 0) { const q = pick(t); if (q && i < 4) { t = q; await dash(u, t.s.x + .62 * t.s.wide + .54, t.s.z + .14, 20); } } await cut(u, t, i % 2 ? F.b : F.a, stat(u.d, 'atk'), { size: 3, rot: [.5, -.7, 1.1, -.1][i], flip: i % 2 === 1, color: 0x5a6cc0, bolt: true, over: true }); await wait(i ? .06 : .14); } }
      await home(u); end(u);
    },
    async triple(u, t) {                                      // 三連擊：衝到面前，舉劍蓄勢，連砍三下
      begin(u); pay(u, 'triple'); t = await approach(u, t);
      if (t) { const s = u.s; s.frame(F.a + CUT.up); sfx('charge'); for (let i = 0; i < 7; i++) { s.ghost(0xffd9a0, (i - 3) * .09); s.flash.value = i * .035; await wait(.05); } s.flash.value = 0;
        for (let i = 0; i < 3; i++) { if (t.hp <= 0) { const q = pick(t); if (!q) break; t = q; await dash(u, t.s.x + .62 * t.s.wide + .54, t.s.z + .14, 20); } await cut(u, t, i % 2 ? F.b : F.a, stat(u.d, 'atk') * (i === 2 ? 1.4 : 1), { size: i === 2 ? 3.5 : 2.9, rot: [.5, -.7, 1.2][i], flip: i === 1, color: 0xffd07a, bolt: i === 2, over: true }); await wait(.08); } }
      await home(u); end(u);
    },
    async roar(u) {                                           // 大吼：全體敵人的集氣條退回去，正要出手的也被打斷
      begin(u); pay(u, 'roar'); u.s.frame(F.cast); sfx('charge'); pop('name', '大吼', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); await wait(.4); u.s.frame(F.use); sfx('smash'); shake(.8);
      for (let i = 0; i < 26; i++) { const a = Math.PI * (.62 + .76 * i / 25); burst(arena.air, u.s.x + Math.cos(a) * .5, u.s.mesh.position.y + 1.1 + Math.sin(a * 3) * .3, u.s.z + .3, { n: 1, v: .3, up: .2, g: 0, size: .1, life: .6, color: [0xffe6a8, 0xffffff], glow: 2.2, dir: [Math.cos(a) * 7, 0, 0] }); }
      for (const t of live(1)) if (t.state !== 'act') { t.state = 'wait'; t.gauge = Math.max(0, t.gauge - .6) * .5; if (t.s.rival) t.hurt = .5; tween(.3, k => { t.s.squash = .7 * (1 - k); }); pop('good', '嚇退', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); } await wait(.6); end(u);
    },
    async cheer(u, t) {                                       // 鼓舞：替同伴加 XP
      begin(u); pay(u, 'cheer'); note(u, t === u ? '不可以在這裡倒下……！' : `${t.d.name}，\n相信你！`, 'calm'); u.s.frame(F.cast); await wait(.45); u.s.frame(F.use); sfx('heal'); if (t.hp > 0) { t.d.xp = Math.min(100, t.d.xp + 60); pop('good', 'XP +60', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1200); for (let i = 0; i < 22; i++) burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + rnd(.1, 1.3), t.s.z + .1, { n: 1, v: .15, up: 1.8, g: -.6, size: .07, life: .9, color: [0xffd070, 0xffffff], glow: 2.4 }); } drawParty(); await wait(.5); end(u);
    },
    async rock(u, _, id = 'rock') {                                           // 落石：地面震動，石塊從上面砸下來，打到所有敵人；山崩：石頭多三倍、還燒著火
      const big = id !== 'rock', [mu, ad] = { rock: [1.15, 8], slide: [1.7, 24], rain: [2.2, 46] }[id], N = id === 'rain' ? 5 : big ? 3 : 1; begin(u); pay(u, id); u.s.frame(F.cast); sfx('charge'); pop('name', SKILLS[id].name, u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 14; i++) { const a = i * .9; burst(arena.air, u.s.x + Math.cos(a) * .7, u.s.mesh.position.y + .1 + i * .06, u.s.z + .1 + Math.sin(a) * .3, { n: 1, v: .1, up: .9, g: -.3, size: .08, life: .6, color: [0xd8b070, 0xa88050], glow: 1.8 }); await wait(.03); } u.s.frame(F.use); sfx('quake'); shake(.9);
      await Promise.all(live(1).map(async (t, i) => { await wait(.12 * i); const X = t.s.x, Z = t.s.z; for (let r = 0; r < N; r++) { const o = big ? (r - (N - 1) / 2) * 1.0 / (N > 3 ? 2 : 2) : 0; await tween(big ? .22 : .32, k => { burst(arena.air, X + o + rnd(-.15, .15), 4.6 - 4 * k * k, Z + .2, { n: big ? 5 : 3, v: .3, up: 0, g: 3, size: big ? .3 : .2, life: .25, color: big ? [0xffa04a, 0x7a5038] : [0x9a7a54, 0x6a5038], glow: big ? 1.8 : .8 }); }); if (big && r < N - 1) { shake(.6); sfx('break'); burst(arena.air, X + o, t.s.mesh.position.y + .2, Z + .3, { n: 14, v: 2.4, up: 3, size: .14, life: .6, color: [0xffa050, 0x7a5c3e], glow: 1.2 }); } } if (t.hp > 0) { hit(u, t, (stat(u.d, 'atk') * mu + ad) * (B.soil ? 1.5 : 1)); sfx('break'); burst(arena.air, X, t.s.mesh.position.y + .3, Z + .3, { n: 18, v: 2.6, up: 3, size: .13, life: .7, color: [0xb08c60, 0x7a5c3e], glow: .9 }); } })); await wait(.35); end(u);
    },
    slide(u) { return this.rock(u, 0, 'slide'); }, rain(u) { return this.rock(u, 0, 'rain'); },
    async earth_(u, id, col) { begin(u); pay(u, id); u.s.frame(F.cast); sfx('charge'); pop('name', SKILLS[id].name, u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 16; i++) { const a = i * .9; burst(arena.air, u.s.x + Math.cos(a) * .7, u.s.mesh.position.y + .1 + i * .06, u.s.z + .1 + Math.sin(a) * .3, { n: 1, v: .1, up: .9, g: -.3, size: .09, life: .6, color: col, glow: 2 }); await wait(.03); } u.s.frame(F.use); },
    async soil(u) {                                           // 大地島：地面整片隆起來，石柱一排一排衝出來；之後石頭的特技變強
      await this.earth_(u, 'soil', [0xe0c070, 0xa07a40]); sfx('quake'); shake(1); sea(false); B.soil = true;
      for (let i = 0; i < 20; i++) { const x = 5 - i * .55; for (const z of [-1.6, .4, 2.4]) burst(arena.air, x + rnd(-.3, .3), .1, z + rnd(-.4, .4), { n: 5, v: .6, up: 3.6, g: 7, size: .24, life: .7, color: [0xc8a060, 0x7a5c3a], glow: 1 }); await wait(.02); } for (const t of live(1)) { hit(u, t, (stat(u.d, 'atk') * 1.0 + 16) * 1.5); sfx('break'); await wait(.06); } await wait(.4); end(u);
    },
    async bog(u) {                                            // 沼澤術：敵人腳下變成爛泥，集氣變慢
      await this.earth_(u, 'bog', [0x8aa060, 0x4a5a34]); sfx('splash'); for (const t of live(1)) { if (!t.bog) { t.bog = true; t.spd *= .6; } pop('good', '變慢', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); for (let i = 0; i < 16; i++) burst(arena.air, t.s.x + rnd(-.8, .8), t.s.mesh.position.y + .05, t.s.z + rnd(-.1, .5), { n: 1, v: .3, up: 1, g: 2, size: .16, life: .8, color: [0x6a7a44, 0x3e4a2c], glow: .8 }); } await wait(.6); end(u);
    },
    async rot(u, t) {                                         // 腐蝕術：那一隻之後受的傷變多
      await this.earth_(u, 'rot', [0xb0d060, 0x6a8a3a]); sfx('flee'); t = pick(t); if (t) { t.soft = 1.35; pop('good', '防禦下降', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); tween(.4, k => { t.s.squash = .5 * (1 - k); }); for (let i = 0; i < 24; i++) burst(arena.air, t.s.x + rnd(-.5, .5) * t.s.wide, t.s.mesh.position.y + rnd(.1, 1) * t.s.tall, t.s.z + .3, { n: 1, v: .3, up: .6, g: -.2, size: .12, life: .9, color: [0xc0e070, 0x5a7a30], glow: 1.4 }); } await wait(.6); end(u);
    },
    async hide(u, t) {                                        // 隱石術：石頭繞著同伴轉，擋掉一半的傷
      await this.earth_(u, 'hide', [0xe0d0a8, 0xa08a60]); sfx('guard'); if (t.hp > 0) { t.shell = 4; pop('good', '石頭護身', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1200); for (let i = 0; i < 26; i++) { const a = i * .5; burst(arena.air, t.s.x + Math.cos(a) * .6, t.s.mesh.position.y + .1 + i * .05, t.s.z + .1 + Math.sin(a) * .25, { n: 1, v: .05, up: .4, g: 0, size: .13, life: .8, color: [0xb0a080, 0x80705a], glow: 1 }); await wait(.012); } } await wait(.4); end(u);
    },
    async leaf(u) {                                           // 樹靈斬：樹根從敵人腳下竄出來纏住，阿路思衝過去一刀橫掃
      begin(u); pay(u, 'leaf'); u.s.frame(F.cast); sfx('charge'); pop('name', '樹靈斬', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 22; i++) { const a = i * .8; burst(arena.air, u.s.x + Math.cos(a) * .7, u.s.mesh.position.y + .1 + i * .06, u.s.z + .1 + Math.sin(a) * .3, { n: 2, v: .1, up: .9, g: -.3, size: .08, life: .7, color: [0xa8f080, 0xe8ffb0], glow: 2.4 }); u.s.flash.value = i * .012; await wait(.03); } u.s.flash.value = 0; u.s.frame(F.use); sfx('crack'); shake(.5);
      const L = live(1); for (let r = 0; r < 7; r++) { for (const t of L) for (const s of [-1, 1]) burst(arena.air, t.s.x + s * (.55 - r * .06), t.s.mesh.position.y + .1 + r * .2, t.s.z + .3, { n: 3, v: .25, up: .8, g: .4, size: .13, life: .6, color: [0x6a8a3a, 0xa8e060], glow: 1.3 }); await wait(.05); } const t0 = pick(L[0]); if (t0) { await dash(u, t0.s.x + .62 * t0.s.wide + .54, t0.s.z + .14, 20); u.s.frame(F.a + CUT.up); await wait(.12); u.s.frame(F.a + CUT.hit); sfx('slash'); slash(arena.air, t0.s.x + .3, t0.s.mesh.position.y + .9, t0.s.z + .5, { size: 4.6, rot: .1, color: 0xc8ff9a }); shake(.7); for (const t of L) if (t.hp > 0) { hit(u, t, stat(u.d, 'atk') * 1.5 + 30); for (let i = 0; i < 14; i++) burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + rnd(.2, 1.2), t.s.z + .3, { n: 1, v: 1.4, up: 1.6, g: 1.6, size: .1, life: .9, color: [0xa8e070, 0xe8ffb0], glow: 1.8 }); } u.s.frame(F.a + CUT.last); await wait(.3); } await home(u); end(u);
    },
    async volt(u, t) {                                        // 雷靈斬：天上先劈一道雷，人跟著閃電衝過去，兩刀各帶一道雷
      begin(u); pay(u, 'volt'); u.s.frame(F.cast); sfx('charge'); pop('name', '雷靈斬', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 18; i++) { burst(arena.air, u.s.x + rnd(-.6, .6), u.s.mesh.position.y + rnd(.1, 1.6), u.s.z + .2, { n: 1, v: .2, up: .8, g: 0, size: .07, life: .3, color: [0xfff080, 0xa8d8ff], glow: 3.4 }); u.s.flash.value = i * .014; await wait(.03); } u.s.flash.value = 0; t = pick(t);
      if (t) { sfx('snap'); for (let i = 0; i < 3; i++) { bolt(arena.air, t.s.x + rnd(-.2, .2), t.s.mesh.position.y + 1.3, t.s.z + .3); await wait(.05); } shake(.9); hit(u, t, stat(u.d, 'atk') * 1.3 + 30); await wait(.1); t = pick(t); if (t) { await dash(u, t.s.x + .62 * t.s.wide + .54, t.s.z + .14, 24); for (const q of [F.a, F.b]) if (t.hp > 0) await cut(u, t, q, stat(u.d, 'atk') * 1.2, { size: 3.2, rot: q === F.a ? .5 : -.7, flip: q !== F.a, color: 0xfff080, bolt: true, over: true }); } } await home(u); end(u);
    },
    async cure(u, t, id = 'cure') {                                        // 恢復術：派蒂亞在修道院學會的
      begin(u); pay(u, id); u.s.frame(F.cast); sfx('charge'); pop('name', SKILLS[id].name, u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 14; i++) { const a = i * .9; burst(arena.air, u.s.x + Math.cos(a) * .6, u.s.mesh.position.y + .2 + i * .07, u.s.z + .1 + Math.sin(a) * .25, { n: 1, v: .1, up: .9, g: -.3, size: .07, life: .6, color: [0xc8ffb0, 0xffffff], glow: 2.4 }); await wait(.03); }
      u.s.frame(F.use); sfx('heal'); if (t.hp > 0) { const n = Math.min(SKILLS[id].hp, t.hpMax - t.hp); t.hp += n; t.d.hp = t.hp; pop('good', `+${Math.ceil(n)}`, t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); for (let i = 0; i < 20; i++) burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + rnd(.1, 1.2), t.s.z + .1, { n: 1, v: .15, up: 1.8, g: -.6, size: .07, life: .9, color: [0xc8ffb0, 0xffffff], glow: 2.2 }); } drawParty(); await wait(.5); end(u);
    },
    async fire(u, t) {                                        // 火球：站在原地丟，不用跑過去
      begin(u); pay(u, 'fire'); u.s.frame(F.cast); sfx('charge'); pop('name', '火球', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 12; i++) { burst(arena.air, u.s.x - .5 + rnd(-.3, .3), u.s.mesh.position.y + 1.0 + rnd(-.3, .3), u.s.z + .2, { n: 2, v: .3, up: .5, g: -.5, size: .09, life: .35, color: [0xffb04a, 0xff6a2a], glow: 3 }); await wait(.035); }
      u.s.frame(F.use); sfx('leap'); t = pick(t); if (t) { const X = u.s.x - .6, Y = u.s.mesh.position.y + 1.0, Z = u.s.z + .2; await tween(.34, k => { for (let i = 0; i < 3; i++) burst(arena.air, X + (t.s.x - X) * k + rnd(-.1, .1), Y + (t.s.mesh.position.y + .5 - Y) * k + .7 * k * (1 - k), Z + (t.s.z + .2 - Z) * k, { n: 1, v: .4, up: .3, g: 0, size: .15, life: .28, color: [0xffd27a, 0xff7a2a], glow: 3.4 }); }); if (t.hp > 0) { hit(u, t, (stat(u.d, 'atk') * 1.7 + 12) * lava()); sfx('break'); burst(arena.air, t.s.x, t.s.mesh.position.y + .5, t.s.z + .3, { n: 26, v: 2.8, up: 3, size: .13, life: .6, color: [0xffc060, 0xff5a20], glow: 3 }); } }
      await wait(.3); end(u);
    },
    async flames(u, _, id = 'flames') {                                         // 火焰攻擊：一個敵人一顆火球
      begin(u); pay(u, id); u.s.frame(F.cast); sfx('charge'); pop('name', SKILLS[id].name, u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); const X = u.s.x - .4, Y = u.s.mesh.position.y + 1.3, Z = u.s.z + .2; if (id === 'storm') { sfx('gust'); for (let i = 0; i < 60; i++) { const a = i * .52, q = i / 60, r = .5 + q * 2.6; for (let j = 0; j < 3; j++) burst(arena.air, -2.4 + Math.cos(a + j * 2.1) * r, .1 + q * 3.6 * (j / 3 + .34), .4 + Math.sin(a + j * 2.1) * r * .5, { n: 2, v: .5, up: 1.2, g: -.8, size: .2, life: .55, color: [0xffd27a, 0xff4a1a], glow: 3.4 }); if (i % 2) await wait(.03); } shake(.9); sfx('blast'); } for (let i = 0; i < 18; i++) { const a = i * .7; burst(arena.air, X + Math.cos(a) * .6, Y + Math.sin(a) * .5, Z, { n: 2, v: .2, up: .5, g: -.5, size: .12, life: .35, color: [0xffc05a, 0xff5a20], glow: 3.2 }); await wait(.035); } u.s.frame(F.use); sfx('leap');
      await Promise.all(live(1).map(async (t, i) => { await wait(.1 * i); await tween(.36, k => { for (let j = 0; j < 3; j++) burst(arena.air, X + (t.s.x - X) * k + rnd(-.1, .1), Y + (t.s.mesh.position.y + .5 - Y) * k + 1.4 * k * (1 - k), Z + (t.s.z + .2 - Z) * k, { n: 1, v: .4, up: .3, g: 0, size: .16, life: .28, color: [0xffd27a, 0xff7a2a], glow: 3.4 }); }); if (t.hp > 0) { hit(u, t, (stat(u.d, 'atk') * { flames: 1.35, hell: 1.7, storm: 2.3 }[id] + { flames: 12, hell: 26, storm: 44 }[id]) * lava()); sfx('break'); burst(arena.air, t.s.x, t.s.mesh.position.y + .5, t.s.z + .3, { n: 24, v: 2.8, up: 3, size: .13, life: .6, color: [0xffc060, 0xff5a20], glow: 3 }); } })); await wait(.3); end(u);
    },
    async phoenix(u) {                                        // 不死鳥：全身著火，火鳥從右上角飛下來，掃過整個戰場再飛走
      begin(u); pay(u, 'phoenix'); u.s.frame(F.cast); sfx('charge'); pop('name', '不死鳥', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1400); note(u, '王家的火……燃燒吧！', 'stern', 1700);
      for (let i = 0; i < 40; i++) { const a = i * .6, r = 1.2 - i * .02; for (const o of [0, 3.14]) burst(arena.air, u.s.x + Math.cos(a + o) * r, u.s.mesh.position.y + .05 + i * .05, u.s.z + .1 + Math.sin(a + o) * r * .4, { n: 2, v: .1, up: 1.1, g: -.5, size: .13, life: .6, color: [0xffd27a, 0xff5a1a], glow: 3.4 }); u.s.flash.value = .3 * i / 40; await wait(.03); } u.s.flash.value = 0; u.s.frame(F.use); sfx('blast'); shake(.8);
      const bird = (x, y, z, w, s) => { const P = (px, py, n, sz, c) => burst(arena.air, x + px * s, y + py * s, z, { n, v: .18, up: .1, g: 0, size: sz * s, life: .22, color: c, glow: 3.6 }), hot = [0xfff2c0, 0xffc050], red = [0xffa030, 0xff4a14]; for (let i = 0; i <= 5; i++) P(-.5 + i * .2, .02 - i * .02, 2, .20, hot); P(-.72, .12, 3, .17, hot); P(-.92, .10, 1, .10, [0xffffff, 0xffe080]); for (let i = 1; i <= 9; i++) { const q = i / 9, yy = w * (q * 1.5 - q * q * .5), xx = -.1 + q * q * .9; P(xx, .1 + yy, 2, .24 * (1 - q * .45), q < .5 ? hot : red); if (i > 2) P(xx + .22, .1 + yy - .22 * Math.sign(w || 1) * q, 1, .18, red); } for (let i = 1; i <= 7; i++) for (const o of [-1, 0, 1]) P(.5 + i * .24, o * i * .07 + Math.sin(i * .9 + w * 3) * .05, 1, .20 - i * .014, red); }, done = new Set(); let t0 = 0;
      await tween(1.25, k => { const x = 6.2 - 12.6 * k, y = .9 + 3.1 * (2 * k - 1) ** 2; bird(x, y, .8, Math.sin(k * 21) * .95, 1.15); if (++t0 % 2) burst(arena.air, x + rnd(-.3, .3), .1, rnd(-1.6, 2.2), { n: 4, v: .6, up: 3.6, g: 1.5, size: .22, life: .6, color: [0xffd27a, 0xff4a1a], glow: 3.2 }); for (const t of live(1)) if (!done.has(t) && x < t.s.x + .3) { done.add(t); hit(u, t, (stat(u.d, 'atk') * 2.7 + 60) * lava()); sfx('break'); burst(arena.air, t.s.x, t.s.mesh.position.y + .5, t.s.z + .3, { n: 30, v: 3, up: 4, size: .16, life: .7, color: [0xffe090, 0xff5a20], glow: 3.2 }); } }); await wait(.5); end(u);
    },
    hell(u) { return this.flames(u, 0, 'hell'); }, storm(u) { return this.flames(u, 0, 'storm'); },
    async isle(u) {                                           // 火焰島：腳下一圈光，火柱掃過去，整塊地變成火海，之後火的特技變強
      begin(u); pay(u, 'isle'); u.s.frame(F.cast); sfx('charge'); pop('name', '火焰島', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 40; i++) { const a = i / 40 * 12.57; burst(arena.air, u.s.x + Math.cos(a) * .9, u.s.mesh.position.y + .08, u.s.z + .1 + Math.sin(a) * .5, { n: 2, v: .05, up: .7, g: -.4, size: .10, life: .7, color: [0xffd27a, 0xff6a2a], glow: 3.2 }); if (i % 2) await wait(.03); } u.s.frame(F.use); sfx('blast'); shake(1); sea(true);
      for (let i = 0; i < 26; i++) { const x = 5 - i * .45; for (const z of [-1.6, .4, 2.4]) burst(arena.air, x + rnd(-.3, .3), .1, z + rnd(-.4, .4), { n: 5, v: .7, up: 4.4, g: 2, size: .24, life: .6, color: [0xffd27a, 0xff4a1a], glow: 3.4 }); await wait(.02); } for (const t of live(1)) { hit(u, t, (stat(u.d, 'atk') * 1.0 + 16) * lava()); sfx('break'); await wait(.06); } await wait(.4); end(u);
    },
    async aid(u, _, id = 'aid') {                                            // 援隊術：全隊補血
      begin(u); pay(u, id); u.s.frame(F.cast); sfx('charge'); pop('name', SKILLS[id].name, u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); await wait(.5); u.s.frame(F.use); sfx('heal'); for (const t of live(0)) { const n = Math.min(SKILLS[id].heal, t.hpMax - t.hp); t.hp += n; t.d.hp = t.hp; pop('good', `+${Math.ceil(n)}`, t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); for (let i = 0; i < 16; i++) burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + rnd(.1, 1.2), t.s.z + .1, { n: 1, v: .15, up: 1.8, g: -.6, size: .07, life: .9, color: [0xc8ffb0, 0xffffff], glow: 2.2 }); } drawParty(); await wait(.6); end(u);
    },
    aid2(u) { return this.aid(u, 0, 'aid2'); }, cure2(u, t) { return this.cure(u, t, 'cure2'); },
    async water(u) {                                          // 水性術：水從腳下漫開，把整個戰場蓋過去
      await this.earth_(u, 'water', [0xc8f0ff, 0x58b0f0]); sfx('splash'); shake(.6); sea(true, true); for (let i = 0; i < 24; i++) { const x = 4.5 - i * .46; for (const z of [-1.6, .4, 2.4]) burst(arena.air, x + rnd(-.3, .3), .1, z + rnd(-.4, .4), { n: 5, v: .7, up: 3.4, g: 6, size: .2, life: .6, color: [0xe0f8ff, 0x58b0f0], glow: 1.8 }); await wait(.02); } for (const t of live(1)) { hit(u, t, stat(u.d, 'atk') * 1.1 + 40); await wait(.06); } await wait(.4); end(u);
    },
    async haste(u, t) {                                       // 敏捷術：一圈一圈的風繞著腳
      await this.earth_(u, 'haste', [0xd8ffe8, 0x80e0b0]); sfx('gust'); if (t.hp > 0) { if (!t.haste) { t.haste = true; t.spd *= 1.35; } pop('good', '變快', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1200); for (let i = 0; i < 30; i++) { const a = i * .6; burst(arena.air, t.s.x + Math.cos(a) * .6, t.s.mesh.position.y + .08 + (i % 10) * .06, t.s.z + .1 + Math.sin(a) * .25, { n: 1, v: .1, up: .6, g: 0, size: .08, life: .6, color: [0xd8ffe8, 0x80e0b0], glow: 2.4 }); await wait(.012); } } await wait(.4); end(u);
    },
    async qi(u) {                                             // 劍氣術：站在原地往橫的一劍，一道光貫穿整排敵人
      begin(u); pay(u, 'qi'); u.s.frame(F.a + CUT.up); sfx('charge'); pop('name', '劍氣術', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 16; i++) { burst(arena.air, u.s.x + .3 + rnd(-.2, .2), u.s.mesh.position.y + 1.2 + i * .05, u.s.z + .2, { n: 2, v: .2, up: .4, g: 0, size: .08, life: .4, color: [0xcfe0ff, 0xffffff], glow: 3 }); u.s.flash.value = i * .016; await wait(.035); } u.s.flash.value = 0; await raise(u.s, F.a, .08); u.s.frame(F.a + CUT.hit); sfx('slash'); shake(.5); const X = u.s.x - .6, Y = u.s.mesh.position.y + .9, Z = u.s.z + .2, done = new Set();
      await tween(.5, k => { const x = X - 9.5 * k; for (let i = -4; i <= 4; i++) burst(arena.air, x + Math.abs(i) * .09, Y + i * .17, Z, { n: 1, v: .1, up: 0, g: 0, size: .2 - Math.abs(i) * .02, life: .2, color: [0xffffff, 0x9ac0ff], glow: 3.6 }); for (const t of live(1)) if (!done.has(t) && x < t.s.x + .4) { done.add(t); slash(arena.air, t.s.x, t.s.mesh.position.y + .7, t.s.z + .4, { size: 2.6, rot: .1, color: 0xb8d4ff }); hit(u, t, stat(u.d, 'atk') * 1.9 + 50); } }); await lower(u, F.a, .3); await wait(.2); end(u);
    },
    async charge(u, t) {                                      // 突擊術：壓低身體，拖著一長串殘影撞過去，一劍
      begin(u); pay(u, 'charge'); t = pick(t); u.s.frame(F.a + CUT.up); sfx('charge'); pop('name', '突擊術', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 10; i++) { u.s.ghost(0xff9a7a, (i - 5) * .05); u.s.flash.value = i * .035; dust(arena.air, u.s.x + .3, u.s.z); await wait(.055); } u.s.flash.value = 0; sfx('dash'); if (t) { await dash(u, t.s.x + .62 * t.s.wide + .54, t.s.z + .14, 30); if (t.hp > 0) { u.s.frame(F.a + CUT.hit); sfx('smash'); shake(1); slash(arena.air, t.s.x + .1, t.s.mesh.position.y + .6 * t.s.size + .1, t.s.z + .4, { size: 4.2, rot: .5, color: 0xffb080 }); hit(u, t, stat(u.d, 'atk') * 4.2 + 90); burst(arena.air, t.s.x, t.s.mesh.position.y + .6, t.s.z + .3, { n: 30, v: 4, up: 3, size: .14, life: .6, color: [0xffe0b0, 0xff8a50], glow: 2.6 }); await lower(u, F.a, .3); } } await home(u); end(u);
    },
    async wall(u) {                                           // 火焰牆：敵人一動手就先被燒
      await this.earth_(u, 'wall', [0xffd27a, 0xff5a20]); sfx('blast'); shake(.6); for (let i = 0; i < 24; i++) { for (const t of live(1)) burst(arena.air, t.s.x + .7 + rnd(-.15, .15), .05 + (i % 8) * .22, t.s.z + rnd(-.5, .7), { n: 2, v: .3, up: 2.2, g: 0, size: .2, life: .5, color: [0xffd27a, 0xff4a1a], glow: 3.4 }); await wait(.02); } for (const t of live(1)) { t.burn = 3; t.burner = u; t.burnd = stat(u.d, 'atk') * .9 + 30; hit(u, t, (stat(u.d, 'atk') * 1.3 + 30) * lava()); await wait(.06); } await wait(.4); end(u);
    },
    async raise(u, t) {                                       // 回生術：雲提娜教派蒂亞的
      begin(u); pay(u, 'raise'); u.s.frame(F.cast); sfx('charge'); pop('name', '回生術', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100); for (let i = 0; i < 20; i++) { const a = i * .8; burst(arena.air, t.s.x + Math.cos(a) * .7, t.s.mesh.position.y + .1 + i * .06, t.s.z + .1 + Math.sin(a) * .3, { n: 1, v: .1, up: 1.1, g: -.3, size: .09, life: .7, color: [0x9ae0ff, 0xffffff], glow: 2.8 }); await wait(.035); }
      u.s.frame(F.use); sfx('heal'); if (t.state === 'down') { t.hp = Math.ceil(t.hpMax * SKILLS.raise.up); t.d.hp = t.hp; t.state = 'wait'; t.gauge = 0; pop('good', `+${t.hp}`, t.s.x, t.s.mesh.position.y + 1.4, t.s.z, 1000); } drawParty(); await wait(.5); end(u);
    },
    async focus(u) {                                          // 聚氣術：自己的 XP 增加
      begin(u); pay(u, 'focus'); u.s.frame(F.cast); sfx('charge'); pop('name', '聚氣術', u.s.x, u.s.mesh.position.y + u.s.tall + .25, u.s.z, 1100);
      for (let i = 0; i < 24; i++) { const a = i * 1.1, r = 1.1 - i * .035; burst(arena.air, u.s.x + Math.cos(a) * r, u.s.mesh.position.y + .15 + (i % 6) * .16, u.s.z + .1 + Math.sin(a) * r * .5, { n: 1, v: .1, up: .9, g: 0, size: .07, life: .5, color: [0x9fc4ff, 0xffffff], glow: 2.4 }); u.s.flash.value = .3 * i / 24; await wait(.035); }
      u.s.flash.value = 0; u.s.frame(F.use); gainXp(u, 50); sfx('heal'); pop('good', 'XP +50', u.s.x, u.s.mesh.position.y + u.s.tall, u.s.z, 1200); await wait(.4); end(u);
    },
  };
  async function guard(u) { u.guard = true; u.gauge = 0; u.state = 'wait'; sfx('guard'); u.s.frame(F.guard); }
  async function useItem(u, t, k) { begin(u); bag[k]--; u.s.frame(F.cast); await wait(.25); u.s.frame(F.use); sfx('heal'); const up = ITEMS[k].up, apUp = ITEMS[k].apUp; if (apUp) t.d.ap = Math.min(t.d.apMax, t.d.ap + apUp); const n = apUp && !ITEMS[k].hp ? 0 : up ? Math.ceil(t.hpMax * up) : Math.min(ITEMS[k].hp, t.hpMax - t.hp); if (up && t.state === 'down') { t.hp = 0; t.state = 'wait'; t.gauge = 0; } t.hp = Math.min(t.hpMax, t.hp + n); t.d.hp = t.hp; pop('good', apUp && n ? `+${Math.ceil(n)}　AP +${apUp}` : apUp ? `AP +${apUp}` : `+${Math.ceil(n)}`, t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1000); for (let i = 0; i < 12; i++) burst(arena.air, t.s.x + rnd(-.45, .45), rnd(.1, 1), t.s.z + .1, { n: 1, v: .15, up: 1.8, g: -.6, size: .06, life: .8, color: [0xa8ffb8, 0xffffff], glow: 2 }); drawParty(); await wait(.5); end(u); }
  async function runAway(u) {
    begin(u); if (Math.random() > .7 + B.tries++ * .3) { pop('name', '跑不掉！', u.s.x, u.s.tall + .3, u.s.z, 1000); sfx('no'); await wait(.5); end(u); return; }
    B.over = 'flee'; closeMenu(); sfx('flee'); end(u); await until(() => !B.busy); await Promise.all(live(0).map(a => { a.state = 'act'; a.s.flip = true; a.s.mesh.scale.x = -1; return dash(a, a.s.x + 6.5, a.s.z - .4, 9); }));
  }

  // ── 敵方行動：縮一下，跳過去咬；毛蟲、天牛（crawl）貼著地面衝過去
  async function bite(u, aim, dmg) {
    begin(u); const s = u.s, a = live(0), rest = a.filter(q => q.state !== 'act'), t = aim || (rest.length ? rest : a)[Math.random() * (rest.length || a.length) | 0]; if (!t) { end(u); return; }
    s.pose(1); await tween(.24, k => { s.squash = k * .4; }); if (u.hp <= 0) { B.busy--; return; } sfx(u.k.walk ? 'dash' : 'leap'); const X = s.x, Z = s.z, gx = t.s.x - .43 - .5 * s.wide, gz = t.s.z + .12, up = u.k.crawl || u.k.walk ? 0 : 1; await tween(u.k.walk ? .42 : u.k.crawl ? .30 : .36, k => { if (u.hp <= 0) return; if (k > (u.k.walk ? .74 : .6)) s.pose(2); else if (!up) s.pose(3); s.squash = Math.max(0, .4 - k * 2); s.x = X + (gx - X) * k; s.z = Z + (gz - Z) * k; s.hop = up * 5.2 * k * (1 - k); if (!up && (s.trail = (s.trail || 0) + 1) % 4 === 0) dust(arena.air, s.x - .3, s.z); });
    if (u.hp > 0) { s.squash = 0; if (t.hp > 0) hit(u, t, dmg || rnd(...u.k.atk)); await wait(.16); const x = s.x, z = s.z; if (u.hp > 0) s.pose(0); await tween(.42, k => { if (u.hp <= 0) return; s.x = x + (u.home[0] - x) * k; s.z = z + (u.home[1] - z) * k; s.hop = up * 4 * k * (1 - k); }); if (u.hp > 0) { s.hop = 0; s.pose(0); sfx('land'); dust(arena.air, s.x, s.z); tween(.2, k => { s.squash = .35 * (1 - k); }); } }
    end(u);
  }

  // 金角怪：站在原地丟一顆火球
  const flare = (u, t, i = 0) => { const s = u.s, X = s.x + .5, Y = s.mesh.position.y + s.tall * .7, Z = s.z + .2; return (async () => { sfx('leap'); await tween(.46, k => { for (let j = 0; j < 3; j++) burst(arena.air, X + (t.s.x - X) * k + rnd(-.1, .1), Y + (t.s.mesh.position.y + .6 - Y) * k + (1.2 + i * .3) * k * (1 - k), Z + (t.s.z + .2 - Z) * k, { n: 1, v: .4, up: .4, g: -.4, size: .17, life: .3, color: [0xffd27a, 0xff6a20], glow: 3.4 }); }); if (t.hp > 0) { hit(u, t, rnd(...u.k.atk) * (u.k.ember ? .62 : .9)); sfx('break'); burst(arena.air, t.s.x, t.s.mesh.position.y + .5, t.s.z + .3, { n: 20, v: 2.6, up: 3, size: .13, life: .6, color: [0xffc060, 0xff5a20], glow: 3 }); } })(); };
  const glow = async (u, n, r) => { for (let i = 0; i < n && u.hp > 0; i++) { const q = i * .8, s = u.s; burst(arena.air, s.x + Math.cos(q) * r, s.mesh.position.y + .2 + i * s.tall / n, s.z + .1 + Math.sin(q) * r * .4, { n: 2, v: .1, up: .9, g: -.3, size: .10, life: .5, color: [0xffd27a, 0xff6a2a], glow: 3.2 }); await wait(.035); } };
  async function toss(u) { begin(u); const a = live(0); u.s.pose(1); sfx('charge'); await glow(u, 10, .5); if (u.hp <= 0) { B.busy--; return; } u.s.pose(2); const t = a[Math.random() * a.length | 0]; if (t) await flare(u, t); await wait(.3); if (u.hp > 0) u.s.pose(0); end(u); }
  // 火之神：連丟三顆火球，或是從腳下噴出火柱（防禦可以擋掉一大半）
  async function blaze(u) {
    begin(u); const s = u.s; s.pose(1); sfx('charge'); await glow(u, 20, .9); if (u.hp <= 0) { B.busy--; return; } s.pose(2); const a = live(0);
    if (a.length) if (Math.random() < .6) { pop('name', '連環火球', s.x, s.mesh.position.y + s.tall + .2, s.z, 1000); await Promise.all([0, 1, 2].map(async i => { await wait(i * .24); const t = live(0)[0]; if (t && u.hp > 0) await flare(u, a[i % a.length].hp > 0 ? a[i % a.length] : t, i); })); }
    else { pop('name', '火柱', s.x, s.mesh.position.y + s.tall + .2, s.z, 1000); for (const t of a) { for (let i = 0; i < 14; i++) { burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + .05, t.s.z + .1, { n: 1, v: .1, up: .5, g: 0, size: .1, life: .4, color: [0xff8a3a, 0xff4a1a], glow: 3 }); await wait(.03); } sfx('blast'); shake(.7); for (let i = 0; i < 12; i++) burst(arena.air, t.s.x + rnd(-.3, .3), t.s.mesh.position.y + i * .2, t.s.z + .1, { n: 5, v: .6, up: 3.6, g: 1, size: .2, life: .5, color: [0xffd27a, 0xff4a1a], glow: 3.4 }); if (t.hp > 0) hit(u, t, rnd(...u.k.atk) * 1.45); } }
    await wait(.4); if (u.hp > 0) s.pose(0); end(u);
  }
  // 會魔法的敵人（佩莉亞）：站在原地。一次打一個人的閃電，或是打所有人的火球
  async function conjure(u) {
    begin(u); const s = u.s, a = live(0); if (!a.length) { end(u); return; } s.pose(1); sfx('charge'); for (let i = 0; i < 16; i++) { const q = i * .8; burst(arena.air, s.x + Math.cos(q) * .8, s.mesh.position.y + .2 + i * .07, s.z + .1 + Math.sin(q) * .3, { n: 2, v: .1, up: .9, g: -.3, size: .09, life: .6, color: [0xd8ccff, 0xffffff], glow: 2.8 }); await wait(.035); } if (u.hp <= 0) { B.busy--; return; } s.pose(2);
    if (u.k.doom && Math.random() < .42) {      // 最後的卡莉蓮恩：落石（全部的人）、火柱（兩個人，很痛）、震波（頭暈，集氣歸零）
      const k0 = Math.random() * 3 | 0, N = ['天崩', '冥火', '震波'][k0], hue = k0 === 1 ? [0xd0a0ff, 0x6a2ae0] : [0xb8a898, 0x5a4a44]; pop('name', N, s.x, s.mesh.position.y + s.tall + .2, s.z, 1000);
      if (k0 === 0) await Promise.all(a.map(async (t, i) => { await wait(i * .16); const y = t.s.mesh.position.y; await tween(.34, k => { for (let j = 0; j < 4; j++) burst(arena.air, t.s.x + 1.2 * (1 - k) + rnd(-.22, .22), y + .5 + 5 * (1 - k), t.s.z + .2, { n: 1, v: .2, up: -.4, g: 2, size: .26, life: .3, color: hue, glow: .5 }); }); sfx('boom'); shake(.8); dust(arena.air, t.s.x, t.s.z); burst(arena.air, t.s.x, y + .3, t.s.z + .3, { n: 22, v: 2.8, up: 3.2, size: .16, life: .7, color: hue, glow: .5 }); if (t.hp > 0) hit(u, t, rnd(...u.k.atk) * .82); }));
      else if (k0 === 1) for (const t of [...a].sort(() => Math.random() - .5).slice(0, 2)) { for (let i = 0; i < 12; i++) { burst(arena.air, t.s.x + rnd(-.5, .5), t.s.mesh.position.y + .05, t.s.z + .1, { n: 1, v: .1, up: .5, g: 0, size: .1, life: .4, color: hue, glow: 3 }); await wait(.03); } sfx('blast'); shake(.7); for (let i = 0; i < 12; i++) burst(arena.air, t.s.x + rnd(-.3, .3), t.s.mesh.position.y + i * .2, t.s.z + .1, { n: 5, v: .6, up: 3.6, g: 1, size: .2, life: .5, color: hue, glow: 3.4 }); if (t.hp > 0) hit(u, t, rnd(...u.k.atk) * 1.35); await wait(.1); }
      else { sfx('quake'); shake(1.4); for (const t of a) { dust(arena.air, t.s.x, t.s.z); if (t.hp > 0) hit(u, t, rnd(...u.k.atk) * .42); if (t.hp > 0 && t.state !== 'act' && !t.guard) { const i = B.queue.indexOf(t); if (i >= 0) B.queue.splice(i, 1); if (B.menu?.u === t) closeMenu(); t.state = 'wait'; t.gauge = -.12; pop('dmg me', '頭暈……', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1200); } } }
    }
    else if (u.k.sleep && Math.random() < .24) { const t = a[Math.random() * a.length | 0]; pop('name', '睡眠', s.x, s.mesh.position.y + s.tall + .2, s.z, 1000); sfx('wisp'); for (let i = 0; i < 22; i++) { const q = i * .7; burst(arena.air, t.s.x + Math.cos(q) * .6, t.s.mesh.position.y + 1.7 - i * .05, t.s.z + .1 + Math.sin(q) * .25, { n: 1, v: .05, up: -.3, g: 0, size: .11, life: .9, color: [0xb0a0ff, 0xe0d8ff], glow: 2.4 }); await wait(.02); } if (t.hp > 0 && t.state !== 'act') { const i = B.queue.indexOf(t); if (i >= 0) B.queue.splice(i, 1); if (B.menu?.u === t) closeMenu(); t.state = 'wait'; t.gauge = -.35; t.hurt = .8; pop('dmg me', '想睡……', t.s.x, t.s.mesh.position.y + t.s.tall * .8, t.s.z, 1200); } }
    else if (Math.random() < .5) { pop('name', u.k.water ? '聖光' : '閃電', s.x, s.mesh.position.y + s.tall + .2, s.z, 1000); const t = a[Math.random() * a.length | 0]; for (let i = 0; i < 2; i++) { sfx('snap'); bolt(arena.air, t.s.x, t.s.mesh.position.y + 1.2, t.s.z + .3); await wait(.09); } shake(.7); if (t.hp > 0) hit(u, t, rnd(...u.k.atk) * 1.25); }
    else { pop('name', u.k.water ? '水彈' : '火球', s.x, s.mesh.position.y + s.tall + .2, s.z, 1000); const X = s.x + .5, Y = s.mesh.position.y + 1.1, Z = s.z + .2; await Promise.all(a.map(async (t, i) => { await wait(i * .22); sfx('leap'); await tween(.42, k => { for (let j = 0; j < 3; j++) burst(arena.air, X + (t.s.x - X) * k + rnd(-.1, .1), Y + (t.s.mesh.position.y + .6 - Y) * k + 1.6 * k * (1 - k), Z + (t.s.z + .2 - Z) * k, { n: 1, v: .4, up: .4, g: -.4, size: .18, life: .4, color: u.k.water ? [0xc8f0ff, 0x58b0f0] : j ? [0xc8a0ff, 0x6a4ad8] : [0x4a4454, 0x2a2430], glow: j ? 3 : .6 }); }); if (t.hp > 0) { hit(u, t, rnd(...u.k.atk) * .7); sfx('break'); burst(arena.air, t.s.x, t.s.mesh.position.y + .5, t.s.z + .3, { n: 20, v: 2.6, up: 3, size: .13, life: .6, color: u.k.water ? [0xe0f8ff, 0x58b0f0] : [0xd0b0ff, 0x7a4ae0], glow: 3 }); } })); }
    await wait(.4); if (u.hp > 0) s.pose(0); end(u);
  }

  // ── 每一格
  function tick(dt) {
    if (!B) return; if (magma?.visible) magma.material.uniforms.time.value += dt; for (const u of B.units) u.s.fadeGhosts?.(dt); if (B.stop > 0) B.stop -= dt; B.t += dt; const run = !B.talk && !B.over, rt = dt * (B.menu ? SLOW : 1); if (run) B.clock += rt;
    for (const u of B.units) {
      const s = u.s; if (u.hurt > 0) u.hurt -= dt;
      if (u.d) { if (u.state === 'down') s.frame(F.down); else if (u.state !== 'act' && !B.done) s.frame(u.hurt > 0 ? F.hurt : u.guard ? F.guard : F.idle + (B.t * 12.6 + u.i * 5 | 0) % BREATH); if (B.menu?.u === u) s.flash.value = .12 + .12 * Math.sin(B.t * 9); }
      else if (s.rival) { if (u.hp > 0) { if (u.state !== 'act') s.frame(u.hurt > 0 ? F.hurt : u.state === 'warn' ? F.a + CUT.up : F.idle + (B.t * 12.6 + u.i * 5 | 0) % BREATH); s.sync(); } }
      else if (u.hp > 0) { if (u.state !== 'act') s.pose(u.state === 'warn' ? 1 : 0); s.sync(); }
      if (!run || u.hp <= 0) continue;
      if (u.state === 'wait') { u.gauge = Math.min(1, u.gauge + u.spd * rt); if (u.gauge >= 1) { if (u.d) { u.state = 'ready'; u.guard = false; B.queue.push(u); B.held = false; sfx('ready'); } else { u.state = 'warn'; u.warn = 1; sfx('warn'); } } }
      else if (u.state === 'warn' && (u.warn -= rt) <= 0) (u.s.rival ? swing : u.k.ember ? blaze : u.k.magic ? conjure : u.k.toss && Math.random() < .5 ? toss : bite)(u);
    }
    if (B.menu?.stage === 'target') { const t = B.menu.list[B.menu.i]; if (t) { paint(t, .5 + .3 * Math.sin(B.t * 8)); const [x, y] = at(t.s.x, t.s.mesh.position.y + t.s.tall + .2, t.s.z); $('#bt .ptr').style.transform = `translate(${x}px,${y - 6 + Math.sin(B.t * 8) * 4}px)`; } }
    if (run && !B.menu && B.queue.length && !B.held) openMenu(B.queue[0]); bars();
  }

  // ── 一場戰鬥：foes 敵人種類；intro、outro 是劇情；safe 不會被打倒（劇情戰）；回傳 win／flee／lose
  const warm = foes => heat(foes.filter(k => !FOES[k].man).map(k => pics[FOES[k].pic || 'clam']));      // g.fight 一開始就先叫，畫面轉黑的時候剛好載好
  async function run({ foes, who = party.list.map(d => d.id), solo, fate, canFlee = true, safe = false, lit, intro, outro, tip, place = 'cave' }) {
    await warm(foes); move(place); B = { units: [], queue: [], menu: null, over: null, busy: 0, clock: 0, t: 0, stop: 0, best: 0, money: 0, drop: 0, closer: null, tries: 0, canFlee, safe, tip, talk: true, last: null }; plates.innerHTML = ''; $('#bt .party').innerHTML = ''; stage.old = stage.cast;
    if (solo) who = [solo]; const RANK = ['doulun', 'alus', 'claire', 'patia', 'begg'], line = party.list.filter(d => !solo || d.id === solo), place_ = line.map(d => d.id).sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b)); line.forEach((d, i) => { const s = fighters[d.id], [x, z] = HOMES[place_.indexOf(d.id)], row = document.createElement('div'); row.innerHTML = '<span class="nm"></span><span class="hp"></span><span class="g"><i></i></span>'; row.querySelector('.nm').textContent = d.name; $('#bt .party').append(row); const u = { d, i, side: 0, s, home: [x, z], hp: d.hp, hpMax: d.hpMax, spd: quick(d), gauge: rnd(.45, .6) - i * .12, state: 'wait', row, fill: row.querySelector('i'), tint: 0xffffff }; s.x = x; s.z = z; s.hop = 0; s.flip = false; s.mesh.scale.x = 1; s.flash.value = 0; s.frame(0); s.place(); s.show(who.includes(d.id)); row.hidden = !who.includes(d.id); B.units.push(u); });
    foes.forEach((k, i) => { const K = FOES[k], big = foes.length === 1 && K.tall > 2.6 ? 1 : 0, x = SPOTS[foes.length][i][0] + big * 1.3, z = SPOTS[foes.length][i][1] + big * .5, s = K.man ? new Rival(S, pics[K.man], x, z, arena.height) : new Beast(S, pics[K.pic || 'clam'], x, z, .60, { ...K, ground: arena.height }), fire = K.ember && Object.assign(s.mesh.material, { emissiveMap: s.tex, emissiveIntensity: .75 }).emissive?.set(0xffffff), p = document.createElement('div'); p.className = 'plate'; p.innerHTML = '<span class="eye"></span><span class="b"><i></i></span><span class="w">!</span>'; plates.append(p); const u = { k: K, i, side: 1, s, home: [x, z], hp: K.hp, hpMax: K.hp, spd: K.spd, gauge: rnd(.1, .45), state: 'wait', plate: p, bar: p.querySelector('i'), tint: K.tint || 0xffffff }; p.onpointerdown = q => { q.stopPropagation(); const m = B.menu; if (m?.stage === 'target' && m.side && m.list.includes(u)) { paint(m.list[m.i], 0); m.i = m.list.indexOf(u); choose(); } }; B.units.push(u); });
    stage.cast = B.units.filter(u => u.d).map(u => u.s); const by = id => B.units.find(u => u.d?.id === id); if (lit) sea(true); drawParty(); drawMenu(); ui.classList.add('on'); document.body.classList.add('fight');
    const api = { du: by('doulun')?.s, pa: by('patia')?.s, foe: B.units.find(u => u.side)?.s, air: arena.air, F, async drop(s, h = 6) { s.hop = h; s.place(); s.show(true); await tween(.42, k => { s.hop = h * (1 - k * k); s.place(); }); s.hop = 0; s.place(); sfx('land'); shake(.3); dust(arena.air, s.x, s.z); },
      join(id) { by(id).row.hidden = false; return api.drop(by(id).s); }, foes: B.units.filter(u => u.side).map(u => u.s), say: note, by, bite: id => bite(B.units.find(u => u.side), by(id), 2) };
    view.zoom = .8; tween(1.0, k => { view.zoom = .8 + .2 * (1 - (1 - k) ** 3); }); await fade(0, .3); if (intro) await intro(api); else await wait(.55); B.talk = false;
    await until(() => B.over); const res = B.over; await until(() => !B.busy); if (res === 'win') await victory(outro ? () => outro(api) : null); else if (res === 'lose' && fate) await wait(1.1); else if (res === 'lose') { await wait(.9); const r = $('#bt .res'); r.innerHTML = '<h3>被打倒了……</h3><p>歇口氣，再試一次。</p><span class="next"></span>'; r.classList.add('on'); await press(); }
    await fade(1, .4); ui.classList.remove('on'); document.body.classList.remove('fight'); $('#bt .res').classList.remove('on'); ui.querySelectorAll('.pop,.note').forEach(e => e.remove()); for (const u of B.units) if (u.d) { u.d.hp = Math.max(1, Math.ceil(u.hp)); u.s.show(false); for (const o of u.s.ghosts) o.m.visible = false; } else u.s.dispose();
    if (magma) magma.visible = false; stage.cast = stage.old; view.zoom = 1; B = null; return res;
  }
  const press = async () => { await new Promise(ok => { B.go = ok; }); B.go = null; sfx('ok'); };
  async function victory(outro) {
    B.done = true; await wait(.45); playMusic('win', .3); const mine = live(0); for (const u of mine) { u.s.flash.value = 0; u.s.frame(F.win); } await wait(.35);
    const who = B.closer?.hp > 0 ? B.closer : mine[0], L = CHEER[who.d.young ? 'fion' : who.d.id]; note(who, L[Math.random() * 3 | 0], who.d.id === 'patia' ? 'grin' : 'calm', 60000);
    const r = $('#bt .res'); r.innerHTML = `<h3>打贏了</h3>${B.units.filter(u => u.d).map(u => u.d).map(d => `<p class="ex"><span>${d.name}</span><span>LEVEL ${d.lv}</span><span>EXP <b>${d.exp}</b> / ${need(d.lv)}</span></p>`).join('')}<p>賽格 <b>+${B.money}</b>${B.drop ? `　恢復劑 <b>+${B.drop}</b>` : ''}${B.best > 1 ? `　最多 <b>${B.best} HIT</b>` : ''}</p><span class="next"></span>`; r.classList.add('on');
    await wait(.5); await press(); r.classList.remove('on'); if (outro) await outro();
  }
  return { fighters, get arena() { return arena; }, get scene() { return arena.scene; }, get air() { return arena.air; }, add(k, a) { arenas[k] = a; }, has: k => !!arenas[k], run, warm, tick, key, get active() { return !!B; }, get waiting() { return !!B?.go; }, get talk() { return !!B?.talk; }, scale: () => B?.stop > 0 ? .06 : 1, state: () => B && ({ over: B.over, menu: B.menu && { u: B.menu.u.d.name, stage: B.menu.stage, i: B.menu.i }, talk: B.talk, go: !!B.go, clock: +B.clock.toFixed(2), busy: B.busy, best: B.best, units: B.units.map(u => [u.d?.name || u.k.name, +u.hp.toFixed(1), +u.gauge.toFixed(2), u.state]) }) };
}
