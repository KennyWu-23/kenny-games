// 教徒躲的地方：左邊一段靠牆的通道，右邊是大空地。自爆前後是同一張地圖：burn(true) 以後牆燒黑、地上焦了一片、冒煙，右上角的牆裂開一個可以走進去的缺口。
import * as THREE from 'three';
import { smooth, fbm, polyDist, rng, canvas } from './util.js';
import { groundMesh, wallTrunks, trunk, trunkMesh, wallMaterial, card, torch, shaftBeams, mistSheets, webs, leaves, motes, addMat, FOG_F } from './cave.js';

const FLOOR = [[-16, -4.4], [-8, -4.7], [-1.6, -4.4], [1.4, -5.4], [5, -6.6], [11, -7.0], [17, -6.5], [21.4, -5.0], [22.4, -1], [21.4, 3.2], [18, 5.0], [12.4, 5.6], [7, 5.2], [3.2, 3.4], [0, 1.2], [-4, .6], [-8, 1.5], [-11, 1.0], [-16, 1.3]];
const PATH = [[-16, -1.9], [-9, -1.7], [-3, -2.2], [2, -1.6], [6.6, .6], [10.4, .8]], PATH2 = [[9.4, -.4], [11, -2.8], [15, -3.4]];
const WALLS = [{ line: [[-17, -5.1], [-8, -5.4], [-1.8, -5.1], [1.0, -6.1], [4.8, -7.3], [11, -7.7], [17.2, -7.2], [22.2, -5.6]], out: [0, -1] }, { line: [[22.4, -5.6], [23.3, -1], [22.4, 3.0]], out: [1, 0] }];
const SOLIDS = [[-5.6, -3.8, .5], [2.4, -4.4, .3], [19.6, 1.8, .8], [6.4, 4.0, .6]];
export const PRIEST = [[9.4, -5.35], [11.0, -5.55], [12.6, -5.2]];                              // 三名教徒站的地方
export const COVER = [-5.0, -3.55];                                                             // 牆邊躲爆炸的地方

export const HOLE = [18.5, -6.3];                                                                // 爆炸以後牆上裂開的缺口
const state = { burnt: false, lying: [] };                                                       // lying：倒在地上的人，不能踩過去
export function height(x, z) { const d = polyDist(FLOOR, x, z), e = (fbm(x * 1.7 + 210, z * 1.7) - .5) * .7; return (fbm(x * .5 + 170, z * .5 + 60) - .5) * .22 - (z > -4 || d > 0 ? smooth(.1, -1.5, d + e) * 6.5 : 0); }
export const walkable = (x, z) => state.burnt && Math.abs(x - HOLE[0]) < .5 && z > -8 && z < -5 || polyDist(FLOOR, x, z) > .62 && x > -14 && !state.lying.some(([a, b]) => Math.hypot((x - a) / .95, (z - b) / .42) < 1) && !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);

