// 封翼之詩：序章第一段（寶箱相遇）。有演出、對話和走動；戰鬥先用演出帶過，之後換成集氣條戰鬥。
import * as THREE from 'three';
import { Post } from './post.js';
import { buildCave, walkable, height, CHEST, START } from './cave.js';
import { Actor, Beast } from './actor.js';
import { say, directorTick, view, viewTick, handOver, toast } from './director.js';
import { advance, dialogTick, talking, stage } from './dialog.js';
import { fxTick, fxCount } from './fx.js';
import { scene1 } from './scene1.js';
import { loadImage, pixTex, clamp } from './util.js';
import { startAudio, toggleMusic, step, sfx, audioState } from './audio.js';
import wall from '../assets/wall.png'; import floor from '../assets/floor.png'; import sand from '../assets/sand.png'; import web from '../assets/web.png';
import mushroom from '../assets/mushroom.png'; import fern from '../assets/fern.png'; import bones from '../assets/bones.png'; import rock from '../assets/rock.png';
import doulun from '../assets/doulun.png'; import patia from '../assets/patia.png'; import jis from '../assets/jis.png'; import ian from '../assets/ian.png'; import clamPic from '../assets/clam.png';

const $ = s => document.querySelector(s), PITCH = .60, DIST = 17.5, FOV = 25;
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 色調和 gamma 在 post.js 做
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 2, 70), keys = new Set();
let post, cave, hero, mate, t = 0, last = 0, fx = true, stepAcc = 0; const trail = [];
const g = { mode: 'title', opened: false, looted: false, exit: false };   // mode：title 標題、cut 演出中、play 玩家在走、end 這段結束

function resize() {
  document.documentElement.style.setProperty('--k', Math.min(1.25, Math.max(.6, Math.min(innerWidth / 1500, innerHeight / 860))).toFixed(3));   // 對話框和文字的縮放
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 1440 / h, 2); renderer.setPixelRatio(Math.max(r, .75)); renderer.setSize(w, h, false);
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()); cam.aspect = w / h; cam.updateProjectionMatrix(); if (post) post.size(s.x, s.y); else post = new Post(renderer, s.x, s.y);
}
const tryMove = (a, dx, dz) => { const ox = a.x, oz = a.z; if (walkable(a.x + dx, a.z + dz)) { a.x += dx; a.z += dz; } else if (dx && walkable(a.x + dx, a.z)) a.x += dx; else if (dz && walkable(a.x, a.z + dz)) a.z += dz; return Math.hypot(a.x - ox, a.z - oz); };
const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 'run', ShiftRight: 'run' };
const nearChest = () => Math.hypot(hero.x - CHEST[0], hero.z - CHEST[1]) < 1.85;
const hint = html => { $('#hint').innerHTML = html || ''; $('#hint').classList.toggle('on', !!html); };

g.play = (h, m, tip) => { hero = h; mate = m; keys.clear(); keysHeld(); trail.length = 0; if (m) trail.push({ x: m.x, z: m.z }); trail.push({ x: h.x, z: h.z }); g.exit = false; handOver(h); g.mode = 'play'; hint(tip); };
g.snap = () => { view.x = view.tx; view.z = view.tz; view.vx = view.vz = view.ox = view.oz = 0; };
g.title = text => { const e = $('#area'); e.textContent = text; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3600); };
g.end = () => { g.mode = 'end'; $('#end').classList.add('on'); };
const down = new Set(), keysHeld = () => { for (const c of down) if (K[c]) keys.add(K[c]); };          // 演出中就按著方向鍵的話，輪到玩家時直接能走

