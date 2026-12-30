// 巢穴裡的空地：市民團和騎士團碰頭的地方，往右邊的通道通到吊橋。地形照原作：上緣一整排樹幹牆、下緣是懸崖，來的路從正下方上來。
import * as THREE from 'three';
import { smooth, fbm, polyDist } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, chest, card, torch, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const FLOOR = [[-14, -4.5], [-6, -4.9], [2, -4.6], [8, -5.0], [13, -4.4], [19, -4.9], [27, -4.5], [27, .1], [22.6, .5], [20.6, 1.3], [20.4, 5.0], [15.4, 5.3], [14.6, 1.5], [10.8, .5], [8.2, 1.2], [6.6, 2.7], [4.0, 3.2], [3.5, 10], [-.9, 10], [-1.2, 4.6], [-3.2, 3.0], [-6.4, 3.1], [-9.2, 4.2], [-14, 3.9]];
const PATH = [[1.3, 10], [1.2, 4], [.6, .4], [-3.2, -.6], [-8, .6], [-14, .2]], PATH2 = [[.6, .2], [5, -1.6], [10, -2.6], [15, -1.6], [20, -2.4], [27, -2.2]];
const WALLS = [{ line: [[-15, -5.2], [-6, -5.6], [2, -5.3], [8, -5.7], [13, -5.1], [19, -5.6], [28, -5.2]], out: [0, -1] }];
export const CHEST2 = [18.2, 3.7];
const SOLIDS = [[...CHEST2, .6], [-5.9, -3.2, .3], [8.6, -.9, 1.15], [16.4, 1.9, .55], [2.9, -3.7, .3], [-10.6, 2.6, .7], [23.6, -3.6, .6]];

export function height(x, z) {
  const d = polyDist(FLOOR, x, z), edge = (fbm(x * 1.7 + 50, z * 1.7) - .5) * .7;
  return (fbm(x * .5 + 70, z * .5 + 9) - .5) * .22 - (z > -4 || d > 0 ? smooth(.1, -1.5, d + edge) * 6.5 : 0);
}
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .62 && x > -12.6 && z < 5.6 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildHall(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x0b0812, .021); S.background = new THREE.Color(0x040306);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-17, 30, -8, 12] }));
  const list = wallTrunks(WALLS, 913), T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); };
  T(818, 1.02, 2.4, 8.6, -.2, -.9, .8); T(131, .5, .9, 16.4, -.15, 1.9, .7); T(77, .55, 1.3, 23.6, -.15, -3.6, .7);           // 路中間的空心樹樁
  for (const [x, z, r, h, y] of [[-11.8, 7.0, 1.1, 4.9, -4.6], [-6.4, 6.6, .9, 3.6, -4.8], [7.4, 6.8, 1.1, 4.2, -4.6], [11.6, 4.6, .9, 4.0, -4.8], [23.4, 5.0, 1.2, 4.6, -4.6], [27.4, 3.6, .9, 5.4, -4.4]]) T((x * 53 + 1900) | 0, r, h, x, y, z);       // 懸崖下面的前景
  S.add(trunkMesh(list, wallMaterial(tx))); const box = chest(...CHEST2, height); S.add(box);

  // 光：洞頂的冷光落在隊長站的泥地上；騎士插了兩支火把；右邊通道靠香菇的微光，盡頭有冷風口的藍光
  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .6, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xd8e4ff, 1250, .26, [3.4, 14, -5.8], [.3, 0, -.6], 2048), nook = spot(0xcfe0ff, 620, .17, [20.4, 13, -1.6], [17.9, 0, 3.4], 1024), exit = spot(0x8fb4ff, 210, .5, [30, 7, -4], [23, 0, -2]);
  S.add(new THREE.HemisphereLight(0x8088c4, 0x5a3a38, 1.3)); const key = new THREE.DirectionalLight(0xa09ad0, .62); key.position.set(-6, 12, 9); S.add(key);
  const fires = [torch(S, -5.9, -3.2, height, { k: 44 }), torch(S, 2.9, -3.7, height, { k: 26, far: 11, shadow: false })];
  const fill = new THREE.PointLight(0xffd0a0, 17, 9, 1.6); fill.position.set(-3.9, 3.0, 3.4); S.add(fill);                 // 騎士那一群面向鏡頭，補一點火光在臉上
  const beams = [...shaftBeams(S, [3.0, 12, -4.9], [.3, -.1, -.6], { w: 5.2, k: .10, dk: .035 }), ...shaftBeams(S, [20.0, 12, -.9], [17.9, -.1, 3.4], { w: 3.4, step: .6, k: .10, dk: .04 })];
  const mists = mistSheets(S, [[-4, .5, -3.6, 24, 3, .05, 0x7a86c8], [16, .5, -3.6, 24, 3, .06, 0x7a9ac8], [24, .6, -1.6, 9, 3.4, .12, 0x86a8ff], [-6, -1.6, 7.0, 24, 4, .20, 0x5a5a9a], [12, -1.8, 5.6, 26, 4, .20, 0x5a5a9a]]);
  const dust = motes(air, { n: 420, near: 190, seed: 19, from: [.6, -.9], lit: [.3, -.6], lean: [2.7, -4.3], area: [-13, 40, -5, 9] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, 11.4, -4.0, 0], [.7, 12.1, -3.6, 1], [.9, 19.7, 2.2, 1], [.7, 15.6, 4.4, 0], [.8, 24.7, -3.9, 0], [.6, -9.9, -4.0, 1]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[11.6, .8, -3.5, 5], [19.4, .7, 2.6, 3.6], [24.5, .8, -3.4, 4]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0x74c4b0, k, 5.5, 1.8); l.position.set(x, y, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1.0, -8.2, -4.1, 0], [.9, 5.9, -4.1, 1], [.85, -2.0, 3.2, 0], [.9, 5.4, 2.3, 1], [1.0, 14.4, -3.8, 0], [.8, 19.9, 4.2, 1], [.9, 21.8, -.3, 0], [.8, -11.6, -3.6, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.2, -10.6, 2.6, RK); put('rock', .7, 6.9, 1.6, { ...RK, flip: true }); put('rock', .6, 12.6, .2, RK); put('bones', .9, 10.4, -3.6, {}); put('bones', .8, 21.3, -1.0, { flip: true }); put('bones', .8, -8.6, 2.6, {});
  webs(S, tx, [[-11.6, 2.6, -4.9, 2.4, .3, 0], [7.2, 2.5, -5.1, 2.3, -.25, 1], [17.0, 2.8, -4.9, 2.4, .2, 0], [9.7, 1.5, -.7, 1.5, -.5, 1]]);
  leaves(S, 900, { ...ground, box: [-14, 27, -5, 9], seed: 47 });
  let lid = 0;
  return {
    scene: S, air, height, walkable, view: { x: [-7.2, 21.6], z: [-3.2, 1.7] }, chest: box, open(k) { lid = k; },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; for (const f of fires) f(t);
      sun.intensity = 1250 * (.94 + .06 * Math.sin(t * .4)); nook.intensity = 620 * (.93 + .07 * Math.sin(t * .5 + 2)); exit.intensity = 210 * (.9 + .1 * Math.sin(t * .7)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.85 + .15 * Math.sin(t * .9 + i * 2)); });
      sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; }); box.userData.lid.rotation.x = -lid * 1.75;
    },
  };
}
