// 封翼之詩：序章（寶箱相遇 → 空地會合）。演出、對話、走動，碰到敵人就切到戰場打集氣條戰鬥（battle.js）。
import * as THREE from 'three';
import { Post } from './post.js';
import { buildCave, CHEST, START } from './cave.js';
import { buildHall, CHEST2 } from './hall.js';
import { Actor, Beast, GAIT, RUN, STROLL } from './actor.js';
import { buildArena } from './arena.js';
import { makeBattle, Fighter } from './battle.js'; import { newParty } from './data.js';
import { directorTick, view, viewTick, handOver, toast, fade, wait } from './director.js';
import { advance, dialogTick, talking, stage } from './dialog.js';
import { fxTick, fxCount } from './fx.js';
import { scene1 } from './scene1.js'; import { scene2 } from './scene2.js';
import { loadImage, pixTex, clamp } from './util.js';
import { startAudio, toggleMusic, step, sfx, audioState, playMusic } from './audio.js';
import wall from '../assets/wall.png'; import floor from '../assets/floor.png'; import sand from '../assets/sand.png'; import web from '../assets/web.png';
import mushroom from '../assets/mushroom.png'; import fern from '../assets/fern.png'; import bones from '../assets/bones.png'; import rock from '../assets/rock.png';
import doulun from '../assets/doulun.png'; import patia from '../assets/patia.png'; import jis from '../assets/jis.png'; import ian from '../assets/ian.png'; import alus from '../assets/alus.png'; import knight from '../assets/knight.png'; import clamPic from '../assets/clam.png'; import doulunB from '../assets/doulun_b.png'; import patiaB from '../assets/patia_b.png';

const $ = s => document.querySelector(s), PITCH = .60, DIST = 17.5, FOV = 25;
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 色調和 gamma 在 post.js 做
const cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 2, 70), keys = new Set();
let post, map, arena, BT, hero, mate, t = 0, last = 0, fx = true, stepAcc = 0; const trail = [];
const g = { mode: 'title', opened: false, exit: false, leave: null, keep: null, spots: [], party: newParty(), roam: [], calm: 0, rest: 0 };   // mode：title 標題、cut 演出中、play 玩家在走、battle 戰鬥、end 這段結束；roam：地圖上遊走的敵人；calm：逃跑後幾秒內碰到敵人不會開打；spots：按 Z 可以調查的地方；leave：走到哪裡算離開；keep：不能走出去的範圍

function resize() {
  document.documentElement.style.setProperty('--k', Math.min(1.25, Math.max(.6, Math.min(innerWidth / 1500, innerHeight / 860))).toFixed(3));   // 對話框和文字的縮放
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 1440 / h, 2); renderer.setPixelRatio(Math.max(r, .75)); renderer.setSize(w, h, false);
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()); cam.aspect = w / h; cam.updateProjectionMatrix(); if (post) post.size(s.x, s.y); else post = new Post(renderer, s.x, s.y);
}
const tryMove = (a, dx, dz) => { const ox = a.x, oz = a.z; const { walkable } = map; if (walkable(a.x + dx, a.z + dz)) { a.x += dx; a.z += dz; } else if (dx && walkable(a.x + dx, a.z)) a.x += dx; else if (dz && walkable(a.x, a.z + dz)) a.z += dz; return Math.hypot(a.x - ox, a.z - oz); };
const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 'slow', ShiftRight: 'slow' };
const hint = html => { $('#hint').innerHTML = html || ''; $('#hint').classList.toggle('on', !!html); };

