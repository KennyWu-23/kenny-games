// 洞穴外面：石頭山壁上的洞口、草地、樹，右邊一塊長著乾草的空地，中間立著一塊大岩石。第一張戶外地圖：傍晚前的斜陽、樹影、會隨風擺的草。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, lerp, clamp, smooth, fbm, noise, polyDist, lineDist, pixTex, canvas } from './util.js';
import { card, shaftBeams, mistSheets, motes, PXU } from './cave.js';

const LINE = [[-22, -4.0], [-13, -4.9], [-7, -4.5], [-3, -4.9], [.4, -4.6], [3.4, -5.0], [5.2, -6.4], [6.0, -9.2], [6.4, -18]], TOP = [...LINE, [-22, -18]], TALL = 3.5;      // 山壁腳下的線、山壁上面的範圍、山壁多高
export const MOUTH = [-3, -4.9], ROCK = [12.6, -2.4];                                          // 洞口、大岩石
const PATH = [[-3, -7], [-2.9, -3.4], [-2.2, -.6], [-2.8, 2.4], [-3.8, 8]], PATH2 = [[-2.2, .6], [1.6, 2.0], [6.4, 1.2], [11, 1.4], [17, .2], [26, -.6]], DRY = [[8.6, -4.6], [12, -5.4], [17.2, -4.4], [18.6, -1.2], [16, .6], [12.4, .2], [9.4, -.8]];      // 泥土路、岩石旁的乾草地
const TREES = [['treeb', 5.3, -7.6, -1.6], ['treea', 5.1, 3.4, -2.3], ['treeb', 4.9, 5.2, -3.6], ['treea', 5.6, 6.6, 3.2], ['treea', 5.0, 4.0, 4.6], ['treeb', 5.3, 19.4, -4.6], ['treea', 5.6, 21.4, -1.0], ['treea', 5.6, -11.6, .8], ['treeb', 5.6, -13.6, -2.6], ['treea', 5.1, 10.2, -9.0], ['treeb', 5.6, 13.4, -10.2], ['treea', 5.3, 17.0, -8.8], ['treeb', 5.6, 8.4, -12.0], ['treea', 5.8, 20.4, -10.6], ['treeb', 5.3, 24, -7.0]];
const SOLIDS = [[ROCK[0], ROCK[1], 1.05], ...TREES.map(([, , x, z]) => [x, z, .55])];
export const height = (x, z) => (fbm(x * .22 + 200, z * .22 + 80) - .5) * .9 * smooth(1.5, 6, Math.hypot(x - MOUTH[0], (z - MOUTH[1]) * .8)) + (fbm(x * .6 + 31, z * .6 + 12) - .5) * .16;
const inMouth = (x, z) => Math.abs(x - MOUTH[0]) < .7 && z > -7.4 && z < -3.6;
export const walkable = (x, z) => inMouth(x, z) || x > -14 && x < 23 && z < 5.6 && polyDist(TOP, x, z) < -.75 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

