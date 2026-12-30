// 往裡面的直通道：左邊進來，右邊一條很寬的通道一路往上，盡頭是死路，牆邊放著一個箱子。洞頂裂了縫，光從縫裡漏下來。
import * as THREE from 'three';
import { smooth, fbm, polyDist } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, chest, card, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const FLOOR = [[-16, -1.2], [-7, -1.4], [-1.4, -1.1], [-.4, -2.2], [-.6, -8], [-.2, -14], [-.5, -20.2], [3.4, -20.6], [7.4, -19.6], [7.8, -13], [7.4, -6], [8, 0], [7.4, 3.4], [3, 4.2], [-3, 3.2], [-9, 3.6], [-16, 3.3]];
const PATH = [[-16, 1.1], [-8, 1.3], [-1, 1.0], [2.4, -.6]], PATH2 = [[2.6, -8.6], [4.4, -12.6], [4.0, -15.4]];
const WALLS = [{ line: [[-17, -1.9], [-7, -2.1], [-1.6, -1.8]], out: [0, -1] }, { line: [[-1.1, -2.9], [-1.3, -8], [-.9, -14], [-1.2, -20.8]], out: [-1, 0] }, { line: [[-1.2, -21.0], [3.4, -21.3], [8, -20.3]], out: [0, -1] }, { line: [[8.2, -20.2], [8.5, -13], [8.1, -6], [8.7, 0], [8.2, 3.0]], out: [1, 0] }];
export const CHEST3 = [4.9, -18.7];
const SOLIDS = [[...CHEST3, .6], [6.4, -9.6, .7], [.9, -15.4, .6], [6.6, 1.6, .6], [-10.6, 2.6, .6]];

export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 310, z * 1.7) - .5) * .7; return (fbm(x * .5 + 230, z * .5 + 80) - .5) * .22 - (z > 1.8 || d > 0 ? smooth(.1, -1.5, d + e) : smooth(-1.7, -3.2, d)) * 6.5; }
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .62 && x > -14 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildDeep(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x0a0914, .023); S.background = new THREE.Color(0x040306);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-18, 11, -24, 7] }));
  const list = wallTrunks(WALLS, 2213), T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); };
  T(512, .72, 1.2, 6.4, -.15, -9.6, .75);
  for (const [x, z, r, h, y] of [[-12.6, 6.6, 1.1, 4.6, -4.6], [-6.6, 6.0, .9, 3.8, -4.8], [-.6, 6.8, 1.0, 3.6, -4.8], [6.0, 7.2, 1.2, 4.4, -4.6], [10.4, 5.2, 1.0, 5.4, -4.4]]) T((x * 53 + 5100) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx))); const box = chest(...CHEST3, height); S.add(box);

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .65, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xd8e4ff, 1150, .27, [6.2, 14, -11.6], [3.2, 0, -6.6], 2048), nook = spot(0xcfe0ff, 460, .19, [6.6, 13, -23.4], [4.7, 0, -18.4], 1024);
  S.add(new THREE.HemisphereLight(0x8088c4, 0x503640, 1.25)); const key = new THREE.DirectionalLight(0xa09ad0, .62); key.position.set(-6, 12, 9); S.add(key);
  const beams = [...shaftBeams(S, [5.7, 12, -10.6], [3.2, -.1, -6.6], { w: 4.6, k: .11, dk: .035 }), ...shaftBeams(S, [6.4, 12, -22.6], [4.7, -.1, -18.4], { w: 2.6, step: .6, k: .05, dk: .02 })];
  const mists = mistSheets(S, [[-9, .5, -.8, 16, 3, .06, 0x7a86c8], [3.6, .6, -11.6, 9, 3, .07, 0x7a86c8], [3.6, .6, -20.0, 10, 3, .05, 0x86a8ff], [-6, -1.8, 5.8, 24, 4, .20, 0x5a5a9a], [6, -1.8, 6.0, 14, 4, .18, 0x5a5a9a]]);
  const dust = motes(air, { n: 420, near: 200, seed: 41, from: [3.6, -7.4], lit: [3.2, -6.6], lean: [2.5, -4], area: [-13, 21, -20, 24] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, -9.4, -.7, 0], [.7, -8.6, -.5, 1], [.9, .4, -11.2, 1], [.7, .9, -10.6, 0], [.9, 7.0, -3.6, 0], [.7, 1.0, -19.4, 1]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-9.0, .8, -.1, 6], [.9, .8, -10.6, 5], [6.7, .8, -3.0, 4.6], [1.2, .8, -18.9, 3.6]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0x74c4b0, k, 6.5, 1.8); l.position.set(x, y, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -5.4, -.6, 0], [.9, -12.4, -.4, 1], [.9, .4, -4.6, 0], [.85, 6.9, -13.6, 1], [.9, .3, -16.9, 0], [.8, 7.0, -6.6, 1], [.8, -2.6, 2.4, 0]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.1, .9, -15.4, RK); put('rock', 1.0, 6.6, 1.6, { ...RK, flip: true }); put('rock', 1.0, -10.6, 2.6, RK); put('rock', .55, 2.4, -3.4, { ...RK, flip: true }); put('bones', .85, 6.4, -17.6, {}); put('bones', .8, 5.9, -1.4, { flip: true });
  webs(S, tx, [[-12.8, 2.5, -1.5, 2.3, .25, 0], [.3, 2.6, -20.5, 2.3, .4, 1], [7.4, 2.5, -19.4, 2.2, -.5, 0]]);
  leaves(S, 1000, { ...ground, box: [-15, 8, -20, 4], seed: 59 });
  let lid = 0;
  return {
    scene: S, air, height, walkable, view: { x: [-9.4, 4.4], z: [-17.4, .9] }, open(k) { lid = k; },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px;
      sun.intensity = 1150 * (.94 + .06 * Math.sin(t * .4)); nook.intensity = 460 * (.93 + .07 * Math.sin(t * .5 + 2)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.85 + .15 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; }); box.userData.lid.rotation.x = -lid * 1.75;
    },
  };
}
