// 石碑：從左下往右上爬的泥土坡，盡頭是一整根巨大的石化樹幹，凹進去的那一面從頭到腳刻滿古文字。
// 字分成六段，跟派蒂亞唸的六段對應；light(段, 唸到哪裡 0～1, 多亮) 讓刻痕由左到右亮起來。
import * as THREE from 'three';
import { smooth, fbm, polyDist, rng, canvas, pixTex, clamp } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, card, shaftBeams, mistSheets, webs, leaves, motes } from './cave.js';

const TOP = [[-18, -1.4], [-12, -1.6], [-7, -2.6], [-2, -4.0], [2.4, -5.0], [4.2, -5.3], [11.8, -5.3], [13.6, -4.7], [18, -4.6], [24, -5.0]];
const FLOOR = [...TOP, [24, 1.2], [18, 1.8], [12, 2.6], [5, 2.4], [0, 2.9], [-5, 3.7], [-11, 4.2], [-18, 4.0]];
const PATH = [[-18, 1.6], [-11, 1.5], [-5.6, 1.0], [-1.6, -.4], [2.6, -1.9], [8, -2.4], [14, -1.9], [24, -2.0]];
const WALLS = [{ line: [[-19, -2.1], [-12, -2.35], [-7, -3.3], [-2, -4.7], [2.2, -5.7]], out: [0, -1] }, { line: [[14.0, -5.6], [18, -5.4], [25, -5.8]], out: [0, -1] }];
const SOLIDS = [[-6.6, -1.2, 1.4], [1.4, 1.5, 1.35], [13.9, .9, 1.45], [-11.2, 3.0, .5]];
export const lift = x => 1.35 * smooth(-13, 3, x);
export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 610, z * 1.7) - .5) * .7, back = z < -1 && d < 0 && polyDist(FLOOR, x, z + 4) > d; return lift(x) + (fbm(x * .5 + 330, z * .5 + 80) - .5) * .22 - (back ? 0 : smooth(.1, -1.5, d + e) * 7.4); }
export const walkable = (x, z) => polyDist(FLOOR, x, z) > .62 && x > -14 && x < 17 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

