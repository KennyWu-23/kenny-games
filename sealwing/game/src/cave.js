// 巴宜的巢穴：寶箱相遇的房間，還有各張洞窟地圖共用的零件（地面、樹幹牆、火把、箱子、蜘蛛網、枯葉、灰塵）。單位：1 = 一步左右；y 往上，z 往畫面下方。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, lerp, clamp, smooth, noise, fbm, polyDist, lineDist, pixTex, canvas } from './util.js';

const FLOOR = [[-15, -4.2], [1.0, -4.2], [2.0, -5.4], [2.2, -13], [6.0, -13], [6.4, -5.8], [8.6, -4], [9.6, -.5], [9.4, 3.6], [7, 5.6], [2, 6.1], [-2.6, 5.4], [-5, 3.4], [-9, 2.6], [-15, 2.9]];
const PATH = [[-15, -.7], [-9, -1.1], [-5, -.5], [-1, -.9], [1.8, -.6], [3.4, -2.4], [4.1, -5], [4.0, -13]];
const WALLS = [
  { line: [[-16, -4.9], [-9, -5.0], [-4, -4.7], [.7, -4.9], [1.5, -6], [1.6, -14]], out: [0, -1] },
  { line: [[6.7, -14], [6.9, -6.6], [9.0, -4.8], [10.3, -1.2], [10.2, 3.2], [9.2, 5.6]], out: [1, -.2] },
];
export const CHEST = [3.3, 1.7];
export const START = { x: -3.2, z: 0.4 };
const SOLIDS = [[-4.6, -2.2, 1.25], [CHEST[0], CHEST[1], .6], [-7.4, -3.1, .3], [7.3, -1.9, .75], [7.2, 3.3, .7]];
export const PXU = 32; // 一個單位幾個貼圖像素

export function height(x, z) {
  const d = polyDist(FLOOR, x, z), edge = (fbm(x * 1.7, z * 1.7) - .5) * .7;
  const drop = z > -4 || d > 0 ? smooth(.1, -1.5, d + edge) * 6.5 : 0;
  return (fbm(x * .5 + 20, z * .5) - .5) * .22 - drop;
}
export function walkable(x, z) {
  if (polyDist(FLOOR, x, z) < .62 || x < -12.6 || z < -10.5) return false;
  return !SOLIDS.some(([a, b, r]) => Math.hypot(x - a, (z - b) * 1.25) < r);
}