g.play = (h, m, tip, o) => { hero = h; mate = m; if (o) { g.leave = o.leave; g.keep = o.keep; } keys.clear(); keysHeld(); trail.length = 0; if (m) trail.push({ x: m.x, z: m.z }); trail.push({ x: h.x, z: h.z }); g.exit = false; handOver(h); g.mode = 'play'; g.rest = 2.5; hint(tip); };
g.snap = () => { view.x = view.tx; view.z = view.tz; view.vx = view.vz = view.ox = view.oz = 0; };
// 換地圖：人物、跟著主角的燈一起搬過去，沒打的敵人清掉
g.enter = m => { map = m; for (const a of g.cast) a.enter(m); g.clam.enter(m); m.scene.add(heroLight); for (const b of g.roam.splice(0)) b.dispose(); g.leave = g.keep = null; };
g.title = text => { const e = $('#area'); e.textContent = text; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3600); };
// 開打：閃一下切到戰場。打輸了就把東西還原、HP 補滿，再來一次。回來時畫面是黑的，由呼叫的人決定怎麼亮起來
g.fight = async o => {
  g.mode = 'cut'; hint(''); sfx('start'); playMusic('battle', .25); $('#zap').className = 'on'; await wait(.34); await fade(1, .22); const save = JSON.stringify(g.party); let r;
  for (; ;) { g.mode = 'battle'; r = await BT.run(o); g.mode = 'cut'; if (r !== 'lose') break; const p = JSON.parse(save); g.party.money = p.money; g.party.bag.heal = p.bag.heal; p.list.forEach((d, i) => Object.assign(g.party.list[i], d, { hp: d.hpMax })); playMusic('battle', .2); o = { ...o, intro: o.retry, who: undefined }; }
  $('#zap').className = ''; playMusic('cave', .8); return r;
};
g.spawn = (x, z, tint, size, foes) => { const b = new Beast(map.scene, g.clamImg, x, z, PITCH, { size, tint, ground: map.height }); b.home = x; b.home2 = z; b.foes = foes; b.t = Math.random() * 3; b.way = -1; g.roam.push(b); };
async function encounter(b) {
  hero.moving = false; hero.sync(0); if (mate) { mate.moving = false; mate.sync(0); } const r = await g.fight({ foes: b.foes }); if (r === 'win') { b.dispose(); g.roam.splice(g.roam.indexOf(b), 1); } else g.calm = 3.2;
  fade(0, .5); g.play(hero, mate);
}
function roamTick(dt) { const { walkable } = map;                                       // 小巴宜一蹦一蹦地來回走，看到人靠近就追過來
  g.calm = Math.max(0, g.calm - dt); g.rest = Math.max(0, g.rest - dt);      // rest：劇情剛演完、把操作還給玩家的頭幾秒，敵人先不追
  const blink = g.calm > 0 && (t * 12 | 0) % 2 === 0; hero.mesh.visible = !blink; if (mate) mate.mesh.visible = !blink;
  for (const b of g.roam) {
    b.t += dt; const dx = hero.x - b.x, dz = hero.z - b.z, d = Math.hypot(dx, dz), hot = d < 2.4 && !g.calm && !g.rest && Math.abs(hero.x - b.home) < 3, ph = (b.t * (hot ? 2.3 : 1.35)) % 1, air = ph < .6; if (b.air && !air) b.squash = .7; b.air = air; b.hop = air ? 1.5 * (ph / .6) * (1 - ph / .6) : 0; b.squash = Math.max(0, b.squash - dt * 4);
    if (air) { let vx = b.way, vz = Math.sin(b.t * .7) * .3; if (hot) { vx = dx / d; vz = dz / d; } else { if (Math.abs(b.x - b.home) > 1.1) b.way = vx = Math.sign(b.home - b.x); vz += (b.home2 - b.z) * .8; } const s = (hot ? 2.5 : 1.3) * dt; if (walkable(b.x + vx * s, b.z + vz * s)) { b.x += vx * s; b.z += vz * s; } else b.way *= -1; b.flip = vx > 0; }
    b.pose(hot && air ? 1 : 0); b.sync(); if (d < .8 && !g.calm && !g.rest) { encounter(b); return; }
  }
}
g.end = () => { g.mode = 'end'; $('#end').classList.add('on'); };
const down = new Set(), keysHeld = () => { for (const c of down) if (K[c]) keys.add(K[c]); };          // 演出中就按著方向鍵的話，輪到玩家時直接能走

