// 牆縫後面的彎路：到處結著蜘蛛網，地面有高有低，沒有人插火把，只靠香菇和洞頂漏下來的光。右邊盡頭通到石碑。
import * as THREE from 'three';
import { smooth, fbm, polyDist } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, card, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const TOP = [[-16, .6], [-10.5, .2], [-7.6, -1.6], [-5.2, -4.2], [0, -5.0], [7, -4.8], [12, -4.2], [16, -2.4], [20, -2.2], [24, -4.0], [28.5, -5.6], [33, -5.6]];
const FLOOR = [...TOP, [33, .2], [28.6, .4], [24.6, 1.8], [20, 3.4], [15, 2.4], [11.4, .2], [7, -.6], [0, -.8], [-3.4, .6], [-5.4, 3.2], [-9, 4.8], [-16, 4.8]];
const PATH = [[-16, 2.6], [-9, 2.4], [-5.4, -.8], [-2, -2.8], [3, -2.7]], PATH2 = [[9.6, -2.2], [13.6, -.4], [18, .8], [23, -1.2], [28, -2.8], [33, -2.8]];
const WALLS = [{ line: TOP.map(([x, z]) => [x, z - .75]), out: [0, -1] }], SOLIDS = [[-10.4, 3.4, .6], [5.4, -3.9, .6], [19.4, 2.2, .6], [14.2, -2.4, .5]];
export const lift = x => 1.1 * smooth(-9, -1, x) - .95 * smooth(9.5, 17, x) + .55 * smooth(21, 28, x);              // 坡：先往上、再往下、最後又往上

export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 410, z * 1.7) - .5) * .7, back = z < -1.4 && d < 0 && polyDist(FLOOR, x, z + 4) > d; return lift(x) + (fbm(x * .5 + 290, z * .5 + 20) - .5) * .22 - (back ? 0 : smooth(.1, -1.5, d + e) * 7.4); }
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .62 && x > -13.6 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildNest(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x080b14, .024); S.background = new THREE.Color(0x030406);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-18, 35, -9, 8] }));
  const list = wallTrunks(WALLS, 3307); for (const g of list) { g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, lift((b.min.x + b.max.x) / 2), 0); }
  const T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); }; T(640, .5, 1.0, 14.2, lift(14.2) - .15, -2.4, .7);
  for (const [x, z, r, h, y] of [[-12.6, 7.6, 1.1, 4.8, -4.6], [-2.6, 4.2, 1.0, 4.4, -4.6], [2.6, 3.0, .9, 4.2, -4.6], [8.4, 3.4, 1.1, 4.0, -4.4], [13.0, 5.6, .9, 3.8, -4.6], [25.0, 5.2, 1.2, 4.6, -4.6], [30.0, 3.6, 1.0, 5.0, -4.4]]) T((x * 53 + 7300) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx)));

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .65, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xd0e4ff, 980, .26, [6.4, 15, -7.8], [3.4, .9, -2.6], 2048), end = spot(0xbcd4ff, 520, .34, [31, 12, -9], [27.6, 0, -2.8]);
  S.add(new THREE.HemisphereLight(0x7a90c4, 0x46383c, 1.3)); const key = new THREE.DirectionalLight(0x98a4d0, .62); key.position.set(-6, 12, 9); S.add(key);
  const beams = [...shaftBeams(S, [5.8, 13, -6.7], [3.4, .8, -2.6], { w: 4.2, k: .10, dk: .035 }), ...shaftBeams(S, [30.4, 12, -7.4], [27.8, 0, -2.8], { w: 5.0, k: .10, dk: .04, color: 0xb8ccff })];
  const mists = mistSheets(S, [[-10, .5, 1.0, 14, 3, .06, 0x7a9ac8], [3, 1.4, -4.0, 18, 3, .07, 0x7a9ac8], [21.4, 1.1, -2.4, 9, 3, .07, 0x7a9ac8], [27.4, .9, -4.4, 10, 3.4, .12, 0x9ab4ff], [-6, -1.8, 6.6, 24, 4, .20, 0x4a5a94], [12, -1.8, 4.4, 28, 4, .20, 0x4a5a94]]);
  const dust = motes(air, { n: 440, near: 180, seed: 43, from: [4.2, -3.6], lit: [3.4, -2.6], lean: [2.4, -4.1], area: [-13, 44, -5, 9] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  const SHROOM = [[1.1, -11.6, 1.0, 0], [.8, -10.7, 1.2, 1], [.9, -4.6, -3.4, 0], [1.0, 9.4, -4.0, 1], [.7, 10.2, -3.7, 0], [.9, 15.9, 2.0, 0], [1.1, 20.8, -1.6, 0], [.8, 21.7, -1.9, 1], [.8, 24.8, 1.0, 1]];
  for (const [w, x, z, f] of SHROOM) put('mushroom', w, x, z, { emissive: .28, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-11.1, 1.5, 7], [-4.2, -2.9, 5], [9.8, -3.3, 7], [16.0, 2.4, 3.6], [21.2, -1.2, 7]].map(([x, z, k]) => { const l = new THREE.PointLight(0x6ccab4, k, 7, 1.8); l.position.set(x, lift(x) + .85, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -8.2, -.4, 0], [.9, -7.4, 3.9, 1], [.9, 1.6, -4.4, 0], [.85, 12.8, -3.4, 1], [.9, 17.8, -1.8, 0], [.9, 23.2, -2.9, 1], [.8, 6.2, -1.3, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.1, -10.4, 3.4, RK); put('rock', 1.1, 5.4, -3.9, { ...RK, flip: true }); put('rock', 1.0, 19.4, 2.2, RK); put('rock', .5, 11.4, -.9, RK); put('bones', .9, -1.2, -4.2, {}); put('bones', .85, 7.8, -3.9, { flip: true }); put('bones', .8, 17.0, 1.9, {}); put('bones', .8, 25.6, -3.6, {});
  webs(S, tx, [[-13.0, 2.6, .1, 2.6, .2, 0], [-8.7, 2.7, -1.5, 2.6, .7, 1], [-6.1, 3.1, -3.4, 2.7, .8, 0], [-2.4, 4.0, -5.0, 2.6, .1, 1], [6.7, 3.9, -5.1, 2.7, -.1, 0], [10.9, 3.4, -4.6, 2.5, -.2, 1], [14.6, 2.7, -3.3, 2.6, -.5, 0], [18.6, 2.6, -2.5, 2.4, 0, 1], [22.6, 2.7, -3.6, 2.6, .5, 0]]);
  leaves(S, 1000, { ...ground, box: [-15, 31, -5, 4], seed: 67 });
  return {
    scene: S, air, height, walkable, lift, view: { x: [-9.4, 25.6], z: [-2.8, 1.6] },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px;
      sun.intensity = 980 * (.94 + .06 * Math.sin(t * .4)); end.intensity = 520 * (.9 + .1 * Math.sin(t * .6)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.82 + .18 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; });
    },
  };
}