// 變化很平緩的值（離邊緣多遠、雜訊）每 q 個像素才算一次，中間用內插，載入快很多
function coarse(W, H, q, f) {
  const w = Math.ceil(W / q) + 2, h = Math.ceil(H / q) + 2, V = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f(x * q, y * q).forEach((v, k) => { (V[k] ||= new Float32Array(w * h))[y * w + x] = v; });
  return { at(k, x, y) { const a = V[k], i = x / q | 0, j = y / q | 0, u = x / q - i, v = y / q - j, o = j * w + i; return (a[o] * (1 - u) + a[o + 1] * u) * (1 - v) + (a[o + w] * (1 - u) + a[o + w + 1] * u) * v; } };
}
// 地面：floor 地板範圍、path 泥土路（path2 是岔路）、box [左,右,上,下]、height 地面高低
export function groundMesh(tx, { floor: FLOOR, path: PATH, path2, box: [X0, X1, Z0, Z1], height }) {
  const W = (X1 - X0) * PXU, H = (Z1 - Z0) * PXU;
  const [c, g] = canvas(W, H), tile = (img, dst) => { for (let y = 0; y < H; y += img.height) for (let x = 0; x < W; x += img.width) dst.drawImage(img, x, y); };
  tile(tx.floor, g);
  const [cs, gs] = canvas(W, H); tile(tx.sand, gs);
  const A = g.getImageData(0, 0, W, H), B = gs.getImageData(0, 0, W, H), a = A.data, b = B.data;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const F = coarse(W, H, 4, (x, y) => { const wx = X0 + x / PXU, wz = Z0 + y / PXU; return [polyDist(FLOOR, wx, wz), fbm(wx * .9 + 3, wz * .9 + 5), path2 ? Math.min(lineDist(PATH, wx, wz), lineDist(path2, wx, wz)) : lineDist(PATH, wx, wz), fbm(wx * .42 + 40, wz * .55 + 11), fbm(wx * .33 + 9, wz * .33 + 2)]; });
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const wz = Z0 + y / PXU, i = (y * W + x) * 4, pd = F.at(0, x, y); if (pd < -2.4 && wz > -3.5) continue;      // 懸崖底下整片是黑的，不用畫
    const n = F.at(1, x, y), p = F.at(2, x, y);
    let m = smooth(1.25, .55, p + (n - .5) * 1.9) + smooth(.62, .74, F.at(3, x, y)) * .8 * smooth(2.0, 1.1, p);
    m = m + (bayer[(y & 3) * 4 + (x & 3)] / 16 - .5) * .55 > .5 ? 1 : 0;        // 網點過渡，不用半透明
    const sh = lerp(.72, 1.12, F.at(4, x, y)) * (1 - .55 * smooth(1.3, .1, pd + (n - .5) * .5));
    for (let k = 0; k < 3; k++) a[i + k] = clamp((m ? b[i + k] * [.74, .66, .60][k] : a[i + k] * [1.55, 1.75, 2.1][k] + 4) * sh, 0, 255);
  }
  g.putImageData(A, 0, 0);
  const nx = (X1 - X0) * 4, nz = (Z1 - Z0) * 4, geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, nx, nz).rotateX(-Math.PI / 2);
  geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const h = height(P.getX(i), P.getZ(i)); P.setY(i, h); const k = clamp(1 + (h + .25) * .42, 0, 1); col.fill(k * k, i * 3, i * 3 + 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pixTex(c), roughness: .93, metalness: 0, vertexColors: true }));
  m.receiveShadow = true; return m;
}