function examine() {
  const s = g.spots.find(s => s.map === map && Math.hypot(hero.x - s.x, hero.z - s.z) < s.r); if (s) s.use(hero);
}
const quick = () => keys.has('fast') && (g.mode === 'cut' || g.mode === 'battle' && BT.talk);
function update(dt) {
  t += dt; const fast = quick(), bt = BT?.active; directorTick((fast ? dt * 7 : dt) * (bt ? BT.scale() : 1)); let moved = 0; if (bt) { BT.tick(dt); arena.update(t); }
  if (g.mode === 'play') {
    const dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), L = Math.hypot(dx, dz), sp = keys.has('slow') ? STROLL : RUN;
    if (L) { hero.face(dx, dz); moved = tryMove(hero, dx / L * sp * dt, dz / L * sp * dt); }
    hero.gait = keys.has('slow') ? GAIT.walk : GAIT.run; if (mate) mate.gait = hero.gait; hero.moving = moved > 1e-4; hero.sync(moved); if (moved) { const p = trail[trail.length - 1]; if (Math.hypot(p.x - hero.x, p.z - hero.z) > .08) trail.push({ x: hero.x, z: hero.z }); }
    if (mate) follow(sp, dt);
    if (g.leave?.(hero)) { g.exit = true; g.mode = 'cut'; $('#say').classList.remove('on'); hero.moving = false; hero.sync(0); hint(''); hero.mesh.visible = mate.mesh.visible = true; }
    if (g.mode === 'play') roamTick(dt);
    if (g.keep) { hero.x = Math.max(hero.x, g.keep.x); hero.z = Math.max(hero.z, g.keep.z); }
  }
  for (const a of g.cast) if (a.idle(), a.moving && a.mesh.visible) { const f = Math.floor(a.phase * 2); if (f !== a.foot) { if (a.foot !== undefined) step(a === g.du ? 1 : .6); a.foot = f; } } else a.foot = undefined;      // 腳跟著地的那一格出腳步聲
  viewTick(fast ? dt * 7 : dt, g.mode === 'play' ? hero : null); fxTick(dt);
  heroLight.position.set(view.x, map.height(view.x, view.z) + 3.4, view.z + 3.2);
  map.update(t, dt, Math.max(1, Math.round(renderer.domElement.height / 420)));
}
// 同伴沿著主角走過的路跟在後面
function follow(sp, dt) {
  let len = trail.length ? Math.hypot(trail[0].x - mate.x, trail[0].z - mate.z) : 0; for (let i = trail.length - 1; i > 0; i--) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].z - trail[i - 1].z);
  if (trail.length) { const p = trail[trail.length - 1]; len += Math.hypot(hero.x - p.x, hero.z - p.z); }      // 足跡隔一小段才記一個點，要加上主角離最後一個點多遠，不然同伴會一格動一格停
  let go = Math.min(len - 1.1, sp * (len > 1.6 ? 1.4 : 1.12) * dt), mm = 0;
  while (go > 0 && trail.length > 1) { const q = trail[0], d = Math.hypot(q.x - mate.x, q.z - mate.z); if (d < 1e-4) { trail.shift(); continue; } const s = Math.min(d, go), vx = (q.x - mate.x) / d, vz = (q.z - mate.z) / d; mate.x += vx * s; mate.z += vz * s; mm += s; go -= s; if (s > .01) mate.face(vx, vz); if (s === d) trail.shift(); }
  mate.still = mm > 1e-4 ? 0 : (mate.still || 0) + dt; mate.moving = mate.still < .08; mate.sync(mm);
}
const lookAt = new THREE.Vector3(), foc = new THREE.Vector3(), heroLight = new THREE.PointLight(0xffe2c4, 9, 10, 1.6);
function frame(dt) {
  if (BT?.active) { frameBattle(dt); return; }
  const wide = clamp(cam.aspect / 1.6, .7, 1.3), q = view.shake * view.shake * .5; lookAt.set(clamp(view.x, map.view.x[0] + wide, map.view.x[1] - wide * .6), .95, clamp(view.z, ...map.view.z));
  lookAt.x += Math.sin(t * 71) * q; lookAt.y += Math.sin(t * 93 + 1) * q;
  cam.position.set(lookAt.x, lookAt.y + Math.sin(PITCH) * DIST, lookAt.z + Math.cos(PITCH) * DIST); cam.lookAt(lookAt); cam.updateMatrixWorld();
  foc.set(view.x, 1, view.z).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; const u = post.grade.material.uniforms; u.fade.value = Math.min(1, u.fade.value + dt / 1.2);
  dialogTick(dt, cam, quick()); post.render(map.scene, cam, dt, -foc.z, map.air);
}
function frameBattle(dt) {
  const q = view.shake * view.shake * .5, d = 14.6 / view.zoom * Math.max(1, 1.5 / cam.aspect); lookAt.set(.25 + Math.sin(t * 71) * q, .85 + Math.sin(t * 93 + 1) * q, .15); cam.position.set(lookAt.x, lookAt.y + Math.sin(PITCH) * d, lookAt.z + Math.cos(PITCH) * d); cam.lookAt(lookAt); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; post.grade.material.uniforms.fade.value = 1; dialogTick(dt, cam, quick()); post.render(BT.scene, cam, dt, d, BT.air);
}
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; update(dt); frame(dt); requestAnimationFrame(loop); }

