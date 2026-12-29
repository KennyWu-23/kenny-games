// 封翼之詩：洞窟樣板。先看畫面、走動和音樂，還沒有戰鬥和劇情。
import * as THREE from 'three';
import { Post } from './post.js';
import { buildCave, walkable, height, CHEST, START } from './cave.js';
import { Actor } from './actor.js';
import { loadImage, pixTex, clamp } from './util.js';
import { startAudio, toggleMusic, step, thump, audioState } from './audio.js';
import wall from '../assets/wall.png'; import floor from '../assets/floor.png'; import sand from '../assets/sand.png'; import web from '../assets/web.png';
import mushroom from '../assets/mushroom.png'; import fern from '../assets/fern.png'; import bones from '../assets/bones.png'; import rock from '../assets/rock.png';
import doulun from '../assets/doulun.png'; import patia from '../assets/patia.png';

const $ = s => document.querySelector(s), PITCH = .60, DIST = 17.5, FOV = 25;
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 色調和 gamma 在 post.js 做
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 2, 70), keys = new Set();
let post, cave, hero, mate, t = 0, last = 0, fx = true, stepAcc = 0, sayT = 0; const trail = [];

function resize() {
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 1440 / h, 2); renderer.setPixelRatio(Math.max(r, .75)); renderer.setSize(w, h, false);
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()); cam.aspect = w / h; cam.updateProjectionMatrix(); if (post) post.size(s.x, s.y); else post = new Post(renderer, s.x, s.y);
}
function say(text) { const e = $('#say'); e.textContent = text; e.classList.add('on'); sayT = 3.2; }
const tryMove = (a, dx, dz) => { const ox = a.x, oz = a.z; if (walkable(a.x + dx, a.z + dz)) { a.x += dx; a.z += dz; } else if (dx && walkable(a.x + dx, a.z)) a.x += dx; else if (dz && walkable(a.x, a.z + dz)) a.z += dz; return Math.hypot(a.x - ox, a.z - oz); };
const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 'run', ShiftRight: 'run' };
const nearChest = () => Math.hypot(hero.x - CHEST[0], hero.z - CHEST[1]) < 1.75;

function update(dt) {
  t += dt;
  let dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0); const L = Math.hypot(dx, dz), sp = keys.has('run') ? 4.4 : 2.7; let moved = 0;
  if (L) { hero.face(dx, dz); moved = tryMove(hero, dx / L * sp * dt, dz / L * sp * dt); }
  hero.moving = moved > 1e-4; hero.sync(moved);
  if (moved) { const p = trail[trail.length - 1]; if (!p || Math.hypot(p.x - hero.x, p.z - hero.z) > .08) trail.push({ x: hero.x, z: hero.z }); stepAcc += moved; if (stepAcc > .625) { stepAcc = 0; step(); } }
  // 派蒂亞沿著多倫走過的路跟在後面
  let len = trail.length ? Math.hypot(trail[0].x - mate.x, trail[0].z - mate.z) : 0; for (let i = trail.length - 1; i > 0; i--) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].z - trail[i - 1].z);
  let go = Math.min(len - 1.1, sp * 1.12 * dt), mm = 0; mate.moving = false;
  while (go > 0 && trail.length > 1) { const q = trail[0], d = Math.hypot(q.x - mate.x, q.z - mate.z); if (d < 1e-4) { trail.shift(); continue; } const s = Math.min(d, go), vx = (q.x - mate.x) / d, vz = (q.z - mate.z) / d; mate.x += vx * s; mate.z += vz * s; mm += s; go -= s; if (s > .01) mate.face(vx, vz); if (s === d) trail.shift(); }
  if (mm > 1e-4) { mate.moving = true; } mate.sync(mm);
  heroLight.position.set(hero.x, height(hero.x, hero.z) + 3.4, hero.z + 3.2);
  cave.update(t, dt, Math.max(1, Math.round(renderer.domElement.height / 420)));
  if (sayT > 0 && (sayT -= dt) <= 0) $('#say').classList.remove('on');
}
const look = new THREE.Vector3(), heroLight = new THREE.PointLight(0xffe2c4, 9, 10, 1.6); scene.add(heroLight);
function frame(dt) {
  const wide = clamp(cam.aspect / 1.6, .7, 1.3); look.set(clamp(hero.x, -8.6 + wide, 5.2 - wide * .6), .95, clamp(hero.z, -7.5, 1.6));
  cam.position.set(look.x, look.y + Math.sin(PITCH) * DIST, look.z + Math.cos(PITCH) * DIST); cam.lookAt(look);
  const v = new THREE.Vector3(hero.x, 1, hero.z).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; const g = post.grade.material.uniforms; g.fade.value = Math.min(1, g.fade.value + dt / 1.2);
  post.render(scene, cam, dt, -v.z, cave.air);
}
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; update(dt); frame(dt); requestAnimationFrame(loop); }

addEventListener('keydown', e => {
  startAudio(); if (K[e.code]) { keys.add(K[e.code]); e.preventDefault(); } if (e.repeat) return;
  if (e.code === 'KeyZ' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (nearChest()) { cave.rattle(); thump(); say('箱子裡……好像有什麼東西在動。'); } }
  if (e.code === 'KeyM') say(toggleMusic() ? '音樂：開' : '音樂：關'); if (e.code === 'Digit1') { fx = !fx; say(fx ? '景深和光暈：開' : '景深和光暈：關'); } if (e.code === 'KeyH') $('#hud').hidden = !$('#hud').hidden;
});
addEventListener('keyup', e => K[e.code] && keys.delete(K[e.code])); addEventListener('blur', () => keys.clear()); addEventListener('pointerdown', startAudio); addEventListener('resize', resize);

(async () => {
  const load = o => Promise.all(Object.entries(o).map(async ([k, v]) => [k, await loadImage(v)])).then(Object.fromEntries);
  const [tx, pr, ch] = await Promise.all([load({ wall, floor, sand, web }), load({ mushroom, fern, bones, rock }), load({ doulun, patia })]);
  tx.web = pixTex(tx.web); tx.props = Object.fromEntries(Object.entries(pr).map(([k, i]) => [k, { tex: pixTex(i), w: i.width, h: i.height }]));
  resize(); cave = buildCave(scene, tx); hero = new Actor(scene, ch.doulun, START.x, START.z, PITCH); mate = new Actor(scene, ch.patia, START.x - 1.1, START.z + .35, PITCH); mate.dir = 'right'; mate.sync(0); trail.push({ x: mate.x, z: mate.z }, { x: hero.x, z: hero.z });
  $('#hud').innerHTML = '<b>方向鍵</b> 走動　<b>Shift</b> 跑　<b>Z</b> 調查寶箱<br><b>1</b> 開關景深和光暈　<b>M</b> 音樂　<b>H</b> 隱藏說明';
  window.__sw = { hero, mate, cam, renderer, keys, audioState, post, warp(x, z, d) { hero.x = x; hero.z = z; if (d) hero.dir = d; mate.x = x - 1.1; mate.z = z + .3; trail.length = 0; trail.push({ x: mate.x, z: mate.z }, { x, z }); }, ready: true };
  update(0); frame(0); requestAnimationFrame(ms => { last = ms; $('#load').classList.add('off'); loop(ms); });
})();