// 地面：嫩綠的草、偏黃的草、泥土路三種混在一起，交界用網點
const X0 = -22, X1 = 28, Z0 = -18, Z1 = 9;
const lush = (x, z) => smooth(9.5, 4.5, Math.hypot(x - MOUTH[0], (z + 1.6) * 1.25) + (fbm(x * .5 + 8, z * .5) - .5) * 5), trail = (x, z) => Math.min(lineDist(PATH, x, z), lineDist(PATH2, x, z)) + (fbm(x * .8 + 60, z * .8 + 5) - .5) * 1.9 + (noise(x * 2.6, z * 2.6 + 40) - .5) * .5 + (polyDist(TOP, x, z) > .6 && Math.abs(x - MOUTH[0]) > 1.3 || z < -8.6 ? 9 : 0);
function ground(tx) {
  const W = (X1 - X0) * PXU, H = (Z1 - Z0) * PXU, layer = img => { const [, g] = canvas(W, H); for (let y = 0; y < H; y += img.height) for (let x = 0; x < W; x += img.width) g.drawImage(img, x, y); return g.getImageData(0, 0, W, H); }, A = layer(tx.grass), B = layer(tx.dirt).data, a = A.data, bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], q = 8, w = W / q + 2 | 0, h = H / q + 2 | 0, V = [0, 1, 2].map(() => new Float32Array(w * h));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + i * q / PXU, z = Z0 + j * q / PXU; V[0][j * w + i] = lush(x, z); V[1][j * w + i] = trail(x, z); V[2][j * w + i] = fbm(x * .31 + 70, z * .31 + 2); }
  const at = (k, x, y) => { const i = x / q | 0, j = y / q | 0, u = x / q - i, v = y / q - j, o = j * w + i, T = V[k]; return (T[o] * (1 - u) + T[o + 1] * u) * (1 - v) + (T[o + w] * (1 - u) + T[o + w + 1] * u) * v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, d = (bayer[(y & 3) * 4 + (x & 3)] / 16 - .47) * .5, g = at(0, x, y), p = at(1, x, y), n = lerp(.74, 1.16, at(2, x, y)), G = g + d * .8 > .5, m = p + d * .7 < .95;
    const c = m ? [.80, .80, .78] : G ? [.86, 1.02, .78] : [1.30, 1.10, .66], s = m ? B : a; for (let k = 0; k < 3; k++) a[i + k] = clamp(s[i + k] * c[k] * n * (m ? .94 : 1), 0, 255);
  }
  const [c, g] = canvas(W, H); g.putImageData(A, 0, 0); return new THREE.MeshStandardMaterial({ map: pixTex(c), roughness: 1, metalness: 0, vertexColors: true });
}
function sheet(mat, keep, y, shade) {                                                          // 把符合條件的格子鋪成一片地
  const n = 3, nx = (X1 - X0) * n, nz = (Z1 - Z0) * n, pos = [], uv = [], col = [], id = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i / n, z = Z0 + j / n, k = shade(x, z); pos.push(x, y(x, z), z); uv.push(i / nx, 1 - j / nz); col.push(k, k, k); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (keep(X0 + (i + .5) / n, Z0 + (j + .5) / n)) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
const roof = (x, z) => TALL + (fbm(x * .4 + 11, z * .4 + 3) - .5) * .8 + smooth(-7, -15, z) * .8;
// 山壁：沿著線一格一格立起來，凹凸用雜訊推；洞口那一塊挖空，後面接一段越來越黑的隧道
function cliff(tx) {
  const step = .17, pts = []; let len = 0, sm = 0; for (let i = 1; i < LINE.length; i++) { const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / step); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n; pts.push([lerp(ax, bx, t), lerp(az, bz, t), len + L * t]); } len += L; if (bx === MOUTH[0]) sm = len; }
  const M = 24, pos = [], uv = [], col = [], id = [], hole = (s, v) => { const d = s - sm; return (d / 1.02) ** 2 + (Math.max(0, v - 1.05) / 1.05) ** 2 < 1; };
  pts.forEach(([x, z, s], i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, H = roof(x, z) + .06; for (let j = 0; j <= M; j++) { const v = -.3 + (H + .3) * j / M, o = (fbm(s * .7 + 5, v * .8 + 3) - .5) * 1.0 + (noise(s * 2.6, v * 2.6 + 8) - .5) * .30 - (j / M) ** 2 * .34 + smooth(.5, 0, v) * .22; pos.push(x + nx * o, v, z + nz * o); uv.push(s / 6.4, v / 6.4); const k = lerp(.62, 1.06, smooth(0, 1.1, v)) * (.86 + .28 * fbm(s * .5, v * .7 + 20)); col.push(k, k * lerp(1.06, 1, smooth(0, .9, v)), k * .98); } });
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < M; j++) { const H = roof(pts[i][0], pts[i][1]) + .06, v = -.3 + (H + .3) * (j + .5) / M; if (hole((pts[i][2] + pts[i + 1][2]) / 2, v)) continue; const a = i * (M + 1) + j, b = a + M + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals();
  const t = pixTex(tx.cliff, { repeat: true }), mat = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.2, roughness: 1, vertexColors: true, side: THREE.DoubleSide }), wall = new THREE.Mesh(g, mat); wall.castShadow = wall.receiveShadow = true;
  // 洞口一圈石頭
  const R = rng(77), rim = []; for (let i = 0; i < 12; i++) { const a = i / 11 * Math.PI, side = i < 2 || i > 9, r = .36 + R() * .14, b = new THREE.IcosahedronGeometry(r, 1), P = b.attributes.position, c = []; for (let k = 0; k < P.count; k++) { const f = .84 + .34 * noise(P.getX(k) * 6 + i * 9, P.getY(k) * 6 + P.getZ(k) * 5); P.setXYZ(k, P.getX(k) * f * 1.1, P.getY(k) * f, P.getZ(k) * f); const w = .74 + .3 * R(); c.push(w, w, w); } b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.rotateY(R() * 6); b.translate(MOUTH[0] - Math.cos(a) * (1.2 + (R() - .5) * .1), side ? .2 + Math.sin(a) * 2.4 : 1.05 + Math.sin(a) * 1.12, MOUTH[1] + .1 + R() * .16); rim.push(b); }
  const ring = new THREE.Mesh(mergeGeometries(rim), mat); ring.geometry.computeVertexNormals(); ring.castShadow = ring.receiveShadow = true;
  const hole3 = new THREE.CylinderGeometry(1.25, 1.1, 3.6, 18, 6, true); hole3.rotateX(Math.PI / 2); hole3.scale(1, 1.15, 1); { const P = hole3.attributes.position, c = []; for (let k = 0; k < P.count; k++) { const w = smooth(-1.9, 1.9, P.getZ(k)) ** 3 * .30; c.push(w, w, w); } hole3.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); hole3.translate(MOUTH[0], .95, MOUTH[1] - 1.9); }
  const back = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), new THREE.MeshBasicMaterial({ color: 0x030405, fog: false })); back.position.set(MOUTH[0], .95, MOUTH[1] - 3.6); return [wall, ring, new THREE.Mesh(hole3, mat), back];
}
// 一叢叢會隨風擺的草：畫三種葉片，種下去的時候照地面的顏色染色
const BLADES = [['....x.....x.....', '....x....xx..x..', '.x..xx...x...x..', '.xx..x..xx..xx..', '..x..xx.x...x...', '..xx.xx.x..xx.x.', 'x..x..xxx..x..x.', 'xx.xx.xx..xx.xx.', '.x..x.xx.xx..x..', '.xx.xxxx.x..xx..', '..xxxxxxxxxxx...']];
export function tufts(S, wind, list, w, h, tall, on = height) {
  const [c, g] = canvas(16, 11); BLADES[0].forEach((r, y) => [...r].forEach((k, x) => { if (k === 'x') { const v = 150 + (10 - y) * 10 + (x * 7 % 3) * 9; g.fillStyle = `rgb(${v},${v},${v * .9 | 0})`; g.fillRect(x, y, 1, 1); } }));
  const geo = new THREE.PlaneGeometry(w, h, 1, 2); geo.translate(0, h / 2, 0); const N = geo.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .95, .3);
  const m = new THREE.MeshStandardMaterial({ map: pixTex(c), alphaTest: .5, roughness: 1, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.wind = wind; s.vertexShader = 'uniform float wind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec2 q = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float k = position.y / ${h.toFixed(3)}; float gust = sin(wind * .9 - q.x * .35 + q.y * .2) * .5 + .5; transformed.x += k * k * (${(tall * .16).toFixed(3)} * gust + ${(tall * .05).toFixed(3)} * sin(wind * 3.1 + q.x * 2.3 + q.y * 1.7)); }`); };
  const M = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D(), col = new THREE.Color(); list.forEach(([x, z, s, hue, sat, li, f], i) => { o.position.set(x, on(x, z) - .03, z); o.rotation.y = (f ? .5 : -.4) * s; o.scale.setScalar(s); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, col.setHSL(hue, sat, li)); }); M.receiveShadow = true; M.frustumCulled = false; S.add(M); return M;
}