// 一根石化樹幹：外皮一條一條的稜，頂端參差不齊，中間是黑的
export function trunk(seed, r, h, hollow = 0) {
  const R = rng(seed), S = 22, V = 7, pos = [], uv = [], col = [], idx = [], ph = R() * 9, u0 = R(), lobes = 5 + (R() * 3 | 0);
  const top = Array.from({ length: S }, (_, i) => h * (1 - .10 * R()) + (noise(i * .8 + seed, 3) - .5) * .9);
  for (let j = 0; j <= V; j++) for (let i = 0; i <= S; i++) {
    const a = i / S * Math.PI * 2, t = j / V, k = i % S;
    const ridge = 1 + .10 * Math.sin(a * lobes + ph) + .07 * Math.sin(a * (lobes * 2 + 1) + ph * 2) + (noise(k * 1.3 + seed, j * .7) - .5) * .13;
    const rr = r * ridge * (1 + .30 * Math.pow(1 - t, 3) - .06 * t), y = t * top[k];
    pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
    uv.push(u0 + i / S * Math.max(1, Math.round(r * 2)) * .5, y / 8 + u0);
    const c = lerp(.42, 1, smooth(0, .22, t)) * (.86 + .14 * Math.sin(a * lobes + ph)); col.push(c, c, c);
  }
  const N = S + 1;
  for (let j = 0; j < V; j++) for (let i = 0; i < S; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx.push(a, c, b, b, c, d); }
  const base = pos.length / 3, q = hollow || .72, dy = hollow ? 1.1 : .22; // 內圈
  for (let i = 0; i <= S; i++) { const k = V * N + i; pos.push(pos[k * 3] * q, pos[k * 3 + 1] - .05, pos[k * 3 + 2] * q); uv.push(i / S, .1); col.push(.5, .5, .5); }
  for (let i = 0; i <= S; i++) { const k = V * N + i; pos.push(pos[k * 3] * q * .9, pos[k * 3 + 1] - dy, pos[k * 3 + 2] * q * .9); uv.push(i / S, 0); col.push(0, 0, 0); }
  for (let i = 0; i < S; i++) { const o = V * N + i; idx.push(o, base + i, o + 1, o + 1, base + i, base + i + 1); const p = base + i, w = base + N + i; idx.push(p, w, p + 1, p + 1, w, w + 1); }
  const mid = pos.length / 3; pos.push(0, h * .9 - dy, 0); uv.push(0, 0); col.push(0, 0, 0);
  for (let i = 0; i < S; i++) idx.push(base + N + i, mid, base + N + i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// 一排排樹幹圍成的牆：lines 牆的走向，out 是牆往哪邊疊厚
export function wallTrunks(lines, seed = 77) {
  const R = rng(seed), list = [];
  for (const w of lines) {
    let left = 0;
    for (let i = 1; i < w.line.length; i++) {
      const [ax, az] = w.line[i - 1], [bx, bz] = w.line[i], L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L;
      const s = nx * w.out[0] + nz * w.out[1] > 0 ? 1 : -1;
      for (let d = left; d < L; d += .78 + R() * .34) {
        const t = d / L, x = lerp(ax, bx, t), z = lerp(az, bz, t);
        for (let row = 0; row < 3; row++) {
          const r = .50 + R() * .26 + row * .12, off = row * .95 + (R() - .5) * .35, jx = (R() - .5) * .3;
          const g = trunk((R() * 1e6) | 0, r, 3.1 + R() * 1.0 + row * (1.0 + R() * .5));
          g.rotateZ((R() - .5) * .07); g.rotateX((R() - .5) * .07);
          g.translate(x + nx * s * off + jx, -.25, z + nz * s * off); list.push(g);
        }
        left = 0;
      }
    }
  }
  return list;
}
export function trunkMesh(list, mat) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; return m; }
export function wallMaterial(tx) { const t = pixTex(tx.wall, { repeat: true }); return new THREE.MeshStandardMaterial({ map: t, roughness: .9, vertexColors: true, side: THREE.DoubleSide, bumpMap: t, bumpScale: 1.6 }); }
function walls(mat) {
  const list = wallTrunks(WALLS);
  // 前景：站在懸崖下面、離鏡頭很近的樹幹，會被景深糊掉，拉開遠近
  for (const [x, z, r, h, y] of [[-12.4, 7.2, 1.1, 5.2, -4.6], [-10.4, 8.4, .8, 4.3, -4.8], [11.4, 7.6, 1.2, 5.6, -4.4], [12.6, 5.6, .9, 6.6, -4.4], [1.0, 9.3, .8, 3.0, -5.2]]) {
    const g = trunk((x * 37 + 900) | 0, r, h); g.translate(x, y, z); list.push(g);
  }
  const stump = trunk(4242, 1.12, 2.15, .8); stump.translate(-4.6, -.2, -2.2); list.push(stump);
  const s2 = trunk(515, .52, 1.0, .7); s2.translate(7.3, -.15, -1.9); list.push(s2);
  return trunkMesh(list, mat);
}

export function chest(cx, cz, height) {
  // 綠漆舊木箱：木板和黃銅包角都畫在小張像素貼圖上，箱蓋可以掀
  const paint = (w, h, f) => { const [c, g] = canvas(w, h); f(g, w, h); return pixTex(c); }, R = rng(5);
  const planks = (g, w, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y % 7, n = R() * 14 - 7, k = p === 6 ? .45 : p === 0 ? 1.18 : 1; g.fillStyle = `rgb(${(46 + n) * k | 0},${(88 + n) * k | 0},${(62 + n) * k | 0})`; g.fillRect(x, y, 1, 1); }
    for (let i = 0; i < w * h / 60; i++) { g.fillStyle = 'rgba(16,30,24,.6)'; g.fillRect(R() * w | 0, R() * h | 0, 1 + R() * 5 | 0, 1); }
  };
  const brass = (g, x, y, w, h) => { g.fillStyle = '#5b3a14'; g.fillRect(x, y, w, h); g.fillStyle = '#c9933c'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#f2cf77'; g.fillRect(x + 1, y + 1, w - 2, 1); g.fillStyle = '#8c5f22'; g.fillRect(x + 1, y + h - 2, w - 2, 1); };
  const front = paint(40, 21, (g, w, h) => { planks(g, w, h); brass(g, 0, 0, 4, h); brass(g, w - 4, 0, 4, h); brass(g, 0, h - 4, w, 4); brass(g, 15, 0, 10, 9); g.fillStyle = '#20120a'; g.fillRect(19, 3, 2, 4); });
  const side = paint(26, 21, (g, w, h) => { planks(g, w, h); brass(g, 0, 0, 4, h); brass(g, w - 4, 0, 4, h); brass(g, 0, h - 4, w, 4); });
  const lidT = paint(40, 40, (g, w, h) => { planks(g, w, h); for (const x of [0, 18, w - 4]) brass(g, x, 0, 4, h); brass(g, 0, 0, w, 3); brass(g, 0, h - 3, w, 3); });
  const M = t => new THREE.MeshStandardMaterial({ map: t, roughness: .62, metalness: .12 }), dark = new THREE.MeshBasicMaterial({ color: 0x050302 });
  const o = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(1.25, .66, .82), [M(side), M(side), dark, dark, M(front), M(front)]); box.position.y = .33;
  const lid = new THREE.Group(), arc = new THREE.Mesh(new THREE.CylinderGeometry(.41, .41, 1.25, 14, 1, false, 0, Math.PI), [M(lidT), M(side), M(side)]);
  arc.rotation.z = Math.PI / 2; arc.scale.x = .82; arc.position.z = .41; lid.add(arc);
  const inT = paint(40, 40, (g, w, h) => { g.fillStyle = '#4a2f1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#5d3d28'; for (let x = 2; x < w; x += 7) g.fillRect(x, 0, 4, h); brass(g, 0, 0, w, 3); brass(g, 0, h - 3, w, 3); }), inM = M(inT); inM.side = THREE.BackSide; const inn = new THREE.Mesh(new THREE.CylinderGeometry(.385, .385, 1.2, 14, 1, true, 0, Math.PI), inM); inn.rotation.z = Math.PI / 2; inn.scale.x = .82; inn.position.z = .41; lid.add(inn);   // 箱蓋打開後看得到的內側
  lid.position.set(0, .66, -.41);
  o.add(box, lid); o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  o.position.set(cx, height(cx, cz) - .02, cz); o.rotation.y = -.16; o.scale.setScalar(.48); o.userData.lid = lid; return o;
}

