// 大白翅膀和羽毛（程式畫的）：打完以後那幾段用
import * as THREE from 'three';
import { pixTex, canvas, rng } from './util.js';
import { wait } from './director.js';
// 一根羽毛：根部在 (x,y)，往 a 的方向伸出去，長 L、寬 W。tone 0～1＝亮到暗
function plume(g, x, y, a, L, W, tone = 0) {
  const c = (k, r = 255, q = 255, b = 255) => `rgb(${Math.round(r - (r - 150) * k)},${Math.round(q - (q - 160) * k)},${Math.round(b - (b - 205) * k)})`; g.save(); g.translate(x, y); g.rotate(a);
  const path = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .2, -W * .62, L * .74, -W * .60, L, -W * .06); g.bezierCurveTo(L * .9, W * .42, L * .4, W * .56, 0, 0); g.closePath(); };
  path(); const q = g.createLinearGradient(0, -W * .5, 0, W * .5); q.addColorStop(0, c(tone * .5)); q.addColorStop(.55, c(.12 + tone * .6)); q.addColorStop(1, c(.42 + tone * .58)); g.fillStyle = q; g.fill(); g.lineWidth = .9; g.strokeStyle = c(.86 + tone * .3); g.stroke(); g.lineWidth = .8; g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(L * .5, -W * .1, L * .93, -W * .04); g.stroke(); g.restore();
}
// 一邊的翅膀（往左張開，根部在右下）：三層羽毛，外面的最長
export const WING = [300, 270], ROOT = [290, 168]; let wingC;
function wingArt() {
  if (wingC) return wingC; const [c, g] = canvas(...WING), R = rng(5), B = [ROOT, [258, 62], [196, 24], [118, 46]], at = t => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(i => k.reduce((s, q, j) => s + q * B[j][i], 0)); }, mix = (a, b, t) => a + (b - a) * t, ang = (t, o = 0) => mix(1.62, 2.72, Math.pow(t, 1.25)) + o;      // 角度：根部幾乎垂直往下，翅尖往左下攤開
  const row = (n, l0, l1, w0, w1, tone, off, t0 = .02, t1 = 1) => { for (let i = 0; i < n; i++) { const t = mix(t0, t1, i / (n - 1)), [x, y] = at(t), a = ang(t, off + (R() - .5) * .05); plume(g, x + Math.cos(a) * 3, y + Math.sin(a) * 3, a, mix(l0, l1, Math.sin(t * 1.45)) * (.95 + R() * .1), mix(w0, w1, t), tone + (1 - t) * .18 + R() * .06); } };
  row(17, 62, 128, 17, 21, .34, 0); row(17, 44, 84, 15, 18, .18, .04); row(18, 27, 50, 13, 15, .06, .08); row(20, 13, 24, 10, 11, 0, .14);
  for (let i = 0; i <= 30; i++) { const [x, y] = at(i / 30), r = mix(7.5, 4, i / 30); g.fillStyle = i % 2 ? '#ffffff' : '#f2f4ff'; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); }
  return wingC = c;
}
// 一對翅膀：open(0～1) 從收著到完全張開；front＝畫在人的前面
export function wings(m, x, y, z, { s = 3, tint = 0xffffff, lit = false } = {}) {
  const G = new THREE.Group(), W = s * WING[0] / WING[1], t = pixTex(wingArt()), q = [-1, 1].map(d => { const geo = new THREE.PlaneGeometry(W, s); geo.translate(-W / 2 + W * (1 - ROOT[0] / WING[0]), -s / 2 + s * ROOT[1] / WING[1], 0); const k = new THREE.Mesh(geo, new (lit ? THREE.MeshStandardMaterial : THREE.MeshBasicMaterial)({ map: t, transparent: true, alphaTest: .04, color: tint, side: THREE.DoubleSide, depthWrite: false })), p = new THREE.Group(); p.scale.x = -d; p.add(k); k.renderOrder = 4; G.add(p); return k; });
  G.position.set(x, y, z); G.rotation.x = -.42; m.scene.add(G); let k = 0, on = true, t0 = performance.now(); const pose = () => { const b = Math.sin((performance.now() - t0) / 900) * .035 * k; for (const w of q) { w.rotation.z = (1 - k) * .95 - b; w.scale.set(.34 + .66 * k, .72 + .28 * k, 1); } }; (async () => { while (on) { pose(); await wait(.016); } })();
  return { g: G, q, open(v) { k = v; }, fade(v) { for (const w of q) w.material.opacity = v; }, out() { on = false; G.removeFromParent(); for (const w of q) { w.geometry.dispose(); w.material.dispose(); } t.dispose(); } };
}
// 慢慢飄下來的羽毛。box＝[x0,x1,z0,z1]、top＝從多高落下；rate＝一秒幾根
export function feathers(m, { box = [-5, 5, -3, 3], top = 5, n = 26, size = .23, stay = true, glow = .72 } = {}) {
  const [c, g] = canvas(40, 16); plume(g, 3, 8, 0, 34, 12, .05); const t = pixTex(c), R = rng(17), L = [...Array(n)].map((_, i) => { const a = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.5, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .05, side: THREE.DoubleSide, depthWrite: false, color: new THREE.Color(0xffffff).multiplyScalar(glow) })); a.renderOrder = 5; m.scene.add(a); return { a, x: box[0] + R() * (box[1] - box[0]), z: box[2] + R() * (box[3] - box[2]), y: top * (i / n) + .1, v: .32 + R() * .3, p: R() * 7, w: .5 + R() * .7, r: R() * 6.28 }; });
  let on = true, flow = true, last = performance.now(); (async () => { while (on) { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), s = now / 1000; last = now; for (const f of L) { const y0 = m.height(f.x, f.z) + .04; if (f.y > y0) { f.y -= f.v * dt; const q = Math.sin(s * f.w * 1.7 + f.p); f.a.position.set(f.x + q * .5, f.y, f.z); f.a.rotation.set(-.7 + Math.cos(s * f.w + f.p) * .5, q * .5, f.r + q * .7); } else if (flow) { f.y = top * (.8 + R() * .4); f.x = box[0] + R() * (box[1] - box[0]); } else { f.a.position.y = y0; f.a.rotation.set(-1.45, 0, f.r); if (!stay) f.a.material.opacity = Math.max(0, f.a.material.opacity - dt); } } await wait(.016); } })();
  return { stop() { flow = false; }, out() { on = false; for (const f of L) { f.a.removeFromParent(); f.a.geometry.dispose(); f.a.material.dispose(); } t.dispose(); } };
}