// 網址後面加 #2：直接從第二段（空地會合）開始
function begin() { g.mode = 'cut'; const f = $('#fade'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; $('#load').classList.add('off'); document.body.classList.add('run'); (async () => { if (location.hash !== '#2') await scene1(g); else fade(1, 0); await scene2(g); g.end(); })().catch(e => { console.error('劇本出錯', e); }); }
function act() { startAudio(); if (g.mode === 'title') { if (g.ready) begin(); } else if (talking()) advance(); else if (g.mode === 'battle') BT.key('KeyZ', true); else if (g.mode === 'play') examine(); else if (g.mode === 'end') location.reload(); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; startAudio(); down.add(e.code); if (g.mode === 'battle' && (!talking() || e.code === 'Tab') && !['KeyM', 'Digit1', 'KeyH'].includes(e.code)) { if (/^(Arrow|Key|Tab|Space|Enter|Back)/.test(e.code)) e.preventDefault(); if (e.code === 'KeyX') keys.add('fast'); if (!e.repeat || e.code.startsWith('Arrow')) BT.key(e.code); return; } if (K[e.code]) { keys.add(K[e.code]); e.preventDefault(); } if (e.repeat) return;
  if (['KeyZ', 'Enter', 'Space'].includes(e.code) || g.mode === 'title') { e.preventDefault(); act(); return; }
  if (e.code === 'KeyX') keys.add('fast'); if (e.code === 'KeyM') toast(toggleMusic() ? '音樂：開' : '音樂：關', 1.4); if (e.code === 'Digit1') { fx = !fx; toast(fx ? '景深和光暈：開' : '景深和光暈：關', 1.4); } if (e.code === 'KeyH') $('#hud').hidden = !$('#hud').hidden;
});
addEventListener('keyup', e => { down.delete(e.code); if (K[e.code]) keys.delete(K[e.code]); if (e.code === 'KeyX') keys.delete('fast'); }); addEventListener('blur', () => { keys.clear(); down.clear(); }); addEventListener('pointerdown', () => { if (g.mode === 'battle' && !talking() && !BT.waiting) { startAudio(); return; } act(); }); addEventListener('resize', resize);

