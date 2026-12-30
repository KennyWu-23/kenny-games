// 岔路：泥土路從左下進來，在空地中間分成兩條，一條往上通到牆上的缺口（白髮女子就是從那裡走出來的），一條往右上彎進去（死路，盡頭有箱子）。
import * as THREE from 'three';
import { smooth, fbm, polyDist } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, chest, card, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const FLOOR = [[-18, -.6], [-11, -1.2], [-7.4, -3.4], [-3.9, -4.7], [-3.7, -12], [-1.0, -12], [-.8, -4.9], [3.6, -5.1], [6.8, -5.0], [7.0, -9.0], [11.2, -9.0], [11.2, -4.4], [12.4, -.6], [11.4, 3.2], [7, 4.6], [1, 4.4], [-5, 4.9], [-11, 4.6], [-18, 4.6]];
const PATH = [[-18, 2.2], [-11, 2.3], [-6.2, 1.4], [-3.2, -.6], [-2.4, -4], [-2.3, -12]], PATH2 = [[-4.8, .8], [.6, .4], [5.4, -1.4], [8.6, -4.6], [9.2, -8.6]];
const WALLS = [{ line: [[-19, -1.3], [-11.2, -1.9], [-7.6, -4.1], [-4.6, -5.4], [-4.4, -12.6]], out: [-1, -1] }, { line: [[-.3, -12.6], [-.2, -5.7], [3.6, -5.8], [6.0, -5.7], [6.3, -9.8]], out: [0, -1] }, { line: [[5.6, -9.9], [12.4, -9.9]], out: [0, -1] }, { line: [[11.7, -10.2], [11.9, -4.6], [13.1, -.6], [12.1, 3.0]], out: [1, 0] }];
const SOLIDS = [[-9.2, .1, 1.2], [6.2, 2.4, 1.25], [2.6, -4.0, .5], [9.2, -8.1, .85]];
export const GAP = [-2.35, -5.4], CHEST4 = [9.2, -8.1];                                                                // 牆上的缺口
export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 710, z * 1.7) - .5) * .7, back = z < -1 && d < 0; return (fbm(x * .5 + 390, z * .5 + 40) - .5) * .22 - (back ? 0 : smooth(.1, -1.5, d + e) * 6.8); }
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .5 && x > -14.5 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildFork(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x080a14, .023); S.background = new THREE.Color(0x030306);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-20, 15, -13, 8] }));
  const list = wallTrunks([WALLS[0]], 6211).concat(wallTrunks([{ line: WALLS[1].line.slice(0, 2), out: [1, 0] }, { line: WALLS[1].line.slice(1, 4), out: [0, -1] }, { line: WALLS[1].line.slice(3), out: [-1, 0] }], 6217), wallTrunks([WALLS[2]], 6229), wallTrunks([WALLS[3]], 6247));
  const T = (seed, r, h, x, y, z, hollow, tilt = 0) => { const g = trunk(seed, r, h, hollow); if (tilt) g.rotateZ(tilt); g.translate(x, y, z); list.push(g); };
  T(918, 1.0, 1.55, -9.2, -.15, .1, .78); T(377, 1.05, 1.5, 6.2, -.15, 2.4, .8);
  T(431, .42, 2.7, GAP[0] - 1.75, -.2, GAP[1] + .25, 0, .10); T(443, .46, 3.5, GAP[0] + 1.8, -.2, GAP[1] + .2, 0, -.07);                                                           // 缺口兩邊歪著的樹幹
  { const g = trunk(447, .34, 3.7); g.rotateZ(1.42); g.translate(GAP[0] + 1.9, 2.75, GAP[1] - .6); list.push(g); }                                                                     // 橫在缺口上面的一根
  for (const [x, z, r, h, y] of [[-14.2, 7.2, 1.1, 4.6, -4.6], [-7.0, 7.4, .9, 3.8, -4.8], [-.4, 7.0, 1.0, 3.6, -4.8], [9.6, 6.6, 1.1, 4.4, -4.6], [14.4, 5.4, 1.1, 5.2, -4.4]]) T((x * 53 + 9900) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx))); const box = chest(...CHEST4, height); let lid = 0; S.add(box); { const x = GAP[0], m = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), new THREE.MeshBasicMaterial({ color: 0x030306, fog: false })); m.position.set(x, 2.2, -12.2); S.add(m); }

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .7, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xdce8ff, 1050, .24, [4.0, 15, -7.6], [1.3, 0, -2.9], 2048), in_ = spot(0xb8ccff, 260, .3, [-8.4, 12, -4], [-9.2, 0, 1.8]), nook = spot(0xeed8b4, 210, .2, [10.2, 12, -4.6], [9.2, 0, -7.6]);
  S.add(new THREE.HemisphereLight(0x7a88c4, 0x4a383c, 1.25)); const key = new THREE.DirectionalLight(0x98a2d0, .6); key.position.set(-6, 12, 9); S.add(key);
  const beams = [...shaftBeams(S, [3.5, 13, -6.4], [1.3, -.1, -2.9], { w: 4.2, k: .09, dk: .03, color: 0xc0d2ff })];
  const mists = mistSheets(S, [[-9, .5, -.8, 16, 3, .06, 0x7a8cc8], [4, .5, -4.4, 16, 3, .06, 0x7a8cc8], [GAP[0], .5, -8.0, 4.4, 2.6, .10, 0x7a94e0], [-6, -1.8, 6.6, 24, 4, .20, 0x505a94], [8, -1.8, 6.0, 20, 4, .20, 0x505a94]]);
  const dust = motes(air, { n: 460, near: 220, seed: 73, from: [2.2, -4.0], lit: [1.3, -2.9], lean: [2.2, -3.5], area: [-15, 29, -8, 12] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, -12.0, -.5, 0], [.8, -6.9, -2.8, 1], [.9, 5.4, -4.3, 0], [.7, 4.7, -4.1, 1], [.9, 11.0, -2.2, 1], [.8, -4.0, 4.0, 0]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-11.6, .1, 5.4], [-6.8, -2.2, 4.2], [5.1, -3.6, 5], [10.6, -1.6, 4.4]].map(([x, z, k]) => { const l = new THREE.PointLight(0x6ccab4, k, 6.2, 1.8); l.position.set(x, .8, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -10.0, -.9, 0], [.9, -5.6, -3.4, 1], [.9, 3.9, -4.4, 0], [.9, 10.4, -3.6, 1], [.85, 3.0, 3.6, 0], [.85, -12.6, 3.8, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', .85, 2.6, -4.0, RK); put('rock', .6, -7.6, 3.6, { ...RK, flip: true }); put('bones', .9, -5.2, -2.6, {}); put('bones', .8, 9.4, 2.4, { flip: true });
  webs(S, tx, [[-5.6, 2.7, -4.3, 2.8, .5, 0], [-12.6, 2.5, -1.2, 2.4, .1, 1], [11.0, 2.2, .4, 2.6, -1.0, 1], [4.4, 3.0, -5.1, 2.3, .1, 0]]);
  leaves(S, 1000, { ...ground, box: [-17, 12, -11, 4], seed: 83 });
  return {
    scene: S, air, height, walkable, open(k) { lid = k; }, view: { x: [-11, 6.8], z: [-4.8, 1.6] },
    update(t, dt, px) { for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; box.userData.lid.rotation.x = -1.75 * lid; sun.intensity = 1050 * (.95 + .05 * Math.sin(t * .4)); in_.intensity = 260 * (.93 + .07 * Math.sin(t * .5)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.82 + .18 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; }); },
  };
}