export function buildLair(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), ground = { floor: FLOOR, height }; S.fog = new THREE.FogExp2(0x0b0812, .021); S.background = new THREE.Color(0x040306);
  S.add(groundMesh(tx, { ...ground, path: PATH, path2: PATH2, box: [-18, 25, -9, 8] }));
  const plug = [], list = wallTrunks(WALLS, 1291).filter(g => { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), in_ = Math.abs(c.x - HOLE[0]) < 1.25 && c.z < -5; if (in_) plug.push(g); return !in_; }), T = (seed, r, h, x, y, z, hollow) => { const g = trunk(seed, r, h, hollow); g.translate(x, y, z); list.push(g); };
  T(828, .95, 1.5, 19.6, -.15, 1.8, .75); T(133, .42, .9, -5.6, -.15, -3.9, .7);
  for (const [x, z, r, h, y] of [[-12.4, 4.4, 1.1, 4.6, -4.6], [-7.4, 5.0, .9, 3.4, -4.8], [-1.8, 4.4, 1.1, 4.0, -4.7], [2.0, 6.6, 1.0, 3.6, -4.8], [15.8, 8.0, 1.2, 4.0, -4.6], [21.6, 6.4, 1.1, 5.0, -4.6]]) T((x * 53 + 3300) | 0, r, h, x, y, z);
  const bark = wallMaterial(tx), shut = trunkMesh(plug, bark); S.add(trunkMesh(list, bark), shut);

  const spot = (c, k, a, from, to, map) => { const l = new THREE.SpotLight(c, k, 40, a, .65, 1.7); l.position.set(...from); l.target.position.set(...to); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.camera.near = 6; l.shadow.camera.far = 26; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } S.add(l, l.target); return l; };
  const sun = spot(0xd8e4ff, 1000, .34, [14.6, 14, -4.4], [10.4, 0, -.6], 2048), back = spot(0x9d86ff, 110, .42, [11, 9, -10], [11, 0, -4.8]);
  S.add(new THREE.HemisphereLight(0x8088c4, 0x5a3a38, 1.3)); const key = new THREE.DirectionalLight(0xa09ad0, .64); key.position.set(-6, 12, 9); S.add(key);
  const fires = [torch(S, 2.4, -4.4, height, { k: 40 })], fill = new THREE.PointLight(0xffd8b0, 15, 10, 1.6); fill.position.set(9.4, 3.2, 4.6); S.add(fill);
  const beams = shaftBeams(S, [17.6, 12, -6.2], [14.6, -.1, -1.6], { w: 4.4, k: .07, dk: .025 });
  const mists = mistSheets(S, [[-8, .5, -3.6, 18, 3, .06, 0x7a86c8], [11, .5, -5.4, 20, 3, .06, 0x8a7ac8], [-6, -1.8, 4.6, 24, 4, .20, 0x5a5a9a], [12, -1.8, 7.4, 26, 4, .20, 0x5a5a9a]]);
  const dust = motes(air, { n: 440, near: 190, seed: 37, from: [15.2, -2.2], lit: [14.6, -1.6], lean: [3.6, -5.4], area: [-15, 37, -7, 12] });

  const P = tx.props, sway = [], put = (n, w, x, z, o) => { const t = P[n], m = card(t.tex, w, w * t.h / t.w, x, z, { ground: height, ...o }); S.add(m); return m; };
  for (const [w, x, z, f] of [[.9, -10.6, -4.1, 0], [.7, -9.9, -3.9, 1], [.9, 19.9, -4.0, 1], [.7, 4.9, 4.1, 0]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[-10.2, .8, -3.5, 4.4], [19.6, .8, -3.5, 4.4]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0x74c4b0, k, 5.5, 1.8); l.position.set(x, y, z); S.add(l); return l; });
  for (const [w, x, z, f] of [[1, -7.4, -4.0, 0], [.85, -2.6, -3.8, 1], [.9, 4.6, -5.8, 0], [.9, 20.6, .2, 1], [.8, 8.6, 4.6, 0], [.85, -11.8, .3, 1]]) sway.push(put('fern', w, x, z, { flip: !!f }));
  const RK = { tint: 0xc8b08c }; put('rock', 1.1, 6.4, 4.0, RK); put('rock', .6, 18.6, 3.4, { ...RK, flip: true }); put('bones', .9, 16.4, -5.6, {}); put('bones', .8, 7.0, -5.9, { flip: true }); put('bones', .8, -13, .2, {});
  webs(S, tx, [[-12.4, 2.6, -4.8, 2.4, .25, 0], [3.2, 2.9, -6.2, 2.4, .5, 1]]); const torn = new THREE.Group(); S.add(torn); webs(torn, tx, [[18.4, 2.8, -6.2, 2.4, -.35, 0]]);      // 掛在缺口前面的網，牆炸開就沒了
  leaves(S, 1000, { ...ground, box: [-15, 23, -7, 6], seed: 53 });

  // 爆炸以後：焦黑的地面、燒紅的裂縫、三縷煙、一堆碎木頭
  const after = new THREE.Group(); after.visible = false; S.add(after);
  { const W = 224, H = 144, [c, g] = canvas(W, H), [e, h] = canvas(W, H), A = g.createImageData(W, H), B = h.createImageData(W, H); const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x / W - .5) * 2, v = (y / H - .42) * 2.1, n = fbm(x * .055 + 3, y * .055 + 8), a = Math.atan2(v, u), ray = fbm(a * 5 + 20, Math.hypot(u, v) * 1.3), r = Math.hypot(u, v) + (n - .5) * .5 + (ray - .5) * .55, i = (y * W + x) * 4, k = smooth(.86, .30, r); A.data[i] = 12; A.data[i + 1] = 9; A.data[i + 2] = 11; A.data[i + 3] = k * .94 > (bayer[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 226 : 0; const q = Math.abs(fbm(x * .09 + 60, y * .11 + 2) - .5), m = q < .018 && r < .52 ? 1 : 0; B.data[i] = 255 * m; B.data[i + 1] = 92 * m; B.data[i + 2] = 26 * m; B.data[i + 3] = 255; }
    g.putImageData(A, 0, 0); h.putImageData(B, 0, 0); const t1 = new THREE.CanvasTexture(c), t2 = new THREE.CanvasTexture(e); t1.magFilter = t2.magFilter = THREE.NearestFilter; t1.colorSpace = t2.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(11.2, 7.2, 40, 26).rotateX(-Math.PI / 2); geo.translate(11, 0, -3.6); const Q = geo.attributes.position; for (let i = 0; i < Q.count; i++) Q.setY(i, height(Q.getX(i), Math.max(-6.6, Q.getZ(i))) + .022);
    after.scorch = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t1, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); after.crack = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t2, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); after.scorch.renderOrder = after.crack.renderOrder = 1; after.scorch.receiveShadow = true; after.add(after.scorch, after.crack); }
  { const R = rng(88), chips = []; for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = 1 + R() * 4.6, L = .22 + R() * .62, g = new THREE.BoxGeometry(L, .07 + R() * .09, .08 + R() * .10, 3, 1, 1), Q = g.attributes.position, uv = g.attributes.uv, u0 = R(), v0 = R(); for (let k = 0; k < Q.count; k++) { const e = Math.abs(Q.getX(k)) / L * 2; Q.setY(k, Q.getY(k) * (1.1 - e * .75) + (R() - .5) * .02); Q.setZ(k, Q.getZ(k) * (1.1 - e * .5)); uv.setXY(k, u0 + uv.getX(k) * .06, v0 + uv.getY(k) * .1); } g.deleteAttribute('normal'); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Q.count * 3).fill(.55 + R() * .4), 3)); g.rotateZ((R() - .5) * .5); g.rotateY(R() * 6.28); const x = 11 + Math.cos(a) * d * 1.25, z = -4.4 + Math.abs(Math.sin(a)) * d * .8; g.translate(x, height(x, z) + .07, z); chips.push(g); } const m = trunkMesh(chips, wallMaterial(tx)); m.material.color.set(0x8a7468); after.add(m); }
  // 牆縫：斷掉的樹幹殘根，裡面透出一點冷光
  { const rim = []; for (const [x, z, r, h, tilt] of [[-1.30, .10, .42, 1.5, .16], [1.28, .30, .44, 1.2, -.2], [-.98, -.9, .40, 2.3, .10], [1.02, -.8, .42, 2.0, -.12], [-.92, .42, .2, .5, .5], [.95, .75, .18, .45, -.6]]) { const g = trunk((x * 97 + 640) | 0, r, h, .6); g.rotateZ(tilt); g.translate(HOLE[0] + x, -.2, HOLE[1] - .1 + z); rim.push(g); } after.add(trunkMesh(rim, bark)); const dark = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5), new THREE.MeshBasicMaterial({ color: 0x030408, fog: false })); dark.position.set(HOLE[0], 1.9, HOLE[1] - 2.3); after.add(dark); }
  const draft = new THREE.PointLight(0x86a8ff, 0, 6, 1.7); draft.position.set(HOLE[0], 1.1, HOLE[1] - 1.1); after.add(draft); const breath = mistSheets(after, [[HOLE[0], .5, HOLE[1] - .2, 2.6, 2.4, .20, 0x86a8ff]]);
  const smoke = [[9.4, -4.9], [11.4, -5.2], [13.2, -4.8]].map(([x, z], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, s: { value: i * 7.3 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float time, s; float h(vec2 p){ vec3 q = fract(vec3(mod(p.xyx, 289.))*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ float sway = (n(vec2(u.y*2.4-time*.35, s))-.5)*.7*u.y, d = abs(u.x-.5-sway)/(.08+.30*u.y); float a = (1.-smoothstep(.2,1.,d))*(n(vec2(u.x*5.+s, u.y*5.-time*.8))*.7+.3)*smoothstep(0.,.08,u.y)*(1.-smoothstep(.45,1.,u.y)); gl_FragColor = vec4(mix(vec3(.16,.09,.08), vec3(.10,.10,.13), u.y), a*.62); }` })); m.position.set(x, height(x, z) + 3.1, z); after.add(m); return m; });
  const ember = new THREE.PointLight(0xff6a2a, 0, 9, 1.7); ember.position.set(11, .8, -4); after.add(ember);
  return {
    scene: S, air, height, walkable, view: { x: [-8.6, 16.6], z: [-3.6, 1.9] },
    lay(list) { state.lying = list; },
    burn(on) { state.burnt = after.visible = on; shut.visible = torn.visible = !on; if (!on) state.lying = []; draft.intensity = on ? 9 : 0; ember.intensity = on ? 16 : 0; back.intensity = on ? 0 : 110; },
    update(t, dt, px) {
      for (const m of [...beams, ...mists, ...breath, dust, ...smoke]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; for (const f of fires) f(t);
      sun.intensity = 1000 * (.94 + .06 * Math.sin(t * .4)); glows.forEach((l, i) => { l.intensity = 4.4 * (.85 + .15 * Math.sin(t * .9 + i * 2)); }); sway.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02; });
      if (after.visible) { const k = .7 + .3 * Math.sin(t * 1.7) * Math.sin(t * 2.9 + 1); ember.intensity = 16 * k; after.crack.material.opacity = .45 + .45 * k; }
    },
  };
}
