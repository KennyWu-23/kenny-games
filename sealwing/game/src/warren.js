// 長彎道：缺口後面彎來彎去的通道，先往下、再往上。右邊盡頭看起來是一面牆，可是牆縫裡透著一絲光（白髮女子指的就是這裡，下一段會被劈開）。
import * as THREE from 'three';
import { smooth, fbm, polyDist } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, card, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const TOP = [[-18, -.4], [-12, -.8], [-8.6, -3.6], [-3.6, -5.2], [1.4, -4.8], [4.0, -2.2], [8.4, -1.6], [11.6, -3.8], [16, -5.4], [21, -5.0], [24.4, -2.8], [27.6, -3.4], [30, -5.6], [36, -5.8], [39, -3.2]];
const FLOOR = [...TOP, [39.4, 1.0], [36, 3.0], [30.6, 3.2], [26.4, 1.8], [22, .2], [17.4, -.6], [13.8, 1.4], [9.4, 3.8], [4.2, 3.2], [.6, -.2], [-3.2, -.8], [-6.4, 1.2], [-9.4, 4.2], [-13, 4.6], [-18, 4.4]];
const PATH = [[-18, 2.2], [-11.4, 2.0], [-7.8, -.8], [-3.6, -3.0], [.8, -2.6], [3.6, .4]], PATH2 = [[6.6, 1.2], [10.2, .2], [14.0, -2.4], [19.4, -2.8], [25, -.6], [30, -1.0], [33.6, -2.4], [33.4, -5.4]];
const WALLS = [{ line: TOP.map(([x, z]) => [x, z - .75]), out: [0, -1] }, { line: [[39.9, -3.8], [40.1, 1.0], [38.8, 2.4]], out: [1, 0] }], SOLIDS = [[-10.4, .2, .6], [7.2, 2.2, 1.15], [17.6, -4.2, .6], [28.2, 1.2, .55]];
export const SEAM = [33.4, -6.1];                                                                // 透光的牆縫：之後要劈開的地方
export const lift = x => -.9 * smooth(-10, 2, x) + 1.5 * smooth(9, 24, x);
export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 810, z * 1.7) - .5) * .7, back = z < 1.2 && d < 0 && polyDist(FLOOR, x, z + 4) > d; return lift(x) + (fbm(x * .5 + 450, z * .5 + 20) - .5) * .22 - (back ? 0 : smooth(.1, -1.5, d + e) * 7.4); }
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .62 && x > -14 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildWarren(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x090a12, .023); S.background = new THREE.Color(0x030306);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-20, 42, -9, 8] }));
  const list = wallTrunks(WALLS, 7307); for (const g of list) { g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, lift((b.min.x + b.max.x) / 2), 0); }
  const T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); }; T(533, .95, 1.4, 7.2, lift(7.2) - .15, 2.2, .78);
  for (const [x, z, r, h, y] of [[-14.4, 7.2, 1.1, 4.6, -4.6], [-7.6, 6.6, .9, 3.8, -4.8], [-2.4, 3.0, 1.0, 3.0, -4.8], [2.0, 6.0, 1.0, 3.2, -5.2], [12.6, 5.6, 1.1, 4.2, -4.8], [18.4, 3.4, 1.0, 3.8, -4.4], [24.4, 5.0, 1.0, 4.4, -4.4], [31.0, 6.6, 1.2, 4.6, -4.0], [38.6, 6.0, 1.1, 5.2, -4.0]]) T((x * 53 + 11900) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx)));

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .7, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xd4e4ff, 960, .27, [3.0, 14, -7.4], [.2, -.8, -2.6], 2048), mid = spot(0xc4d6ff, 620, .24, [22.6, 14, -7], [20.4, .5, -2.8]), end = spot(0xd8e4ff, 820, .27, [36.0, 15, -7.0], [33.2, .6, -2.8], 1024);
  S.add(new THREE.HemisphereLight(0x7a88c4, 0x4a383c, 1.25)); const key = new THREE.DirectionalLight(0x98a2d0, .6); key.position.set(-6, 12, 9); S.add(key);
  const beams = [...shaftBeams(S, [2.5, 12, -6.6], [.2, -.9, -2.6], { w: 4.2, k: .09, dk: .03 }), ...shaftBeams(S, [22.2, 12.5, -6.4], [20.4, .5, -2.8], { w: 3.4, k: .07, dk: .025 }), ...shaftBeams(S, [35.4, 13, -6.4], [33.2, .6, -2.8], { w: 4.2, k: .06, dk: .02, color: 0xc0d2ff })];
  const mists = mistSheets(S, [[-8, .3, -2.4, 16, 3, .06, 0x7a8cc8], [6, -.3, -2.4, 14, 3, .07, 0x7a8cc8], [18, .8, -4.8, 14, 3, .06, 0x7a8cc8], [33, 1.1, -5.0, 12, 3, .06, 0x8aa0e0], [-6, -2.2, 6.0, 24, 4, .20, 0x505a94], [12, -2.2, 5.6, 26, 4, .20, 0x505a94], [32, -1.4, 5.8, 22, 4, .20, 0x505a94]]);
  const dust = motes(air, { n: 520, near: 170, seed: 97, from: [1.2, -4.0], lit: [.2, -2.6], lean: [2.3, -4], area: [-15, 56, -7, 11] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, -11.6, -.1, 0], [.8, -5.8, -3.8, 1], [1.0, 5.4, -1.2, 0], [.7, 6.2, -1.0, 1], [.9, 12.4, -3.4, 0], [1.0, 23.4, -2.6, 1], [.8, 29.2, -4.0, 0], [.9, 37.6, -3.2, 1]]) put('mushroom', w, x, z, { emissive: .26, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-11.2, .5, 5.6], [-5.4, -3.2, 4.6], [5.8, -.6, 6.4], [12.4, -2.8, 4.6], [23.2, -2.0, 6], [29.4, -3.4, 4.4], [37.2, -2.6, 5]].map(([x, z, k]) => { const l = new THREE.PointLight(0x6ccab4, k, 6.4, 1.8); l.position.set(x, lift(x) + .85, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -8.0, -2.8, 1], [.9, -1.4, -4.4, 0], [.9, 2.6, -3.2, 1], [.9, 10.4, -2.4, 0], [.9, 19.6, -4.6, 1], [.9, 26.0, -2.4, 0], [.9, 31.0, -5.0, 1], [.85, -11.6, 3.9, 0], [.8, 35.4, 2.0, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.0, -10.4, .2, RK); put('rock', 1.0, 17.6, -4.2, { ...RK, flip: true }); put('rock', .95, 28.2, 1.2, RK); put('rock', .5, 14.6, -.4, RK); put('bones', .9, -3.0, -4.3, {}); put('bones', .8, 15.0, -4.4, { flip: true }); put('bones', .85, 26.8, .6, {}); put('bones', .8, 36.4, -4.4, { flip: true });
  webs(S, tx, [[-13.6, 2.4, -1.0, 2.4, .1, 0], [-6.6, 2.4, -4.2, 2.8, .4, 1], [2.6, 1.8, -3.6, 2.6, -.8, 0], [9.6, 1.9, -2.0, 2.4, .4, 1], [14.4, 2.6, -4.9, 2.6, .4, 0], [22.8, 3.2, -4.0, 2.6, -.6, 1], [31.0, 3.6, -5.7, 2.9, .3, 0], [38.2, 3.4, -4.2, 2.6, -.8, 1]]);
  leaves(S, 1400, { ...ground, box: [-17, 39, -6, 4], seed: 101 });
  // 牆縫裡的一絲光：細細一條，很淡，仔細看才會發現
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(.42, 3.2, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ float w = .5 + .13*sin(u.y*11.) + .07*sin(u.y*27.), d = abs(u.x - w); gl_FragColor = vec4(vec3(.75,.88,1.1)*(exp(-d*46.) + .10*exp(-d*7.))*(.12 + .88*smoothstep(.1,.75,sin(u.y*17.+1.)*.6 + sin(u.y*41.)*.4))*smoothstep(0.,.12,u.y)*smoothstep(1.,.6,u.y)*k, 1.); }' })); seam.position.set(SEAM[0], lift(SEAM[0]) + 1.65, SEAM[1] + .55); S.add(seam); const leak = new THREE.PointLight(0xa8c4ff, 4, 4.4, 1.8); leak.position.set(SEAM[0], lift(SEAM[0]) + .9, SEAM[1] + 1.1); S.add(leak);
  return {
    scene: S, air, height, walkable, lift, view: { x: [-10.6, 34.4], z: [-3.0, 1.6] },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; const b = .72 + .28 * Math.sin(t * .8); seam.material.uniforms.k.value = .42 * b; leak.intensity = 2.6 * b;
      sun.intensity = 960 * (.95 + .05 * Math.sin(t * .4)); mid.intensity = 620 * (.93 + .07 * Math.sin(t * .5 + 1)); end.intensity = 820 * (.94 + .06 * Math.sin(t * .45 + 2)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.82 + .18 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; });
    },
  };
}
