// 戰場：洞穴裡的一塊空地。跟原作一樣，碰到敵人就切到另一個畫面打；我方在右上、敵方在左下。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, lerp, clamp, smooth, fbm, polyDist, lineDist, pixTex, canvas } from './util.js';
import { trunk, addMat, SHAFT_F, FOG_F, card, PXU } from './cave.js';

const FLOOR = [[-14, -4.4], [-7, -4.9], [0, -4.6], [6, -5], [14, -4.2], [14, 4.6], [6, 4.9], [-2, 5.4], [-8, 5], [-14, 4.7]], PATH = [[-9, 4.6], [-4, 2.4], [0, .5], [4, -.6], [9, -3.4]];
export const HOMES = [[1.75, -.75], [3.15, .45], [4.3, -1.3], [4.35, 1.65], [5.5, .1]], SPOTS = { 1: [[-2.45, 1.3]], 2: [[-3.1, .7], [-1.7, 2.0]], 3: [[-3.5, .35], [-2.55, 1.45], [-1.15, 2.4]], 4: [[-4.7, .4], [-3.35, .15], [-2.45, 1.4], [-1.05, 2.4]], 5: [[-4.7, .15], [-3.6, -.5], [-3.9, 1.5], [-2.3, .9], [-1.6, 2.4]], 6: [[-5.0, .3], [-3.9, -.8], [-4.3, 1.6], [-2.7, .3], [-2.8, 2.0], [-1.3, 2.7]], 7: [[-5.0, .2], [-3.9, -.9], [-4.6, 1.6], [-2.6, -.4], [-3.3, 2.5], [-3.0, 1.0], [-1.4, 2.6]] };
export const floorY = (x, z) => (fbm(x * .5 + 60, z * .5 + 30) - .5) * .16 - smooth(.1, -1.5, polyDist(FLOOR, x, z)) * 6;