// ── 石碑：碑面 7.2×16，下緣埋在土裡
export const STELE = { x: 8, z: -5.5, w: 7.2, h: 16, y: 1.0 }; const TPX = 40;
const LINES = [6, 4, 2, 4, 4, 6];                                                               // 六段各刻幾行
export const VERSE = [];                                                                        // 每一段的中心有多高（鏡頭要對準的地方）
function carve(tx) {
  const W = STELE.w * TPX, H = STELE.h * TPX, R = rng(1734), [mc, mg] = canvas(W, H), order = new Uint8Array(W * H * 2); mg.lineWidth = 1.7; mg.lineCap = 'round'; mg.lineJoin = 'round'; mg.strokeStyle = '#fff';
  // 自己編的字母：每個字母兩三筆，直、彎、斜、橫各種搭配
  const abc = Array.from({ length: 24 }, (_, i) => { const r = rng(900 + i * 7), s = [], p = v => v[r() * v.length | 0]; const stem = p([1, 3, 5]); if (r() < .7) s.push(g => { g.moveTo(stem, 1); g.lineTo(stem + p([-1, 0, 1]) * .8, 10); }); const cy = p([3.4, 7]), cr = p([2.2, 2.9]), a0 = r() * 6.28; s.push(g => { g.moveTo(3.4 + Math.cos(a0) * cr, cy + Math.sin(a0) * cr); g.arc(3.4, cy, cr, a0, a0 + p([3.3, 4.4, 6.28])); }); const k = r(); if (k < .4) s.push(g => { g.moveTo(.6, p([2, 5, 9])); g.lineTo(6.4, p([2, 5, 9])); }); else if (k < .75) s.push(g => { g.moveTo(1, 10.4); g.lineTo(6.2, p([1, 4])); }); else s.push(g => { g.moveTo(5.6, 1); g.lineTo(5.6, 1.6); }); return s; });
  let y = 62; LINES.forEach((n, b) => {
    const y0 = y; for (let l = 0; l < n; l++) { let x = 38 + R() * 8; const end = l === n - 1 ? W * (.5 + R() * .2) : W - 42 - R() * 26; const x0 = x; while (x < end) { for (let k = 2 + R() * 5 | 0; k-- && x < end;) { mg.save(); mg.translate(x, y + (R() - .5) * 1.4); mg.beginPath(); for (const s of abc[R() * 24 | 0]) s(mg); mg.stroke(); mg.restore(); x += 8.6; } x += 7; }
      for (let j = Math.max(0, y - 2); j < y + 15; j++) for (let i = 0; i < W; i++) { const q = (j * W + i) * 2; order[q] = b + 1; order[q + 1] = clamp((l + clamp((i - x0) / (W - 80), 0, 1)) / n, 0, 1) * 255; } y += 16.6 | 0; }
    VERSE[b] = STELE.y + STELE.h - (y0 + y) / 2 / TPX; y += 21;
  });
  const M = mg.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && M[(y * W + x) * 4 + 3] > 120, [c, g] = canvas(W, H); for (let j = 0; j < H; j += tx.wall.height) for (let i = 0; i < W; i += tx.wall.width) g.drawImage(tx.wall, i, j);
  const A = g.getImageData(0, 0, W, H), a = A.data, [ec, eg] = canvas(W, H), E = eg.createImageData(W, H), e = E.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = (j * W + i) * 4, f = fbm(i * .022 + 3, j * .013 + 9), wear = fbm(i * .09 + 50, j * .07 + 20), u = Math.abs(i / W - .5) * 2, edge = smooth(1, .80, u + (wear - .5) * .16), cut = on(i, j) && wear < .73 && edge > .5, l = (a[q] + a[q + 1] + a[q + 2]) / 3;
    const base = [l * .55 + 62, l * .55 + 58 + 16 * smooth(.45, .65, f), l * .55 + 60 - 8 * smooth(.45, .65, f)], k = (.66 + .44 * f) * (.52 + .48 * edge) * (cut ? .36 : on(i - 1, j - 1) && edge > .5 ? 1.42 : on(i + 1, j + 1) ? .82 : 1);      // 刻痕暗、右下邊緣亮：光從左上來
    for (let z = 0; z < 3; z++) a[q + z] = clamp(base[z] * k, 0, 255); const o = (j * W + i) * 2; e[q] = cut ? 255 : 0; e[q + 1] = order[o] * 36; e[q + 2] = order[o + 1]; e[q + 3] = 255;
  }
  g.putImageData(A, 0, 0); eg.putImageData(E, 0, 0); const glow = new THREE.CanvasTexture(ec); glow.colorSpace = THREE.NoColorSpace; glow.magFilter = glow.minFilter = THREE.NearestFilter; glow.generateMipmaps = false;
  const geo = new THREE.PlaneGeometry(STELE.w, STELE.h, 24, 1), P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -.75 * Math.cos(P.getX(i) / STELE.w * Math.PI)); geo.computeVertexNormals(); geo.translate(STELE.x, STELE.y + STELE.h / 2, STELE.z);
  const face = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pixTex(c), roughness: .88 })); face.receiveShadow = true;
  const rune = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { map: { value: glow }, time: { value: 0 }, at: { value: new Array(6).fill(0) }, k: { value: new Array(6).fill(0) } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float time, at[6], k[6]; void main(){ vec3 m = texture2D(map, u).rgb; int b = int(m.g*255./36. + .5) - 1; if (m.r < .5 || b < 0) discard; float a = 0., g = 0.; for (int i = 0; i < 6; i++) if (i == b) { a = at[i]*1.06; g = k[i]; }
      float d = a - m.b, on = smoothstep(0., .03, d), tip = on*(1.-smoothstep(.0, .16, d))*step(a, 1.05); float w = .88 + .12*sin(time*2.1 + u.x*9. + u.y*31.); gl_FragColor = vec4(vec3(1.25,.70,.20)*w + vec3(1.5,1.35,.9)*tip, on*min(1., g*1.1)); }` })); rune.renderOrder = 1;
  return { face, rune };
}

export function buildStele(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }, C = STELE; S.fog = new THREE.FogExp2(0x080a12, .022); S.background = new THREE.Color(0x030306);
  S.add(groundMesh(tx, { ...ground, path: PATH, box: [-20, 26, -9, 8] }));
  const list = wallTrunks(WALLS, 5119); for (const g of list) { g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, lift((b.min.x + b.max.x) / 2), 0); }
  const T = (seed, r, h, x, y, z, hollow, tilt = 0) => { const g = trunk(seed, r, h, hollow); if (tilt) g.rotateZ(tilt); g.translate(x, y, z); list.push(g); };
  for (const [x, z, r] of [[-6.6, -1.2, 1.05], [1.4, 1.5, 1.0], [13.9, .9, 1.1]]) T((x * 71 + 2100) | 0, r, 1.15 + r * .35, x, lift(x) - .2, z, .8);                                            // 三個大樹樁
  for (const s of [-1, 1]) { T(610 + s, 1.0, 17.2, C.x + s * 4.0, .8, C.z - .1); T(620 + s, 1.5, 18.6, C.x + s * 5.6, .8, C.z - 1.5); T(630 + s, .55, 3.4, C.x + s * 4.3, .9, C.z + .9, 0, -s * .12); }                 // 碑面兩邊的樹皮
  { const R = rng(71); for (let i = 0; i < 13; i++) { const u = i / 12 - .5, r = .30 + R() * .26; T(700 + i * 13, r, 1.6 + R() * 2.2 + Math.abs(u) * 1.6, C.x + u * 7.4, C.y + C.h - .9, C.z - .62 + Math.abs(u) * .9 + (R() - .5) * .2); } }                      // 頂端參差不齊
  for (const [x, z, r, h] of [[-9, -9.5, 1.5, 11], [-3.2, -10, 1.8, 15], [1.0, -11.5, 1.6, 21], [15.6, -11, 1.8, 20], [20.4, -9.6, 1.6, 14]]) T((x * 53 + 8800) | 0, r, h, x, -.5, z);                       // 後面黑暗裡的巨木
  for (const [x, z, r, h, y] of [[-14.6, 6.8, 1.1, 4.4, -4.6], [-7.4, 6.2, .9, 4.0, -4.6], [17.4, 4.6, 1.2, 4.8, -4.4]]) T((x * 53 + 9300) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx))); const { face, rune } = carve(tx); S.add(face, rune);

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 60, a, .7, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 42; l.shadow.bias = -.0006; l.shadow.normalBias = .04; } S.add(l, l.target); return l; };
  const sun = spot(0xd4e2ff, 2300, .42, [3.2, 24, 8.5], [8, 7, -5.4], 2048), pool = spot(0xc4d8ff, 520, .36, [10.5, 15, -.5], [8, 1.3, -2.6]), left = spot(0xb4ccff, 420, .34, [-8, 13, 3], [-9.4, 0, 1.2]);
  S.add(new THREE.HemisphereLight(0x7a88c4, 0x4a3a3a, 1.3)); const key = new THREE.DirectionalLight(0x9aa2d0, .62); key.position.set(-6, 12, 9); S.add(key);
  const beams = [...shaftBeams(S, [3.4, 22, -1.2], [8.2, 1.0, -3.8], { w: 5.6, k: .026, dk: .010, color: 0xb4c8ff }), ...shaftBeams(S, [-7.4, 12, -1.6], [-9.4, .2, 1.2], { w: 3.4, k: .06, dk: .02 })];
  const mists = mistSheets(S, [[-9, .6, -.4, 16, 3, .06, 0x7a90c8], [4, 1.7, -4.2, 18, 3, .06, 0x8a9ad0], [-6, -1.8, 6.4, 26, 4, .20, 0x4e5a94], [10, -1.8, 5.0, 28, 4, .20, 0x4e5a94]]);
  const dust = motes(air, { n: 520, near: 230, seed: 59, from: [7.4, -3.2], lit: [8, -2.6], lean: [-2.4, -4.6], area: [-14, 34, -5, 9] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, -10.4, -1.3, 0], [.8, -9.6, -1.1, 1], [.9, -1.6, -3.2, 0], [1.0, 3.0, -4.4, 1], [.8, 13.0, -4.2, 0], [.9, 14.9, 1.5, 1], [.7, .5, 2.2, 0]]) put('mushroom', w, x, z, { emissive: .26, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-10, -.8, 6], [-1.4, -2.7, 4.6], [3.0, -3.9, 4.6], [13.2, -3.6, 5]].map(([x, z, k]) => { const l = new THREE.PointLight(0x6ccab4, k, 6.4, 1.8); l.position.set(x, lift(x) + .85, z); l.userData.k = k; S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -12.4, -1.0, 1], [.95, -4.6, -2.6, 0], [.9, 1.4, -4.2, 1], [.9, 12.4, -4.4, 0], [.9, 15.6, -3.9, 1], [.9, 5.4, 1.9, 0], [.85, -3.0, 2.6, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.1, -11.2, 3.0, RK); put('rock', .6, 4.4, -4.4, RK); put('rock', .7, 11.6, -4.5, { ...RK, flip: true }); put('bones', .85, -7.8, 2.9, {}); put('bones', .8, 10.2, 1.7, { flip: true });
  webs(S, tx, [[-13.4, 2.2, -2.0, 2.4, .2, 0], [-4.4, 3.4, -3.8, 2.6, .5, 1], [2.4, 4.4, -5.2, 2.6, .3, 0], [14.0, 4.6, -5.0, 2.8, -.4, 1]]);
  leaves(S, 1000, { ...ground, box: [-17, 22, -5, 4], seed: 91 }); const warm = new THREE.PointLight(0xffc070, 0, 9, 1.6); warm.position.set(C.x, 6, C.z + 1.6); S.add(warm); const u = rune.material.uniforms;
  return {
    scene: S, air, height, walkable, lift, view: { x: [-10.4, 12.4], z: [-3.3, 1.6] },
    light(i, at, k) { u.at.value[i] = at; u.k.value[i] = k; if (k > .5) { warm.position.y = VERSE[i]; warm.intensity = 7 * at * k; } },
    dark() { u.k.value.fill(0); u.at.value.fill(0); warm.intensity = 0; }, dim(k) { warm.intensity *= k; },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; u.time.value = t;
      sun.intensity = 2300 * (.95 + .05 * Math.sin(t * .4)); pool.intensity = 520 * (.93 + .07 * Math.sin(t * .5 + 2)); left.intensity = 420 * (.92 + .08 * Math.sin(t * .6)); glows.forEach((l, i) => { l.intensity = l.userData.k * (.82 + .18 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; });
    },
  };
}