// 立著的紙片：植物、骨頭、香菇
export function card(tex, w, h, x, z, { y = 0, emissive = 0, tint = 0xffffff, flip = false, shadow = true, ground = height } = {}) {
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, roughness: 1, color: tint, side: THREE.DoubleSide }));
  if (emissive) { m.material.emissiveMap = tex; m.material.emissive.set(0xffffff); m.material.emissiveIntensity = emissive; }
  m.position.set(x, ground(x, z) + y - .03, z); if (flip) m.scale.x = -1; m.castShadow = shadow; m.receiveShadow = true; return m;
}

const SHAFT_V = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.); }';
export const SHAFT_F = `varying vec2 vUv; varying vec3 vP; uniform float time, k; uniform vec3 color;
float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ float x = abs(vUv.x-.5)*2.; float s = n(vec2(vUv.x*9.+time*.05, 1.)) * .6 + n(vec2(vUv.x*23.-time*.07, 4.)) * .4;
 float a = (1.-smoothstep(.25,1.,x)) * mix(.35,1.,s) * smoothstep(0.,.07,vUv.y) * (.42+.58*vUv.y); a *= .8 + .2*n(vP.xy*.8+time*.12);
 gl_FragColor = vec4(color * a * k, 1.); }`;
export const FOG_F = `varying vec2 vUv; varying vec3 vP; uniform float time, k; uniform vec3 color;
float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ vec2 p = vP.xz*.35 + vP.y; float a = n(p+time*vec2(.06,.02))*.6 + n(p*2.3-time*vec2(.05,.04))*.4; vec2 q = abs(vUv-.5)*2.;
 a = smoothstep(.34,.9,a) * (1.-smoothstep(.5,1.,q.x)) * (1.-smoothstep(.3,1.,q.y)); gl_FragColor = vec4(color * a * k, 1.); }`;
