// 皇宮的書房：灰泥牆、有溝的石柱、整面書櫃、八角石板地。晚上，桌上和地上的蠟燭是暖的，右邊窗戶照進來的月光是冷的。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, clamp, noise, pixTex, canvas } from './util.js';
import { card, flame, shaftBeams, motes } from './cave.js';

const L = -5.7, R = 13.2, BACK = -4.7, FRONT = 4.7;                                                    // 左牆、右牆、後牆、前面
export const DESK = [0, -1.75], SEAT = [0, -2.95], VASE = [-2.15, -1.5];                                // 書桌、克蕾亞的椅子、花台
const SOLIDS = [[...VASE, .5], [0, -4.4, .75], [4.9, -4.4, .75], [11.4, -4.4, .75], [-1.6, 2.1, .4], [4.4, 2.1, .4]];
export const height = () => 0;
export const walkable = (x, z) => x > L + (z > .6 ? 1.35 : .45) && x < R - .4 && z > BACK + .75 && z < FRONT - .3 && !(Math.abs(x - DESK[0]) < 1.65 && z > -3.6 && z < -1.05) && !((x < -.9 || x > 5.9 && x < 10.6) && z < BACK + 1.15) && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

// 八角石板：每一塊各取大理石貼圖的一小塊，四個角補一片灰色小方石，縫是黑的、上緣亮一線
const T = 30, PX = 40;
function tiles(marble) {
  const w = Math.round((R - L) * PX), h = Math.round((FRONT + 4 - BACK) * PX), [c, g] = canvas(w, h), [bc, bg] = canvas(w, h), q = rng(808), [, mg] = canvas(marble.width, marble.height); mg.drawImage(marble, 0, 0); const M = mg.getImageData(0, 0, marble.width, marble.height).data, A = g.createImageData(w, h), a = A.data, B = bg.createImageData(w, h), b = B.data, K = [];
  for (let i = 0; i < 40; i++) K.push([]); const at = (i, j) => K[j][i] ||= [q() * marble.width | 0, q() * marble.height | 0, .72 + q() * .5, q() < .5, 1 + (q() - .5) * .12];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = x / T | 0, j = y / T | 0, u = x % T, v = y % T, du = Math.min(u, T - 1 - u), dv = Math.min(v, T - 1 - v), d = du + dv, o = (y * w + x) * 4; let k, s, up = 1;
    if (d < 6) { s = [104, 106, 112]; k = .78 + noise(x * .4, y * .4) * .4; if (d > 4) { s = [22, 19, 22]; k = 1; up = 0; } }                                       // 四個角的小方石
    else if (du < 1 || dv < 1 || d < 7) { s = [20, 17, 20]; k = 1; up = 0; }
    else { const [mx, my, l, f, r] = at(i, j), p = ((my + (f ? u : v)) % marble.height * marble.width + (mx + (f ? v : u)) % marble.width) * 4; s = [M[p] * r, M[p + 1], M[p + 2] / r]; k = l * (v === 1 || d === 7 && v < T / 2 ? 1.34 : v === T - 2 || d === 7 ? .74 : 1); }
    for (let z = 0; z < 3; z++) { a[o + z] = clamp(s[z] * k, 0, 255); b[o + z] = up * 190 + 20; } a[o + 3] = b[o + 3] = 255;
  }
  g.putImageData(A, 0, 0); bg.putImageData(B, 0, 0); const bump = new THREE.CanvasTexture(bc); bump.magFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(R - L, FRONT + 4 - BACK).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pixTex(c, { aniso: 8 }), bumpMap: bump, bumpScale: .9, roughness: .46, metalness: .04 })); m.position.set((L + R) / 2, 0, (BACK + FRONT + 4) / 2); m.receiveShadow = true; return m;
}
// 石柱：十四道溝，上下各有幾圈線腳
function pillar(x, z, h = 6) {
  const r = .40, body = new THREE.CylinderGeometry(r, r * 1.08, h, 84, 1, true), P = body.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 - .13 * Math.abs(Math.sin(a * 7)) ** 1.6; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } body.translate(0, h / 2 + .4, 0); body.computeVertexNormals();
  const list = [body.toNonIndexed()]; for (const [y, a, b, t] of [[0, .70, .70, .16], [.16, .66, .60, .10], [.26, .56, .54, .10], [.36, .52, .45, .10]]) { const q = new THREE.CylinderGeometry(b, a, t, 40); q.translate(0, y + t / 2, 0); list.push(q.toNonIndexed()); } const g = mergeGeometries(list); g.translate(x, 0, z); return g;
}

