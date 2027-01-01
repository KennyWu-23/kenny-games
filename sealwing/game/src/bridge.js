// 深谷上的吊橋：左邊接空地的通道，右邊通到教徒躲的地方。snap(true)＝被爆炸震斷，只剩右岸掛著幾片木板。照原作：木板一片片有縫、細繩串著，由左下往右上微微斜；後面是從黑暗裡立起來的巨大石化樹幹。
import * as THREE from 'three';
import { smooth, fbm, polyDist, clamp, lerp, rng, canvas, pixTex } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, card, torch, shaftBeams, mistSheets, webs, leaves, motes, addMat, FOG_F } from './cave.js';

const LEFT = [[-15, -4.4], [-9, -4.7], [-5.2, -3.6], [-3.6, -1.6], [-3.3, .8], [-3.7, 2.9], [-5.6, 4.2], [-9.4, 4.4], [-15, 4.0]], RIGHT = [[17.0, -4.6], [20.6, -5.2], [30, -5.0], [30, .8], [25, 1.2], [21.5, 2.2], [18.2, 1.6], [16.7, -.4], [16.4, -2.6]];
const A = [-3.9, .75], B = [17.2, -1.75], WIDE = 1.16, N = 38, RISE = .16, SAG = .92;           // 橋的兩頭、半寬、木板數、右邊高多少、中間垂多少
const L = Math.hypot(B[0] - A[0], B[1] - A[1]), UX = (B[0] - A[0]) / L, UZ = (B[1] - A[1]) / L, YAW = -Math.atan2(UZ, UX);
export const GAP = 21, MID = lerp(A[0], B[0], (GAP + .5) / N);                                 // 會掉下去的那片木板、它在哪裡
const PATH = [[-15, .4], [-9, .2], [-3.4, .7]], PATH2 = [[16.6, -1.7], [22, -1.9], [30, -1.6]];
const SOLIDS = [[-7.4, -3.3, .3], [20.0, -3.9, .3], [-10.8, 3.0, .7], [24.8, .2, .7]];

const on = (x, z) => { const dx = x - A[0], dz = z - A[1]; return [(dx * UX + dz * UZ) / L, -dx * UZ + dz * UX]; };       // → 走了幾成、離橋中線多遠
const deck = s => RISE * s - SAG * 4 * s * (1 - s) + .05;
const ledge = (x, z) => { const l = polyDist(LEFT, x, z), r = polyDist(RIGHT, x, z), d = Math.max(l, r); return (fbm(x * .5 + 120, z * .5 + 33) - .5) * .2 - smooth(.1, -1.5, d + (fbm(x * 1.7 + 90, z * 1.7) - .5) * .7) * 6.5; };
const live = { walk: [], t: 0, wild: 0, cut: false };                                                         // 橋上有誰、時間、晃得多厲害
const bob = s => { let y = Math.sin(live.t * 1.1 + s * 9) * .022 * (1 + live.wild * 3) * 4 * s * (1 - s) * 2; for (const w of live.walk) { const d = (s - w) * L; y -= .085 * Math.exp(-d * d * .55); } return y; };
export function height(x, z) { const [s, d] = on(x, z), g = ledge(x, z); return !live.cut && s > 0 && s < 1 && Math.abs(d) < WIDE + .3 ? Math.max(g, deck(s) + bob(s)) : g; }
export const walkable = (x, z) => { const [s, d] = on(x, z); if (!live.cut && s > -.03 && s < 1.03 && Math.abs(d) < WIDE - .34) return true; return x > -12.6 && Math.max(polyDist(LEFT, x, z), polyDist(RIGHT, x, z)) > .62 && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r); };
export const wood = x => x > A[0] && x < B[0];                                                 // 踩在木板上：腳步聲不一樣

function plankTex() {                                                                          // 木板：橘褐色、直的木紋、兩頭各一個繩孔
  const [c, g] = canvas(14, 76), R = rng(61);
  for (let y = 0; y < 76; y++) for (let x = 0; x < 14; x++) { const k = (x === 0 ? .62 : x === 13 ? .5 : 1) * (y < 2 || y > 73 ? .62 : 1) * (.86 + .16 * fbm(x * .9 + 5, y * .08)) * (x === 1 ? 1.16 : 1); g.fillStyle = `rgb(${172 * k | 0},${102 * k | 0},${54 * k | 0})`; g.fillRect(x, y, 1, 1); }
  for (let i = 0; i < 18; i++) { g.fillStyle = R() > .4 ? 'rgba(60,28,12,.34)' : 'rgba(224,150,86,.25)'; g.fillRect(1 + R() * 12 | 0, R() * 70 | 0, 1, 4 + R() * 16 | 0); }
  for (const y of [5, 69]) { g.fillStyle = '#1c0f08'; g.fillRect(6, y, 2, 2); } return pixTex(c);
}
function ropeMesh(mat, n = 1) { const geo = new THREE.BufferGeometry(), M = N + 3; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 6), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(M * 6).map((_, i) => [0, .72, .69][i % 3]), 3)); const id = []; for (let i = 0; i < M - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); geo.setIndex(id); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.castShadow = true; return m; }