(async () => {
  const load = o => Promise.all(Object.entries(o).map(async ([k, v]) => [k, await loadImage(v)])).then(Object.fromEntries);
  const [tx, pr, ch] = await Promise.all([load({ wall, floor, sand, web }), load({ mushroom, fern, bones, rock }), load({ doulun, patia, jis, ian, alus, knight, clamPic, doulunB, patiaB })]);
  tx.web = pixTex(tx.web); tx.props = Object.fromEntries(Object.entries(pr).map(([k, i]) => [k, { tex: pixTex(i), w: i.width, h: i.height }]));
  resize(); const scene = new THREE.Scene(), cave = buildCave(scene, tx), hall = buildHall(tx), A = (img, x, z) => new Actor(scene, img, x, z, PITCH); map = cave; 
  g.cave = cave; g.hall = hall; const box = (m, x, z, r, first, get) => { const s = { map: m, x, z, r, use(h) { if (first?.(h)) return; if (s.empty) return toast('箱子已經空了。'); s.empty = true; get(); sfx('item'); } }; return s; };
  g.spots = [box(cave, ...CHEST, 1.85, h => h === g.pa && (hint(''), g.opened = true), () => { g.party.bag.heal++; toast('得到了【恢復劑】1 個'); }),
    box(hall, ...CHEST2, 1.7, null, () => { g.party.bag.heal++; g.party.money += 60; let k = 0; const o = setInterval(() => { hall.open(Math.min(1, k += .09)); if (k >= 1) clearInterval(o); }, 16); sfx('lid'); toast('得到了【恢復劑】1 個、60 賽格'); })];
  g.du = A(ch.doulun, START.x, START.z); g.pa = A(ch.patia, 4, -10); g.ji = A(ch.jis, -13, -1); g.ia = A(ch.ian, -13, 1); g.clam = new Beast(scene, ch.clamPic, CHEST[0], CHEST[1], PITCH); g.clamImg = ch.clamPic; g.air = cave.air; g.al = A(ch.alus, -13, 0); g.kn = [0, 1, 2].map(() => A(ch.knight, -13, 0)); g.cast = stage.cast = [g.du, g.pa, g.ji, g.ia, g.al, ...g.kn]; scene.add(heroLight);
  for (const a of [...g.cast, g.clam]) a.show(false); hero = g.du; mate = null; view.x = view.tx = -2; view.z = view.tz = -.3;
  $('#hud').innerHTML = '<b>方向鍵</b> 移動　<b>Shift</b> 慢走　<b>Z</b> 調查、下一句<br><b>按住 X</b> 快轉　<b>1</b> 開關景深和光暈　<b>M</b> 音樂　<b>H</b> 隱藏說明';
  window.__sw = { get map() { return map; }, g, view, cam, renderer, keys, audioState, post, talking, fxCount, get hero() { return hero; }, get mate() { return mate; }, warp(x, z, d) { hero.x = x; hero.z = z; if (d) hero.dir = d; trail.length = 0; if (mate) { mate.x = x + 1; mate.z = z; trail.push({ x: mate.x, z: mate.z }); } trail.push({ x, z }); }, ready: true };
  // 戰場先建好、先畫一次，開打時才不會頓一下
  arena = buildArena(tx); BT = makeBattle({ arena, clamPic: ch.clamPic, party: g.party, cam, fighters: { doulun: new Fighter(arena.scene, ch.doulunB, PITCH), patia: new Fighter(arena.scene, ch.patiaB, PITCH) } }); renderer.compile(arena.scene, cam); cam.position.set(0, 9, 12); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(); post.render(arena.scene, cam, 0, 14, arena.air);
  { const m = [...g.cast]; m.forEach(a => a.enter(hall)); hall.scene.add(heroLight); renderer.compile(hall.scene, cam); post.render(hall.scene, cam, 0, 14, hall.air); m.forEach(a => a.enter(cave)); cave.scene.add(heroLight); }      // 空地也先畫一次，換地圖時才不會頓
  window.__sw.BT = BT; update(0); frame(0); g.ready = true; $('#go').textContent = '按任意鍵開始'; requestAnimationFrame(ms => { last = ms; loop(ms); });
})();