export function buildStudy(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), P = tx.props, I = tx.inn; S.fog = new THREE.FogExp2(0x0c0a14, .012); S.background = new THREE.Color(0x050409);
  const rep = (img, s) => { const t = pixTex(img, { repeat: true }); t.repeat.set(s, s); return t; }, std = (map, o) => new THREE.MeshStandardMaterial({ map, roughness: .9, ...o }), add = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; S.add(m); return m; };
  // 貼圖照實際大小鋪：每面牆、每個櫃子的木紋和灰泥粗細都一樣
  const box = (w, h, d, u = 4) => { const g = new THREE.BoxGeometry(w, h, d), N = g.attributes.normal, Q = g.attributes.position, V = g.attributes.uv; for (let i = 0; i < N.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i); Math.abs(N.getX(i)) > .5 ? V.setXY(i, z / u, y / u) : Math.abs(N.getY(i)) > .5 ? V.setXY(i, x / u, z / u) : V.setXY(i, x / u, y / u); } return g; };
  const plaster = std(rep(I.plaster, 1), { color: 0xd8ccb0 }), stone = std(rep(I.plaster, 1.4), { color: 0xd6cbb0, roughness: .8 }), green = std(rep(I.green, 1), { roughness: .35, color: 0xb8c4bc }), wood = std(rep(I.wood, 1), { roughness: .62, color: 0xc8b0a0 }), dark = std(rep(I.wood, 1), { roughness: .55, color: 0x8c705c }), gold = new THREE.MeshStandardMaterial({ color: 0x80581e, roughness: .42, metalness: .6 }), W = R - L, cx = (L + R) / 2;
  S.add(tiles(I.marble)); add(box(W, 6, .3), plaster, cx, 3, BACK - .15); add(box(W, .95, .12), green, cx, .475, BACK + .06); add(box(W, .13, .20), dark, cx, 1.0, BACK + .10); add(box(W, .14, .22), dark, cx, .07, BACK + .11); add(box(.3, 6, FRONT - BACK), plaster, L - .15, 3, (BACK + FRONT) / 2); add(box(.12, .95, FRONT - BACK), green, L + .06, .475, (BACK + FRONT) / 2); add(box(.20, .13, FRONT - BACK), dark, L + .10, 1.0, (BACK + FRONT) / 2); add(box(.3, 6, FRONT - BACK), plaster, R + .15, 3, (BACK + FRONT) / 2);
  add(mergeGeometries([0, 4.9, 11.4].map(x => pillar(x, BACK + .32))), stone);

  // 書櫃：正面整張貼圖，外面包木框
  const shelfTex = pixTex(I.shelf), shelf = std(shelfTex, { roughness: .8 }), sw = 4.4, shh = 3.05; for (const x of [-3.35, 8.15]) { const g = box(sw, shh, .62), m = add(g, wood, x, shh / 2, BACK + .33); add(new THREE.PlaneGeometry(sw - .02, shh - .02), shelf, x, shh / 2, BACK + .645, false); add(box(sw + .16, .12, .74), wood, x, shh + .06, BACK + .36); }
  // 左牆邊的矮櫃
  add(box(.85, .92, 3.7), wood, L + .44, .46, 2.6); add(box(.95, .08, 3.8), dark, L + .46, .96, 2.6);
  // 書桌：桌面嵌三塊黑漆板，正面有抽屜
  { const [dx, dz] = DESK, [tc, tg] = canvas(112, 40), [fc, fg] = canvas(112, 24); tg.drawImage(I.wood, 0, 0); tg.fillStyle = 'rgba(40,22,12,.35)'; tg.fillRect(0, 0, 112, 40); for (const [x, w] of [[6, 24], [34, 44], [82, 24]]) { tg.fillStyle = '#120b0a'; tg.fillRect(x, 6, w, 28); tg.fillStyle = '#1e1518'; tg.fillRect(x + 1, 7, w - 2, 26); tg.fillStyle = '#7d5426'; tg.fillRect(x, 6, w, 1); tg.fillRect(x, 6, 1, 28); }
    fg.drawImage(I.wood, 0, 0); for (const [x, w] of [[5, 28], [37, 38], [79, 28]]) { fg.strokeStyle = '#1d100a'; fg.lineWidth = 1; fg.strokeRect(x + .5, 5.5, w, 13); fg.fillStyle = 'rgba(255,200,140,.10)'; fg.fillRect(x + 1, 6, w - 1, 1); fg.fillStyle = '#d0a04c'; fg.fillRect(x + w / 2 - 1, 11, 3, 2); }
    add(new THREE.BoxGeometry(2.9, .09, 1.02), [dark, dark, std(pixTex(tc), { roughness: .34 }), dark, dark, dark], dx, .80, dz); add(new THREE.BoxGeometry(2.72, .40, .86), [dark, dark, dark, dark, std(pixTex(fc), { roughness: .6 }), dark], dx, .56, dz); for (const x of [-1.3, 1.3]) for (const z of [-.38, .38]) add(box(.11, .4, .11), dark, dx + x, .2, dz + z); }

  const put = (n, h, x, z, o) => { const t = P[n], m = card(t.tex, h * t.w / t.h, h, x, z, { ground: height, ...o }); S.add(m); return m; };
  put('vase', 1.95, ...VASE, { emissive: .05 }); put('banner', 2.75, 2.45, BACK + .22, { y: .62, tint: 0xd8c8c0 });
  const top = .87, D = DESK[1]; put('openbook', .30, .42, D + .12, { y: top }); put('quill', .44, 1.12, D - .10, { y: top }); put('books', .34, -1.12, D + .16, { y: top });
  put('books', .42, L + .5, 1.5, { y: 1.02 }); put('scroll', .22, L + .5, 2.5, { y: 1.02, flip: true }); put('globe', 1.25, 6.6, -3.55, {}); put('books', .40, 5.75, -3.75, {}); put('scroll', .20, 10.7, -3.4, {});

  // 蠟燭：三根一組，火苗用像素火
  const flames = [], wax = new THREE.MeshStandardMaterial({ color: 0xf0e2c0, roughness: .7, emissive: 0xffb060, emissiveIntensity: .22 });
  const candle = (x, y, z, h, s = .20) => { const c = add(new THREE.CylinderGeometry(.045, .05, h, 9), wax, x, y + h / 2, z); c.castShadow = false; const f = flame(); f.scale.setScalar(s); f.position.set(x, y + h + .012, z); S.add(f); flames.push(f); };
  const lamp = (x, y, z, k, far, shadow) => { const l = new THREE.PointLight(0xffa552, k, far, 1.6); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .05; l.shadow.radius = 3; } S.add(l); return Object.assign(l, { k0: k, at: [x, y, z] }); }, lamps = [];
  for (const x of [-1.6, 4.4]) { add(new THREE.CylinderGeometry(.21, .25, .05, 20), gold, x, .025, 2.1); add(new THREE.CylinderGeometry(.1, .15, .07, 16), gold, x, .08, 2.1); add(new THREE.CylinderGeometry(.03, .045, .5, 8), gold, x, .3, 2.1); add(new THREE.BoxGeometry(.64, .035, .1), gold, x, .56, 2.1); for (const [d, h] of [[-.25, .26], [0, .34], [.25, .22]]) candle(x + d, .58, 2.1, h); lamps.push(lamp(x, 1.7, 1.95, 15, 9.5, true)); }
  { const x = -.72, z = D - .22; add(new THREE.CylinderGeometry(.13, .15, .03, 14), gold, x, top, z); add(new THREE.CylinderGeometry(.022, .03, .26, 6), gold, x, top + .13, z); add(new THREE.BoxGeometry(.36, .03, .07), gold, x, top + .27, z); for (const [d, h] of [[-.14, .14], [0, .2], [.14, .11]]) candle(x + d, top + .285, z, h, .15); lamps.push(lamp(x + .1, 1.75, z + .1, 6.5, 6.5, false)); }
  for (const x of [-4.4, 7.0]) lamps.push(lamp(x, 3.5, -2.6, 5, 6, false));                                     // 畫面外還有別的燭火，書櫃才看得見

  // 窗戶的月光：窗框的影子投在右邊空著的地板上
  const [wc, wg] = canvas(96, 128); wg.fillStyle = '#000'; wg.fillRect(0, 0, 96, 128); wg.fillStyle = '#fff'; wg.beginPath(); wg.moveTo(16, 116); wg.lineTo(16, 46); wg.arc(48, 46, 32, Math.PI, 0); wg.lineTo(80, 116); wg.fill(); wg.fillStyle = '#000'; for (const x of [35, 57]) wg.fillRect(x, 0, 4, 128); for (const y of [46, 70, 93]) wg.fillRect(0, y, 96, 3);
  const pane = new THREE.CanvasTexture(wc); pane.colorSpace = THREE.SRGBColorSpace; const moon = new THREE.SpotLight(0x9cbcff, 1100, 40, .215, .2, 1.7); moon.map = pane; moon.position.set(12.5, 12.5, 7.5); moon.target.position.set(6.3, 0, -.6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.near = 5; moon.shadow.camera.far = 26; moon.shadow.bias = -.0008; moon.shadow.normalBias = .03; S.add(moon, moon.target);
  const beams = shaftBeams(S, [10.0, 7.6, 3.6], [6.6, 0, -1.2], { w: 3.6, k: .045, dk: .014, color: 0x9ab8ff }), dust = motes(air, { n: 360, near: 150, seed: 88, from: [7.6, .6], lit: [6.6, -1.2], lean: [5.3, 7.6], area: [-6, 19, -5, 9], color: [.95, .95, 1.05] });
  S.add(new THREE.HemisphereLight(0x8088b8, 0x6a4a34, 1.05)); const key = new THREE.DirectionalLight(0xffd8b0, .55); key.position.set(-5, 11, 10); S.add(key);
  let low = 0;
  return {
    scene: S, air, height, walkable, lamp: 2.2, view: { x: [-3.2, 9.4], z: [-2.0, 1.0] }, dim(k) { low = k; },                       // dim：燭火被風壓低（0＝平常、1＝快熄了）
    update(t, dt, px) {
      for (const m of [...beams, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; moon.intensity = 1100 * (.95 + .05 * Math.sin(t * .35));
      flames.forEach((f, i) => { f.material.uniforms.time.value = t + i * 3.7; const s = i > 5 ? .15 : .20; f.scale.set(s, s * (1 - low * .72) * (.92 + .16 * noise(t * 4 + i * 5, 2)), s); });
      lamps.forEach((l, i) => { l.intensity = l.k0 * (1 - low * .74) * (.88 + .09 * noise(t * 6 + i * 9, 1) + .12 * noise(t * 2 + i * 4, 8)); if (i < 2) { l.position.x = l.at[0] + (noise(t * 4 + i, 3) - .5) * .05; l.position.y = l.at[1] + (noise(t * 5 + i, 5) - .5) * .05; } });
    },
  };
}