export const addMat = (f, color, k) => new THREE.ShaderMaterial({ vertexShader: SHAFT_V, fragmentShader: f, uniforms: { time: { value: 0 }, k: { value: k }, color: { value: new THREE.Color(color) } }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide });

export function flame() {
  const [c] = canvas(8, 8), t = new THREE.PlaneGeometry(.62, 1.05); t.translate(0, .46, 0);
  const m = new THREE.ShaderMaterial({ vertexShader: SHAFT_V, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 } },
    fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float time;
    float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 u = floor(vUv*vec2(18.,30.))/vec2(18.,30.); float t = floor(time*12.)/12.; u.x += (n(vec2(u.y*4.-t*3.2, t))-.5)*.42*u.y;
     float w = .40*(1.-u.y)*smoothstep(-.12,.2,u.y)+.03, d = abs(u.x-.5)/w; float v = 1.-d + (n(u*vec2(7.,6.)-vec2(0.,t*5.))-.5)*.8 - u.y*.35;
     vec3 c = v>.62 ? vec3(3.4,2.7,1.5) : v>.32 ? vec3(2.9,1.35,.34) : v>.08 ? vec3(1.5,.36,.07) : vec3(0.); if (c.r==0.) discard; gl_FragColor = vec4(c,1.); }` });
  return new THREE.Mesh(t, m);
}

// 插在地上的火把：木桿、火、一盞會跳動的燈
export function torch(S, x, z, height, { k = 46, far = 15, shadow = true } = {}) {
  const o = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 1 })); pole.position.y = .75; pole.castShadow = true;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.13, .07, .2, 7), new THREE.MeshStandardMaterial({ color: 0x6b5130, roughness: .5, metalness: .5 })); cup.position.y = 1.5;
  const fire = flame(); fire.position.y = 1.5; o.add(pole, cup, fire); o.position.set(x, height(x, z), z); S.add(o);
  const l = new THREE.PointLight(0xff9a45, k, far, 1.75); l.position.set(x, 2.15, z + .35); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .05; l.shadow.radius = 3; } S.add(l);
  return t => { fire.material.uniforms.time.value = t + x; const f = .86 + .10 * noise(t * 7 + x + 7.4, 1) + .12 * noise(t * 2.3 + x + 7.4, 8); l.intensity = k * f; l.position.x = x + (noise(t * 5, 3) - .5) * .06; l.position.y = 2.15 + (noise(t * 6, 5) - .5) * .06; };
}
// 從 from 照到 to 的光柱，三片交疊
export function shaftBeams(S, from, to, { w = 4.4, step = .8, k = .15, dk = .05, color = 0xa9c4ff } = {}) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), dir = b.clone().sub(a), len = dir.length();
  return [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w - i * step, len), addMat(SHAFT_F, color, k + i * dk)); m.position.copy(a).add(b).multiplyScalar(.5); m.position.x += (i - 1) * .35; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize().negate()); m.rotateY(i * .16 - .16); S.add(m); return m; });
}
export const mistSheets = (S, list) => list.map(([x, y, z, w, h, k, c]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), addMat(FOG_F, c, k)); m.position.set(x, y + h * .2, z); m.rotation.x = -.35; S.add(m); return m; });
export function webs(S, tx, list) {
  for (const [x, y, z, w, ry, f] of list) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: tx.web, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide, roughness: 1, emissive: 0x9aa0c8, emissiveMap: tx.web, emissiveIntensity: .12 })); m.position.set(x, y, z); m.rotation.y = ry; if (f) m.scale.x = -1; S.add(m); }
}
// 散在地上、微微翹起來的枯葉
export function leaves(S, leafN, { floor: FLOOR, height, box: [x0, x1, z0, z1], seed = 31 }) {
  const [lc, lg] = canvas(6, 4); ['.xxx..', 'xxxxx.', '.xxxxx', '..xx..'].forEach((r, y) => [...r].forEach((c, x) => { if (c === 'x') { lg.fillStyle = y === 1 && x > 0 ? '#fff' : '#c8c0b8'; lg.fillRect(x, y, 1, 1); } }));
  const leaf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.19, .125), new THREE.MeshStandardMaterial({ map: pixTex(lc), alphaTest: .5, roughness: .9, side: THREE.DoubleSide }), leafN), L = rng(seed), o = new THREE.Object3D(), pal = [0x6a2a1c, 0x7c3a20, 0x522019, 0x8a5230, 0x5c3422].map(c => new THREE.Color(c));
  for (let i = 0; i < leafN;) { const x = x0 + L() * (x1 - x0), z = z0 + L() * (z1 - z0); if (polyDist(FLOOR, x, z) < .15) continue; o.position.set(x, height(x, z) + .025 + L() * .03, z); o.rotation.set(-Math.PI / 2 + (L() - .5) * .9, (L() - .5) * .7, L() * 6.3); o.scale.setScalar(.55 + L() * .6); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); leaf.setColorAt(i, pal[L() * pal.length | 0]); i++; }
  leaf.castShadow = leaf.receiveShadow = true; S.add(leaf);
}
// 飄在空中的灰塵：前 near 顆聚在光柱附近（from），lit、lean 是光柱照到的地方和斜度，area 是整張地圖 [左, 寬, 上, 深]
export function motes(air, { n: N = 320, near: K = 170, seed = 9, from = [3.6, .2], lit = [3.1, 1], lean = [2, -5.2], area = [-13, 23, -5, 10], color = [.85, .92, 1.2] } = {}) {
  const R = rng(seed), dp = new Float32Array(N * 3), ds = new Float32Array(N); for (let i = 0; i < N; i++) { const near = i < K; dp.set(near ? [from[0] + (R() - .5) * 3.6, R() * 6, from[1] + (R() - .5) * 3.4] : [area[0] + R() * area[1], R() * 5, area[2] + R() * area[3]], i * 3); ds[i] = R(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('s', new THREE.BufferAttribute(ds, 1));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute float s; uniform float time, px; varying float a; void main(){ vec3 p = position; p.y = mod(p.y - time*(.05+.07*s), 6.); p.x += sin(time*.3+s*40.)*.35; p.z += cos(time*.23+s*70.)*.3;
      float d = length((p.xz - vec2(${lit.map(v => v.toFixed(2))}) - vec2(${lean.map(v => v.toFixed(2))})*(p.y/12.))); a = (.05 + .75*(1.-smoothstep(.6,1.9,d))) * (.35+.65*sin(time*(.6+s)+s*50.)*.5+.3) * smoothstep(0.,.5,p.y)*smoothstep(6.,5.,p.y);
      vec4 v = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v; gl_PointSize = max(1., (s>.8?2.:1.)*px); }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(' + color.map(v => v.toFixed(2)) + ')*a, 1.); }' })); dust.frustumCulled = false; air.add(dust); return dust;
}
export function buildCave(scene, tx) {
  const S = new THREE.Group(); scene.add(S);
  scene.fog = new THREE.FogExp2(0x0b0812, .021); scene.background = new THREE.Color(0x040306);
  S.add(groundMesh(tx, { floor: FLOOR, path: PATH, box: [-17, 13, -14, 9], height }), walls(wallMaterial(tx))); const box = chest(...CHEST, height); S.add(box);

  // 洞頂裂縫照下來的光：全場的主角，剛好落在寶箱上
  const sun = new THREE.SpotLight(0xd8e4ff, 1500, 40, .19, .55, 1.7); sun.position.set(5.6, 14, -5.4); sun.target.position.set(3.1, 0, 1.0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 6; sun.shadow.camera.far = 24; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; S.add(sun, sun.target);
  S.add(new THREE.HemisphereLight(0x8088c4, 0x5a3a38, 1.25));
  const key = new THREE.DirectionalLight(0xa09ad0, .60); key.position.set(-6, 12, 9); S.add(key);
  const back = new THREE.SpotLight(0x8fb4ff, 120, 26, .5, .9, 1.7); back.position.set(4, 9, -14); back.target.position.set(4, 0, -8); S.add(back, back.target); // 北邊通道透進來的冷光

  // 騎士留下的火把
  const torchTick = torch(S, -7.4, -3.1, height);

  // 光柱
  const shafts = shaftBeams(S, [5.1, 12, -4.2], [3.1, -.1, 1.0]);
  // 地上的薄霧
  const mists = mistSheets(S, [[-3, .5, -3.4, 22, 3, .05, 0x7a86c8], [4, .8, -8.5, 8, 5, .16, 0x86a8ff], [0, -1.6, 6.8, 30, 4, .20, 0x5a5a9a], [2, .35, 3.6, 16, 2.4, .035, 0x8a90d0]]);

  const air = new THREE.Scene(), dust = motes(air);

  // 植物和擺設
  const P = tx.props, sway = [];
  const put = (n, w, x, z, o) => { const t = P[n]; if (!t) return null; const m = card(t.tex, w, w * t.h / t.w, x, z, o); S.add(m); return m; };
  for (const [w, x, z, f] of [[1.0, 8.0, 1.3, 0], [.72, 7.5, 2.0, 1], [.85, -1.7, -3.55, 0], [.6, -1.0, -3.4, 1], [.8, 5.6, -5.0, 1]]) put('mushroom', w, x, z, { emissive: .24, tint: 0xb4b8a4, flip: !!f, shadow: false });
  const glows = [[8.0, .8, 1.7, 5.2], [-1.4, .7, -3.0, 4], [5.5, .7, -4.6, 3.6]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0x74c4b0, k * .85, 5.5, 1.8); l.position.set(x, y, z); S.add(l); return l; });
  for (const [w, x, z, f] of [[1.0, -2.4, -3.3, 0], [.9, 6.3, 4.4, 1], [1.05, -8.9, -3.5, 1], [.8, 1.5, 4.9, 0], [.9, 8.3, -2.9, 0], [.75, -10.4, 1.4, 1], [.8, -5.9, -2.9, 0]]) { const m = put('fern', w, x, z, { flip: !!f }); if (m) sway.push(m); }
  const RK = { tint: 0xc8b08c };
  put('bones', .95, 5.9, 2.9, {}); put('bones', .8, -9.6, -2.4, { flip: true }); put('rock', 1.25, 7.2, 3.2, RK); put('rock', .8, -6.3, 1.9, { ...RK, flip: true }); put('rock', .6, .2, 4.6, RK);
  // 蜘蛛網
  webs(S, tx, [[-6.05, 1.75, -3.35, 2.1, .25, 0], [1.75, 3.0, -4.65, 2.3, -.3, 1], [6.55, 2.9, -5.1, 2.4, .35, 0], [9.25, 2.0, 1.4, 2.2, -1.0, 1]]);
  leaves(S, 620, { floor: FLOOR, height, box: [-14, 10, -12, 6] });

  let shake = 0, lid = 0;
  return {
    scene, air, height, walkable, view: { x: [-8.6, 5.2], z: [-7.5, 1.6] }, chest: box, rattle() { shake = 1; }, open(k) { lid = k; },
    update(t, dt, px) {
      for (const m of [...shafts, ...mists, dust]) m.material.uniforms.time.value = t;
      dust.material.uniforms.px.value = px;
      torchTick(t);
      sun.intensity = 1500 * (.94 + .06 * Math.sin(t * .4)); glows.forEach((l, i) => l.intensity = [5.2, 4, 3.6][i] * (.85 + .15 * Math.sin(t * .9 + i * 2)));
      sway.forEach((m, i) => m.rotation.z = Math.sin(t * .8 + i * 1.7) * .02);
      shake = Math.max(0, shake - dt * .9); const j = shake > 0 ? Math.sin(t * 46) * shake : 0; box.rotation.z = j * .035; box.userData.lid.rotation.x = -lid * 1.75 - Math.abs(Math.sin(t * 31)) * shake * .22;
    },
  };
}