export function buildBridge(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(); S.fog = new THREE.FogExp2(0x080a16, .027); S.background = new THREE.Color(0x030409);
  S.add(groundMesh(tx, { floor: LEFT, path: PATH, box: [-17, 0, -8, 8], height: ledge }), groundMesh(tx, { floor: RIGHT, path: PATH2, box: [13, 31, -8, 6], height: ledge }));
  // 牆：兩頭的通道上緣；谷裡的巨大樹幹一根根立著，越後面越暗
  const list = [...wallTrunks([{ line: [[-16, -5.0], [-9.4, -5.4], [-6.4, -4.7]], out: [0, -1] }], 311), ...wallTrunks([{ line: [[20.0, -5.6], [24, -5.9], [31, -5.6]], out: [0, -1] }], 727)], T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); };
  for (const [x, z, r] of [[-2.2, -7.6, 1.5], [3.4, -6.6, 1.35], [8.6, -7.8, 1.7], [13.6, -6.4, 1.3], [18.0, -8.4, 1.5], [.6, -12.6, 1.9], [6.0, -13.4, 1.7], [11.4, -12.4, 2.0], [16.2, -14.0, 1.8], [-5.0, -13.0, 1.9], [22.0, -13.0, 1.9]]) T((x * 71 + 4100) | 0, r, 19 + (x * 7 % 3), x, -11, z);
  for (const [x, z, r, h, y] of [[-1.0, 6.6, 1.1, 3.4, -7.2], [4.6, 5.0, 1.0, 3.0, -7.4], [10.6, 5.4, 1.3, 3.8, -7.2], [15.0, 4.4, .9, 3.2, -6.6], [22.6, 5.0, 1.1, 4.6, -5.4], [-11.6, 7.4, 1.1, 4.4, -5.0]]) T((x * 53 + 2600) | 0, r, h, x, y, z);
  S.add(trunkMesh(list, wallMaterial(tx)));
  { const t = pixTex(tx.wall, { repeat: true }); t.repeat.set(7, 5); const g = new THREE.PlaneGeometry(46, 30, 46, 30).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, (fbm(P.getX(i) * .3 + 9, P.getZ(i) * .3 + 40) - .5) * 3.4); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, color: 0x6a6f86, roughness: 1 })); m.position.set(7, -9.2, -3); S.add(m); }       // 谷底的岩層

  // 橋：木板一片片擺好，每一格照橋的起伏更新位置
  const [pc] = [plankTex()], geo = new THREE.BoxGeometry(L / N * .80, .085, WIDE * 2); { const uv = geo.attributes.uv, side = [0, 1, 4, 5]; for (const f of side) for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, .5, .02 + uv.getY(f * 4 + i) * .02); }
  const planks = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: pc, roughness: .9 }), N), R = rng(29), o = new THREE.Object3D(), j = Array.from({ length: N }, () => ({ yaw: (R() - .5) * .07, off: (R() - .5) * .16, tilt: (R() - .5) * .05, y: (R() - .5) * .025 })); for (let i = 0; i < N; i++) planks.setColorAt(i, new THREE.Color().setHSL(.06 + R() * .02, .25 + R() * .3, .62 + R() * .26)); planks.castShadow = planks.receiveShadow = true; planks.frustumCulled = false; S.add(planks);
  const rm = new THREE.MeshStandardMaterial({ color: 0x8a7858, roughness: 1, side: THREE.DoubleSide }), ropes = [-1, 1].map(() => ropeMesh(rm)); S.add(...ropes);
  const pm = new THREE.MeshStandardMaterial({ map: tx.wall && pixTex(tx.wall), color: 0xa08a72, roughness: 1 }), hemp = new THREE.MeshStandardMaterial({ color: 0xc2ad84, roughness: 1 });
  for (const [e, s] of [[A, -.012], [B, 1.012]]) for (const d of [-1, 1]) { const x = lerp(A[0], B[0], s) - UZ * d * (WIDE + .14), z = lerp(A[1], B[1], s) + UX * d * (WIDE + .14), y = ledge(x, z), p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, 1.15, 8), pm); p.position.set(x, y + .45, z); p.rotation.z = (s < .5 ? 1 : -1) * .1; const w = new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .2, 8), hemp); w.position.set(x, y + .42, z); p.castShadow = w.castShadow = true; S.add(p, w); }
  // 斷了以後：只剩幾片木板掛在右邊的崖邊，繩子散開
  const wreck = new THREE.Group(); wreck.visible = false; wreck.position.set(B[0] - .5, 0, B[1]); S.add(wreck);
  { const HANG = [[-.10, -.16, .16, .82, -.50, 1], [-.62, -.98, -.20, 1.36, .12, 1], [-1.36, -1.02, .30, 1.20, -.62, .62], [-1.46, -2.30, -.06, 1.44, .46, 1]], ends = [[], []];
    for (const [x, y, z, rx, rz, len] of HANG) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pc, roughness: .9, color: 0xe8c8a8 })); m.rotation.order = 'ZXY'; m.rotation.set(rx, 0, rz); m.position.set(x, y, z); m.scale.z = len; m.castShadow = m.receiveShadow = true; wreck.add(m); m.updateMatrix(); [-1, 1].forEach((d, k) => ends[k].push(new THREE.Vector3(0, .05, d * WIDE * .9).applyMatrix4(m.matrix))); }
    const line = pts => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 8, .02, 4), rm); m.castShadow = true; wreck.add(m); };
    line([new THREE.Vector3(.72, .42, -1.32), ...ends[0], new THREE.Vector3(-2.3, -2.3, -.5), new THREE.Vector3(-2.2, -3.4, -.3)]); line([new THREE.Vector3(.42, .42, 1.25), ...ends[1], new THREE.Vector3(-2.0, -4.0, .3), new THREE.Vector3(-1.8, -4.8, .2)]);
    line([new THREE.Vector3(.72, .40, -1.32), new THREE.Vector3(.1, .30, -1.5), new THREE.Vector3(-.5, .46, -1.3), new THREE.Vector3(-.9, .2, -1.6)]); }
  const cold = new THREE.SpotLight(0xc6d8ff, 0, 40, .22, .8, 1.7); cold.position.set(13.4, 12, 5); cold.target.position.set(16.4, -.6, -1.4); S.add(cold, cold.target);
  let fall = -1, bend = 0; const lost = { y: 0, vy: 0, rx: 0, rz: 0 };
  function lay() {
    for (let i = 0; i < N; i++) { const s = (i + .5) / N, q = j[i]; o.position.set(lerp(A[0], B[0], s) - UZ * q.off, deck(s) + bob(s) + q.y - .05, lerp(A[1], B[1], s) + UX * q.off); o.rotation.set(q.tilt + Math.sin(live.t * 1.3 + s * 7) * .012 * (1 + live.wild * 3), YAW + q.yaw, Math.atan((RISE - SAG * 4 * (1 - 2 * s)) / L)); if (i === GAP && (fall >= 0 || bend)) { o.position.y += lost.y; o.rotation.x += lost.rx; o.rotation.z += lost.rz; } o.updateMatrix(); planks.setMatrixAt(i, o.matrix); } planks.instanceMatrix.needsUpdate = true;
    ropes.forEach((m, k) => { const P = m.geometry.attributes.position, d = (k ? 1 : -1) * (WIDE - .16); for (let i = 0; i < N + 3; i++) { const s = (i - 1) / N, y = i === 0 || i === N + 2 ? .42 + ledge(lerp(A[0], B[0], s), lerp(A[1], B[1], s)) : deck(s) + bob(s) + .008; const x = lerp(A[0], B[0], s) - UZ * d, z = lerp(A[1], B[1], s) + UX * d; P.setXYZ(i * 2, x, y + .017, z - .012); P.setXYZ(i * 2 + 1, x, y - .017, z + .012); } P.needsUpdate = true; });
  }

  // 光：谷裡一道冷光斜斜照在橋中段；兩頭各一點暖光
  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 44, a, .7, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 30; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const moon = spot(0xc6d8ff, 1500, .30, [11.5, 15, -6.5], [6.9, 0, -.6], 2048), deep = spot(0x8298d8, 300, .7, [5, -3, -3], [7, -2, -9]);
  S.add(new THREE.HemisphereLight(0x7f8cd0, 0x4a3a48, 1.15)); const key = new THREE.DirectionalLight(0xa09ad0, .62); key.position.set(-6, 12, 9); S.add(key);
  const fires = [torch(S, -7.4, -3.3, ledge, { k: 40 }), torch(S, 20.0, -3.9, ledge, { k: 40 })];
  const beams = [...shaftBeams(S, [10.9, 12, -5.4], [6.9, -.6, -.6], { w: 5.4, k: .10, dk: .035 }), ...shaftBeams(S, [1.6, 11, -9.6], [-.6, -7, -8.6], { w: 4, k: .06, dk: .02 })];
  const mists = mistSheets(S, [[7, -3.4, -5.4, 34, 5, .17, 0x5a6aa4], [7, -4.6, -1.6, 34, 5, .20, 0x505f9a], [7, -4.4, 3.4, 34, 5, .18, 0x505a94], [-9, .5, -3.6, 12, 3, .05, 0x7a86c8], [24, .5, -4, 14, 3, .06, 0x7a86c8]]);
  const dust = motes(air, { n: 420, near: 170, seed: 23, from: [7.4, -1], lit: [6.9, -.6], lean: [4, -4.8], area: [-13, 44, -6, 9] });

  const P = tx.props, sway = [], put = (n, w, x, z, q) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: ledge, ...q }); S.add(m); return m; };
  for (const [w, x, z, f] of [[.9, -10.2, -4.0, 0], [.7, -9.5, -3.7, 1], [.9, 25.6, -4.4, 0], [.7, 26.4, -4.1, 1]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-9.8, .7, -3.3, 4.6], [26, .8, -3.8, 4.6]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0x74c4b0, k, 5.5, 1.8); l.position.set(x, y, z); S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -5.6, -3.0, 0], [.85, -4.7, 2.6, 1], [.9, 18.6, -4.1, 0], [.8, 19.2, .9, 1], [.9, -12.0, 3.0, 0], [.8, 28, -4.2, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.2, -10.8, 3.0, RK); put('rock', 1.1, 24.8, .2, { ...RK, flip: true }); put('rock', .6, 18.0, -3.4, RK); put('bones', .8, 22.8, -4.0, {});
  webs(S, tx, [[-11.2, 2.6, -4.7, 2.4, .3, 0], [23.0, 2.6, -5.2, 2.3, -.2, 1]]);
  leaves(S, 260, { floor: LEFT, height: ledge, box: [-14, -3, -5, 5], seed: 71 }); leaves(S, 240, { floor: RIGHT, height: ledge, box: [16, 29, -5, 3], seed: 72 });
  live.walk.length = 0; lay();
  return {
    scene: S, air, height, walkable, view: { x: [-7.4, 22.6], z: [-2.0, 1.2] }, wood,
    weigh(list) { live.walk = list.filter(a => a.mesh.visible).map(a => on(a.x, a.z)).filter(([s, d]) => s > 0 && s < 1 && Math.abs(d) < WIDE).map(([s]) => s); },
    snap(on) { live.cut = on; wreck.visible = on; cold.intensity = on ? 420 : 0; planks.visible = !on; ropes.forEach(m => { m.visible = !on; }); },
    strain(k) { lost.y = -.10 * k; lost.rx = .10 * k; lost.rz = -.07 * k; if (fall < 0) bend = k; },                  // 木板先往下陷、歪一邊
    crack() { fall = 0; live.wild = 1; }, reset() { this.snap(false); fall = -1; bend = 0; live.wild = 0; Object.assign(lost, { y: 0, vy: 0, rx: 0, rz: 0 }); },
    update(t, dt, px) {
      live.t = t; live.wild = Math.max(0, live.wild - dt * .35); if (fall >= 0 && fall < 3) { fall += dt; lost.vy -= 11 * dt; lost.y += lost.vy * dt; lost.rx += dt * 2.6; lost.rz += dt * 1.3; } if (live.cut) { wreck.rotation.z = Math.sin(t * .9) * .025; wreck.rotation.x = Math.sin(t * .7 + 1) * .02; } else lay();
      for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; for (const f of fires) f(t);
      moon.intensity = 1500 * (.93 + .07 * Math.sin(t * .4)); deep.intensity = 300 * (.85 + .15 * Math.sin(t * .6)); glows.forEach((l, i) => { l.intensity = 4.6 * (.85 + .15 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.4 + i * 1.7) * .05; });
    },
  };
}