function examine() {
  if (!nearChest()) return;
  if (hero === g.pa) { g.opened = true; hint(''); return; }
  if (!g.looted) { g.looted = true; sfx('item'); toast('得到了【恢復劑】1 個'); } else toast('箱子已經空了。');
}
function update(dt) {
  t += dt; const fast = keys.has('fast') && g.mode === 'cut'; directorTick(fast ? dt * 7 : dt); let moved = 0;
  if (g.mode === 'play') {
    const dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), L = Math.hypot(dx, dz), sp = keys.has('run') ? 4.4 : 2.7;
    if (L) { hero.face(dx, dz); moved = tryMove(hero, dx / L * sp * dt, dz / L * sp * dt); }
    hero.moving = moved > 1e-4; hero.sync(moved); if (moved) { const p = trail[trail.length - 1]; if (Math.hypot(p.x - hero.x, p.z - hero.z) > .08) trail.push({ x: hero.x, z: hero.z }); }
    if (mate) follow(sp, dt);
    if (hero === g.du && hero.x < -11.4) { g.exit = true; g.mode = 'cut'; hero.moving = false; hero.sync(0); hint(''); }
    if (hero === g.pa && hero.x < 1.2) hero.x = 1.2; if (hero === g.pa && hero.z < -5) hero.z = -5;                                                     // 開箱子前不要走遠，會撞見躲著的多倫
  }
  for (const a of g.cast) if (a.moving && a.mesh.visible) { a.gait = (a.gait || 0) + Math.hypot(a.x - (a.lx ?? a.x), a.z - (a.lz ?? a.z)); if (a.gait > .625) { a.gait = 0; step(a === g.du ? 1 : .6); } a.lx = a.x; a.lz = a.z; } else { a.lx = a.x; a.lz = a.z; }
  viewTick(fast ? dt * 7 : dt, g.mode === 'play' ? hero : null); fxTick(dt);
  heroLight.position.set(view.x, height(view.x, view.z) + 3.4, view.z + 3.2);
  cave.update(t, dt, Math.max(1, Math.round(renderer.domElement.height / 420)));
}
// 同伴沿著主角走過的路跟在後面
function follow(sp, dt) {
  let len = trail.length ? Math.hypot(trail[0].x - mate.x, trail[0].z - mate.z) : 0; for (let i = trail.length - 1; i > 0; i--) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].z - trail[i - 1].z);
  let go = Math.min(len - 1.1, sp * 1.12 * dt), mm = 0; mate.moving = false;
  while (go > 0 && trail.length > 1) { const q = trail[0], d = Math.hypot(q.x - mate.x, q.z - mate.z); if (d < 1e-4) { trail.shift(); continue; } const s = Math.min(d, go), vx = (q.x - mate.x) / d, vz = (q.z - mate.z) / d; mate.x += vx * s; mate.z += vz * s; mm += s; go -= s; if (s > .01) mate.face(vx, vz); if (s === d) trail.shift(); }
  if (mm > 1e-4) mate.moving = true; mate.sync(mm);
}
const lookAt = new THREE.Vector3(), foc = new THREE.Vector3(), heroLight = new THREE.PointLight(0xffe2c4, 9, 10, 1.6); scene.add(heroLight);
function frame(dt) {
  const wide = clamp(cam.aspect / 1.6, .7, 1.3), q = view.shake * view.shake * .5; lookAt.set(clamp(view.x, -8.6 + wide, 5.2 - wide * .6), .95, clamp(view.z, -7.5, 1.6));
  lookAt.x += Math.sin(t * 71) * q; lookAt.y += Math.sin(t * 93 + 1) * q;
  cam.position.set(lookAt.x, lookAt.y + Math.sin(PITCH) * DIST, lookAt.z + Math.cos(PITCH) * DIST); cam.lookAt(lookAt); cam.updateMatrixWorld();
  foc.set(view.x, 1, view.z).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; const u = post.grade.material.uniforms; u.fade.value = Math.min(1, u.fade.value + dt / 1.2);
  dialogTick(dt, cam, keys.has('fast') && g.mode === 'cut'); post.render(scene, cam, dt, -foc.z, cave.air);
}
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; update(dt); frame(dt); requestAnimationFrame(loop); }

function begin() { g.mode = 'cut'; const f = $('#fade'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; $('#load').classList.add('off'); document.body.classList.add('run'); scene1(g).catch(e => { console.error('劇本出錯', e); }); }
function act() { startAudio(); if (g.mode === 'title') { if (g.ready) begin(); } else if (talking()) advance(); else if (g.mode === 'play') examine(); else if (g.mode === 'end') location.reload(); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; startAudio(); down.add(e.code); if (K[e.code]) { keys.add(K[e.code]); e.preventDefault(); } if (e.repeat) return;
  if (['KeyZ', 'Enter', 'Space'].includes(e.code) || g.mode === 'title') { e.preventDefault(); act(); return; }
  if (e.code === 'KeyX') keys.add('fast'); if (e.code === 'KeyM') toast(toggleMusic() ? '音樂：開' : '音樂：關', 1.4); if (e.code === 'Digit1') { fx = !fx; toast(fx ? '景深和光暈：開' : '景深和光暈：關', 1.4); } if (e.code === 'KeyH') $('#hud').hidden = !$('#hud').hidden;
});
addEventListener('keyup', e => { down.delete(e.code); if (K[e.code]) keys.delete(K[e.code]); if (e.code === 'KeyX') keys.delete('fast'); }); addEventListener('blur', () => { keys.clear(); down.clear(); }); addEventListener('pointerdown', act); addEventListener('resize', resize);

(async () => {
  const load = o => Promise.all(Object.entries(o).map(async ([k, v]) => [k, await loadImage(v)])).then(Object.fromEntries);
  const [tx, pr, ch] = await Promise.all([load({ wall, floor, sand, web }), load({ mushroom, fern, bones, rock }), load({ doulun, patia, jis, ian, clamPic })]);
  tx.web = pixTex(tx.web); tx.props = Object.fromEntries(Object.entries(pr).map(([k, i]) => [k, { tex: pixTex(i), w: i.width, h: i.height }]));
  resize(); cave = buildCave(scene, tx); const A = (img, x, z) => new Actor(scene, img, x, z, PITCH);
  g.du = A(ch.doulun, START.x, START.z); g.pa = A(ch.patia, 4, -10); g.ji = A(ch.jis, -13, -1); g.ia = A(ch.ian, -13, 1); g.clam = new Beast(scene, ch.clamPic, CHEST[0], CHEST[1], PITCH); g.cave = cave; g.air = cave.air; g.cast = stage.cast = [g.du, g.pa, g.ji, g.ia];
  for (const a of [g.du, g.pa, g.ji, g.ia, g.clam]) a.show(false); hero = g.du; mate = null; view.x = view.tx = -2; view.z = view.tz = -.3;
  $('#hud').innerHTML = '<b>方向鍵</b> 走動　<b>Shift</b> 跑　<b>Z</b> 調查、下一句<br><b>按住 X</b> 快轉　<b>1</b> 開關景深和光暈　<b>M</b> 音樂　<b>H</b> 隱藏說明';
  window.__sw = { g, view, cam, renderer, keys, audioState, post, talking, fxCount, get hero() { return hero; }, get mate() { return mate; }, warp(x, z, d) { hero.x = x; hero.z = z; if (d) hero.dir = d; trail.length = 0; if (mate) { mate.x = x + 1; mate.z = z; trail.push({ x: mate.x, z: mate.z }); } trail.push({ x, z }); }, ready: true };
  update(0); frame(0); g.ready = true; $('#go').textContent = '按任意鍵開始'; requestAnimationFrame(ms => { last = ms; loop(ms); });
})();
