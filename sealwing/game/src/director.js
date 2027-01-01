// 演出：劇本是一個 async 函式，用 await 一步一步演；時間都走遊戲自己的時鐘，按住 X 就整段加速。
import * as THREE from 'three';
import { say } from './dialog.js';
import { GAIT, STROLL } from './actor.js';
const jobs = [], $ = s => document.querySelector(s);
export const view = { x: 0, z: 0, vx: 0, vz: 0, tx: 0, tz: 0, ox: 0, oz: 0, shake: 0, zoom: 1, gray: 0, y: 0, k: 0, near: 1, wave: 0 };       // 鏡頭看的點；ox、oz：回到玩家手上時慢慢收掉的差距；y、k：鏡頭往上抬多高、仰起來多少（crane 用）；near：鏡頭靠近幾倍（close 用）；gray：褪成黑白多少（1＝時間完全停住，地圖上的火光、灰塵也跟著停）
export const wait = s => new Promise(ok => jobs.push({ t: s, tick(o, dt) { return (o.t -= dt) <= 0; }, ok }));
export const tween = (s, f) => new Promise(ok => jobs.push({ t: 0, tick(o, dt) { o.t += dt; const k = Math.min(1, o.t / s); f(k); return k >= 1; }, ok }));
export const until = f => new Promise(ok => jobs.push({ tick: f, ok }));
export function walk(a, pts, speed = STROLL) {                  // 照著點走；走到就站好。同一個人又有新的路要走、或換了地圖（trip 變了），舊的就不走了
  const q = typeof pts[0] === 'number' ? [pts] : pts.slice(); a.gait = a.glide || (speed > 3 ? GAIT.run : GAIT.walk); const trip = a.trip = (a.trip || 0) + 1; return new Promise(ok => jobs.push({ ok, tick(o, dt) {
    if (a.trip !== trip) return true; let go = speed * dt, mv = 0; while (q.length && go > 0) { const [x, z] = q[0], dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz); if (d < 1e-3) { q.shift(); continue; } const s = Math.min(d, go); a.face(dx, dz); a.x += dx / d * s; a.z += dz / d * s; mv += s; go -= s; }
    a.moving = q.length > 0; a.sync(mv); return !q.length; } }));
}
export const turn = (a, dir) => { a.dir = dir; a.sync(0); };
export const jump = (a, h = .35, s = .3) => tween(s, k => { a.hop = 4 * h * k * (1 - k); a.sync(0); });
export const leap = (a, x, z, h, s) => { const X = a.x, Z = a.z; return tween(s, k => { a.x = X + (x - X) * k; a.z = Z + (z - Z) * k; a.hop = 4 * h * k * (1 - k); a.sync(0); }); };
export const flash = (a, s = .18) => tween(s, k => { a.flash.value = 1 - k; });
export const look = (x, z) => { view.tx = x; view.tz = z; };
// 鏡頭往上抬 h（0＝平常的高度），同時從俯看慢慢變成抬頭看
export const crane = (h = 0, s = 0) => { const a = view.y, put = y => { view.y = y; const t = Math.min(1, y / 3); view.k = t * t * (3 - 2 * t); }; return s ? tween(s, k => put(a + (h - a) * k * k * (3 - 2 * k))) : put(h); };
// 鏡頭慢慢推近：k 是幾倍（1＝平常）
export const close = (k = 1, s = 0) => { const a = view.near; return s ? tween(s, q => { view.near = a + (k - a) * q * q * (3 - 2 * q); }) : void (view.near = k); };
// fade：to 1＝蓋住、0＝亮回來；color 不給就是黑的，給了就是那個顏色（例如走進光裡變白）
export const shake = p => { view.shake = Math.max(view.shake, p); };
export const fade = (to, s = .8, color = '') => { const e = $('#fade'); if (to) e.style.background = color; e.style.transition = `opacity ${s}s`; e.style.opacity = to; return wait(s); };
export function toast(text, s = 2.6) { const e = $('#say'); e.textContent = text; e.classList.add('on'); clearTimeout(toast.id); toast.id = setTimeout(() => e.classList.remove('on'), s * 1000); }
export { say };
export function directorTick(dt) { for (const j of jobs.slice()) if (j.tick(j, dt)) { jobs.splice(jobs.indexOf(j), 1); j.ok(); } }
const damp = (p, v, t, dt, T = .42) => { const w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = p - t, q = (v + w * c) * dt; return [t + (c + q) * e, (v - w * q) * e]; };
export function viewTick(dt, lock) {                          // lock：玩家在走，鏡頭直接鎖住他
  view.shake = Math.max(0, view.shake - dt * 1.6);
  if (lock) { const k = Math.exp(-dt * 5); view.ox *= k; view.oz *= k; view.x = lock.x + view.ox; view.z = lock.z + view.oz; view.vx = view.vz = 0; view.tx = view.x; view.tz = view.z; } else { [view.x, view.vx] = damp(view.x, view.vx, view.tx, dt); [view.z, view.vz] = damp(view.z, view.vz, view.tz, dt); }
}
export const handOver = a => { view.ox = view.x - a.x; view.oz = view.z - a.z; };