export function buildMeadow(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), wind = { value: 0 }, R = rng(4711); S.fog = new THREE.FogExp2(0xb8b48c, .010); S.background = new THREE.Color(0x4a5236);
  const mat = ground(tx.out), near = (x, z) => Math.abs(x - MOUTH[0]) < 1.5 && z < -4.2 ? .03 + .97 * smooth(-6.4, -4.2, z) ** 2 : lerp(.58, 1, smooth(.1, 1.8, -polyDist(TOP, x, z)));
  S.add(sheet(mat, (x, z) => polyDist(TOP, x, z) < .5 || inMouth(x, z) || Math.abs(x - MOUTH[0]) < 1.4 && z > -9, height, near), sheet(mat, (x, z) => polyDist(TOP, x, z) > .1, roof, () => .92), ...cliff(tx.out));

  // 斜陽從左上方照過來，樹影往右拉長
  const sun = new THREE.DirectionalLight(0xffdca0, 4.3); sun.position.set(-12, 17, 9); sun.target.position.set(3, 0, -2); sun.position.add(sun.target.position); sun.castShadow = true; sun.shadow.mapSize.set(4096, 2048); Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 15, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; S.add(sun, sun.target, new THREE.HemisphereLight(0xa8c4e8, 0x6a6236, 1.5));

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  const tree = (n, h, x, z, o) => { const t = P[n], m = put(n, h * t.w / t.h, x, z, o); m.userData.k = .010 + R() * .006; sway.push(m); return m; };
  TREES.forEach(([n, h, x, z], i) => tree(n, h, x, z, { flip: i % 3 === 1, tint: z < -7 ? 0x848c74 : n === 'treea' ? 0xccc8b4 : 0xd0ccb0 }));
  for (const [n, h, x, z] of [['treeb', 4.2, -9.4, -7.4], ['treea', 4.0, -5.6, -8.6], ['treeb', 4.2, -.6, -8.0], ['treea', 4.0, 3.2, -9.4], ['treea', 4.2, -13.4, -8.4], ['treeb', 4.4, -17, -7.6], ['treeb', 4.4, 1.6, -12.4], ['treea', 4.4, -7.8, -12.0]]) tree(n, h, x, z, { ground: roof, tint: 0x8a9078 });      // 山壁上面的樹
  for (const [n, w, x, z, f, o] of [['bush', 1.5, -5.4, -4.0, 0], ['bush', 1.2, .2, -3.8, 1], ['bush', 1.6, 4.6, -4.6, 1], ['shrub', 1.3, -9.6, -3.4, 0], ['shrub', 1.2, 6.6, -1.4, 1], ['bush', 1.8, 8.2, 3.6, 0], ['bush', 1.6, 2.2, 4.8, 1], ['bush', 1.5, -8.6, 4.4, 0], ['shrub', 1.4, 17.6, 1.8, 1], ['bush', 1.6, 18.8, -6.6, 0], ['flower', .7, 1.4, -3.2, 0], ['flower', .6, 2.0, -2.7, 1], ['flower', .6, -6.6, .8, 0], ['weed', .7, -1.2, 1.2, 0], ['weed', .7, -5.0, 2.6, 1], ['weed', .6, 10.4, .8, 0], ['flower', .6, 15.2, -5.0, 1], ['weed', .7, 6.8, -3.6, 1]]) sway.push(Object.assign(put(n, w, x, z, { flip: !!f, tint: n === 'bush' ? 0x909c74 : 0xb4b8a0, ...o }), { userData: { k: .018 } }));
  { const t = P.boulder, h = 2.35; put('boulder', h * t.w / t.h, ...ROCK, {}); } for (const [w, x, z, f] of [[.62, -5.2, 3.4, 0], [.42, -3.9, 2.7, 1], [.55, 9.4, -6.6, 0], [.5, 16.6, 1.2, 1], [.4, 4.8, 1.8, 0]]) put('rock', w, x, z, { flip: !!f, tint: 0xd8ccb8 });

  // 草
  const free = (x, z) => polyDist(TOP, x, z) < -.25 && trail(x, z) > 1.0, grass = [], tall = []; for (let i = 0; i < 9000; i++) { const x = X0 + R() * (X1 - X0), z = -13 + R() * 21; if (!free(x, z)) continue; const g = lush(x, z) > .5, n = noise(x * 1.1, z * 1.1); if (n < .30) continue; grass.push([x, z, .7 + R() * .6, g ? .22 + R() * .05 : .15 + R() * .045, g ? .42 : .40, (g ? .115 : .165) + R() * .055, R() > .5]); }
  for (let i = 0; i < 1500; i++) { const x = 8 + R() * 11, z = -5.6 + R() * 6.6; if (polyDist(DRY, x, z) < .1 + noise(x * 2, z * 2) * .5 || Math.hypot(x - ROCK[0], (z - ROCK[1] + .3) * 1.5) < .9) continue; tall.push([x, z, .75 + R() * .5, .125 + R() * .03, .44, .20 + R() * .08, R() > .5]); }
  const lip = []; for (let i = 1; i < 9; i++) { const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i], L = Math.hypot(bx - ax, bz - az); for (let d = 0; d < L; d += .16) { const t = d / L, x = lerp(ax, bx, t) + (R() - .5) * .3, z = lerp(az, bz, t) - .12 - R() * .5; lip.push([x, z, .8 + R() * .6, .22 + R() * .05, .42, .12 + R() * .06, R() > .5]); } }
  tufts(S, wind, lip, .46, .30, .5, roof); tufts(S, wind, grass, .46, .30, .5); tufts(S, wind, tall, .54, .56, 1);

  const beams = [...shaftBeams(S, [-10.5, 9, -4.4], [-3.4, 0, -1.4], { w: 3.8, k: .050, dk: .016, color: 0xffe2a0 }), ...shaftBeams(S, [5.6, 9, -5.4], [12.2, 0, -2.0], { w: 4.6, k: .060, dk: .018, color: 0xffe2a0 })], mists = mistSheets(S, [[-6, .6, -3.6, 18, 3, .05, 0xffe0a0], [13, .6, -5.6, 18, 4, .06, 0xffe0a0], [4, 4.4, -9, 40, 5, .07, 0xd8dca8]]);
  const dust = motes(air, { n: 520, near: 150, seed: 21, from: [11.6, -2.0], lit: [12.2, -2.0], lean: [-6.6, -3.4], area: [-14, 38, -5, 9], color: [1.25, 1.1, .7] }), cave = new THREE.PointLight(0x6a86b0, 1.6, 4, 1.6); cave.position.set(MOUTH[0], 1.2, MOUTH[1] - .8); S.add(cave);
  const soul = new THREE.PointLight(0xc8b8ff, 0, 6, 1.5); soul.position.set(ROCK[0], 1.1, ROCK[1] + .7); S.add(soul);
  return {
    scene: S, air, height, walkable, day: true, view: { x: [-8.4, 16.4], z: [-3.4, 1.6] }, soul(k) { soul.intensity = 3.2 * k; },
    update(t, dt, px) { wind.value = t; for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; sun.intensity = 4.3 * (.97 + .03 * Math.sin(t * .3)); sway.forEach((m, i) => { m.rotation.z = (Math.sin(t * .9 + m.position.x * .5) + .4 * Math.sin(t * 2.1 + i)) * m.userData.k; }); },
  };
}