function ground(tx) {
  const X0 = -15, X1 = 15, Z0 = -7, Z1 = 8, W = (X1 - X0) * PXU, H = (Z1 - Z0) * PXU, [c, g] = canvas(W, H), [cs, gs] = canvas(W, H);
  for (let y = 0; y < H; y += tx.floor.height) for (let x = 0; x < W; x += tx.floor.width) g.drawImage(tx.floor, x, y); for (let y = 0; y < H; y += tx.sand.height) for (let x = 0; x < W; x += tx.sand.width) gs.drawImage(tx.sand, x, y);
  const A = g.getImageData(0, 0, W, H), a = A.data, b = gs.getImageData(0, 0, W, H).data, bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = X0 + x / PXU, wz = Z0 + y / PXU, i = (y * W + x) * 4, n = fbm(wx * .8 + 13, wz * .8 + 2), m = smooth(2.5, .9, lineDist(PATH, wx, wz) + (n - .5) * 2.6) + (bayer[(y & 3) * 4 + (x & 3)] / 16 - .5) * .16 > .5;
    const sh = lerp(.7, 1.1, fbm(wx * .33 + 2, wz * .33 + 8)) * (1 - .5 * smooth(1.4, .1, polyDist(FLOOR, wx, wz) + (n - .5) * .5)); const gr = (a[i] + a[i + 1] + a[i + 2]) / 3; for (let k = 0; k < 3; k++) a[i + k] = clamp((m ? b[i + k] * [.74, .66, .60][k] : lerp(gr, a[i + k], .62) * [1.36, 1.38, 1.62][k] + 5) * sh, 0, 255);
  }
  g.putImageData(A, 0, 0); const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 90, 50).rotateX(-Math.PI / 2); geo.translate(0, 0, (Z0 + Z1) / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const h = floorY(P.getX(i), P.getZ(i)), k = clamp(1 + (h + .25) * .42, 0, 1); P.setY(i, h); col.fill(k * k, i * 3, i * 3 + 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pixTex(c), roughness: .93, vertexColors: true })); m.receiveShadow = true; return m;
}
export function buildArena(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), R = rng(2024); S.fog = new THREE.FogExp2(0x0b0812, .026); S.background = new THREE.Color(0x040306); S.add(ground(tx));
  const wt = pixTex(tx.wall, { repeat: true }), mat = new THREE.MeshStandardMaterial({ map: wt, roughness: .9, vertexColors: true, side: THREE.DoubleSide, bumpMap: wt, bumpScale: 1.6 }), list = [];
  for (let x = -14; x < 14; x += .8 + R() * .34) for (let row = 0; row < 3; row++) { const g = trunk((R() * 1e6) | 0, .52 + R() * .28 + row * .12, 3.2 + R() * 1.1 + row * (1 + R() * .5)); g.rotateZ((R() - .5) * .08); g.translate(x + (R() - .5) * .3, -.25, -5.2 - Math.abs(x) * -.03 - row * .95 + (R() - .5) * .4); list.push(g); }
  for (const [x, z, r, h, y] of [[-7.6, -2.6, .7, 3.4, -.2], [7.9, -2.9, .85, 4.2, -.2], [-7.2, 6.6, 1.1, 3.6, -3.6], [8.0, 6.9, 1.3, 3.8, -3.6], [6.0, 7.4, .8, 2.6, -3.9]]) { const g = trunk((x * 91 + 700) | 0, r, h); g.translate(x, y, z); list.push(g); }
  const wm = new THREE.Mesh(mergeGeometries(list), mat); wm.castShadow = wm.receiveShadow = true; S.add(wm);
  // 光：頭頂一大片冷光照著打鬥的地方，左後方一點暖光把人的輪廓勾出來
  const sun = new THREE.SpotLight(0xcfdcff, 1150, 40, .40, .8, 1.7); sun.position.set(5.5, 14, -4); sun.target.position.set(.3, 0, .8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 6; sun.shadow.camera.far = 26; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; S.add(sun, sun.target);
  S.add(new THREE.HemisphereLight(0x8890cc, 0x5a3a38, 1.35)); const key = new THREE.DirectionalLight(0xb4a8d8, .75); key.position.set(-5, 11, 10); S.add(key);
  const warm = new THREE.PointLight(0xff9a45, 34, 14, 1.75); warm.position.set(-6.2, 1.9, -3.2); S.add(warm); const front = new THREE.PointLight(0xffe2c4, 13, 13, 1.6); front.position.set(.5, 3.6, 4.6); S.add(front);
  const shafts = []; for (let i = 0; i < 3; i++) { const a = new THREE.Vector3(4.2, 11, -4.4), b = new THREE.Vector3(.4 + i * .5, -.1, .4), d = b.clone().sub(a), m = new THREE.Mesh(new THREE.PlaneGeometry(5.6 - i, d.length()), addMat(SHAFT_F, 0xa9c4ff, .06 + i * .02)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize().negate()); m.rotateY(i * .16 - .16); shafts.push(m); S.add(m); }
  const mists = [[0, .5, -3.8, 24, 3, .06, 0x7a86c8], [0, -1.2, 6.4, 28, 4, .16, 0x5a5a9a]].map(([x, y, z, w, h, k, c]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), addMat(FOG_F, c, k)); m.position.set(x, y + h * .2, z); m.rotation.x = -.35; S.add(m); return m; });
  const put = (n, w, x, z, o) => { const t = tx.props[n], m = card(t.tex, w, w * t.h / t.w, x, z, o); m.position.y = floorY(x, z) - .03; S.add(m); };
  for (const [w, x, z, f] of [[1.0, 5.8, -3.3, 0], [.7, 6.6, -2.7, 1], [.8, -5.2, -3.6, 1], [.7, -6.6, 3.2, 0]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  for (const [x, z] of [[6, -2.6], [-5.2, -3]]) { const l = new THREE.PointLight(0x74c4b0, 4, 5.5, 1.8); l.position.set(x, .7, z); S.add(l); }
  for (const [w, x, z, f] of [[1.0, -3.2, -3.9, 0], [.9, 2.6, -3.9, 1], [1.0, 6.9, 2.6, 0], [.8, -6.1, 1.0, 1]]) put('fern', w, x, z, { flip: !!f }); const RK = { tint: 0xc8b08c };
  put('rock', 1.2, 6.4, 3.4, RK); put('rock', .7, -5.4, -1.8, RK); put('bones', .9, -6.9, .1, {}); put('bones', .8, 3.6, 3.6, { flip: true });
  for (const [x, y, z, w, ry, f] of [[-6.4, 2.4, -4.0, 2.4, .2, 0], [6.8, 2.7, -4.1, 2.5, -.3, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: tx.web, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide, roughness: 1, emissive: 0x9aa0c8, emissiveMap: tx.web, emissiveIntensity: .12 })); m.position.set(x, y, z); m.rotation.y = ry; if (f) m.scale.x = -1; S.add(m); }
  return { scene: S, air, height: floorY, update(t) { for (const m of [...shafts, ...mists]) m.material.uniforms.time.value = t; warm.intensity = 34 * (.9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3)); } };
}
