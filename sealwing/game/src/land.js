// 野外地圖共用的零件：一層一層的台地、石牆、石階、混三種貼圖的地面、會動的水、成批種下去的樹、跟著鏡頭走的斜陽。
// 台地的邊用「從左到右的一條線」描述：線的北邊（z 比較小）高、南邊低，鏡頭從南往北看，牆永遠面對玩家。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, lerp, clamp, smooth, fbm, noise, lineDist, pixTex, canvas } from './util.js';
import { PXU } from './cave.js';

// 線上 x 這一點的 z
export function edge(line) { return x => { if (x <= line[0][0]) return line[0][1]; for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [ax, az] = line[i - 1], [bx, bz] = line[i]; return lerp(az, bz, (x - ax) / (bx - ax)); } return line[line.length - 1][1]; }; }
// 石階：x 中心、寬、從台地邊往南伸出多長
export const stair = (e, x, w, len = 2.5) => ({ x, w, z0: e(x) - .15, z1: e(x) + len, has(a, b, m = 0) { return Math.abs(a - x) < w / 2 - m && b > this.z0 - .1 && b < this.z1 + .1; }, t(b) { return clamp((this.z1 - b) / (this.z1 - this.z0), 0, 1); } });

// ── 地面貼圖：field(x,z) 回傳 [綠不綠 0～1, 離路中間多遠, 鋪石子的份量 0～1]。草、枯草、泥土用網點混，石子一顆一顆嵌進去
const STONE = {}; function cobble() {                                   // 一塊可以重複鋪的石子圖：每個像素記離石頭邊多遠、是哪一顆
  if (STONE.d) return STONE; const N = 256, C = 18, cell = N / C, R = rng(88), P = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) P.push([(i + .18 + R() * .64) * cell, (j + .18 + R() * .64) * cell, R()]);
  const d = new Float32Array(N * N), id = new Float32Array(N * N), lit = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 1e9, b = 1e9, q = 0, qx = 0, qy = 0; const ci = x / cell | 0, cj = y / cell | 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const p = P[(cj + v + C) % C * C + (ci + u + C) % C], px = p[0] + (ci + u < 0 ? -N : ci + u >= C ? N : 0), py = p[1] + (cj + v < 0 ? -N : cj + v >= C ? N : 0), e = Math.hypot(x - px, (y - py) * 1.12); if (e < a) { b = a; a = e; q = p[2]; qx = x - px; qy = y - py; } else if (e < b) b = e; } const k = y * N + x; d[k] = Math.min((b - a) / 2, cell * .56 - a); id[k] = q; lit[k] = (-qx * .7 - qy) / cell; }
  return Object.assign(STONE, { N, d, id, lit });
}
export function paint([X0, X1, Z0, Z1], { grass, dirt }, field, { lush = [.80, .92, .66], dry = [1.22, 1.02, .60], earth = [.56, .60, .64], rock = [.62, .68, .62], half = .95, shade, brick } = {}) {
  const W = (X1 - X0) * PXU, H = (Z1 - Z0) * PXU, px = i => { const [, g] = canvas(i.width, i.height); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }, G = px(grass), E = px(dirt), gw = grass.width, ew = dirt.width, S = cobble();
  const out = new Uint8ClampedArray(W * H * 4), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], q = 8, w = W / q + 2 | 0, h = H / q + 2 | 0, V = [0, 1, 2, 3, 4].map(() => new Float32Array(w * h));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + i * q / PXU, z = Z0 + j * q / PXU, [a, b, c] = field(x, z), k = j * w + i; V[0][k] = a; V[1][k] = b + (fbm(x * .8 + 60, z * .8 + 5) - .5) * 1.3 + (noise(x * 2.6, z * 2.6 + 40) - .5) * .5; V[2][k] = c; V[3][k] = lerp(.74, 1.14, fbm(x * .31 + 70, z * .31 + 2)) * (shade ? shade(x, z) : 1); if (brick) V[4][k] = brick(x, z) + (noise(x * 2.2 + 9, z * 2.2) - .5) * .22; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = x / q | 0, j = y / q | 0, u = x / q - i, v = y / q - j, o = j * w + i, A = T => (T[o] * (1 - u) + T[o + 1] * u) * (1 - v) + (T[o + w] * (1 - u) + T[o + w + 1] * u) * v, d = (bayer[(y & 3) * 4 + (x & 3)] / 16 - .47) * .5, g = A(V[0]), p = A(V[1]), s = A(V[2]), n = A(V[3]), k = (y * W + x) * 4, t = (y % S.N) * S.N + x % S.N;
    if (brick && A(V[4]) > 0) {                                      // 人字形的磚：一塊 10×5 像素，深淺不一，邊緣有縫
      const b = A(V[4]), U = 5, bi = Math.floor(x / U), bj = Math.floor(y / U), h = ((bi - bj) % 4 + 4) % 4, hx = x - bi * U, hy = y - bj * U, i0 = h === 1 ? bi - 1 : bi, j0 = h === 2 ? bj - 1 : bj, r = noise(i0 * 1.7 + 3, j0 * 2.3 + 8), gap = h < 2 ? hy === U - 1 || (h === 1 && hx === U - 1) : hx === U - 1 || (h === 2 && hy === U - 1), hi = h < 2 ? hy === 0 : hx === 0, rim = b < .13, m = (gap ? .60 : hi ? 1.12 : 1) * (.80 + r * .42) * (rim ? .72 : 1) * n, C = r > .62 ? [156, 118, 96] : r > .38 ? [146, 126, 106] : [128, 116, 108]; out[k] = C[0] * m * .78; out[k + 1] = C[1] * m * .78; out[k + 2] = C[2] * m * .78; out[k + 3] = 255; continue;
    }
    let R, L, B; const on = s > 0 && S.d[t] > .9 && p + (S.id[t] - .5) * 1.1 < half + .35 && S.id[t] < s;
    if (on) { const e = ((y % ew) * ew + x % ew) * 4, m = (S.d[t] < 1.9 ? .66 : 1) * (.80 + S.id[t] * .30) * (1 + clamp(S.lit[t], -.5, .5) * .5) * (.86 + E[e + 1] / 170 * .14), base = 158; R = base * rock[0] * m; L = base * rock[1] * m; B = base * rock[2] * m; }
    else { const m = p + d * .7 < half * (s > 0 ? .8 : 1), c = m ? earth : g + d * .8 > .5 ? lush : dry, D = m ? E : G, N = m ? ew : gw, e = ((y % N) * N + x % N) * 4, z = s > 0 && S.d[t] <= .9 && S.d[t] > -.6 && p < half ? .74 : 1; R = D[e] * c[0] * z; L = D[e + 1] * c[1] * z; B = D[e + 2] * c[2] * z; }
    out[k] = R * n; out[k + 1] = L * n; out[k + 2] = B * n; out[k + 3] = 255;
  }
  const [c, g] = canvas(W, H); g.putImageData(new ImageData(out, W, H), 0, 0); const T = pixTex(c); T.magFilter = THREE.LinearFilter; const mat = new THREE.MeshStandardMaterial({ map: T, roughness: 1, metalness: 0, vertexColors: true }), fine = { value: pixTex(grass, { repeat: true }) }, span = { value: new THREE.Vector2((X1 - X0) * PXU, (Z1 - Z0) * PXU) };
  // 地面的像素比人物粗四倍，直接畫會像兩個不同的世界：塊跟塊之間抹平一點，再疊一層跟人物一樣細的紋路
  mat.onBeforeCompile = o => { o.uniforms.fine = fine; o.uniforms.span = span; o.fragmentShader = 'uniform sampler2D fine; uniform vec2 span;\n' + o.fragmentShader.replace('#include <map_fragment>', `{ vec2 p = vMapUv * span, i = floor(p + .5), f = p - i; f = clamp(f / .62, -.5, .5); vec4 c = texture2D(map, (i + f) / span); vec2 q = p * 4. / vec2(textureSize(fine, 0)); float d = dot(texture2D(fine, q).rgb, vec3(.3, .6, .1)), e = dot(texture2D(fine, q.yx * .47 + .31).rgb, vec3(.3, .6, .1)); c.rgb *= 1. + clamp((d + e * .6) / (max(avgL, .02) * 1.6) - 1., -.5, .6) * .42; diffuseColor *= c; }`).replace('void main() {', 'uniform float avgL;\nvoid main() {'); o.uniforms.avgL = { value: avg }; };
  let avg = 0; for (let i = 0; i < G.length; i += 4) avg += ((G[i] / 255) ** 2.2 * .3 + (G[i + 1] / 255) ** 2.2 * .6 + (G[i + 2] / 255) ** 2.2 * .1); avg /= G.length / 4; return mat;
}
// 一片地：北邊 za(x) 到南邊 zb(x)，邊緣剛好貼著台地的線
export function field([X0, X1, Z0, Z1], mat, za, zb, height, shade = () => 1, n = 3) {
  const nx = Math.round((X1 - X0) * n), nz = Math.round(Math.max(...[0, .25, .5, .75, 1].map(t => { const x = lerp(X0, X1, t); return zb(x) - za(x); })) * n), pos = [], uv = [], col = [], id = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + (X1 - X0) * i / nx, z = lerp(za(x), zb(x), j / nz), k = shade(x, z); pos.push(x, height(x, z), z); uv.push((x - X0) / (X1 - X0), 1 - (z - Z0) / (Z1 - Z0)); col.push(k, k, k); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const m = new THREE.Mesh(geo(pos, uv, col, id), mat); m.receiveShadow = true; return m;
}
function geo(pos, uv, col, id) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); return g; }
export function rockMat(img, bump = 2.2) { const t = pixTex(img, { repeat: true }); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: bump, roughness: 1, vertexColors: true, side: THREE.DoubleSide }); }
// 台地邊的石牆：沿著線立起來，上面再往裡面蓋一小段當牆頂
export function ledge(line, lo, hi, mat, { tint = [1, 1, 1], scale = 5.2, skip = () => false } = {}) {
  const step = .2, pts = []; let len = 0; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / step); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([lerp(ax, bx, k / n), lerp(az, bz, k / n), len + L * k / n]); len += L; }
  const M = 14, T = 3, pos = [], uv = [], col = [], id = [];
  pts.forEach(([x, z, s], i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, A = lo(x, z + .3) - .25, B = hi(x, z - .3) + .07 + (noise(s * 1.7, 3) - .4) * .16;
    for (let j = 0; j <= M + T; j++) { const t = Math.min(1, j / M), v = lerp(A, B, t), cap = Math.max(0, j - M) / T, o = (fbm(s * .8 + 5, v * .9 + 3) - .5) * .5 + (noise(s * 3.1, v * 3.1 + 8) - .5) * .2 + .16 * (1 - t) - cap * .55; pos.push(x + nx * o, v - (cap > .9 ? .16 : 0), z + nz * o); uv.push(s / scale, (v - cap * .5) / scale); const k = lerp(.52, 1, smooth(0, .8, v - A - .25)) * (.84 + .3 * fbm(s * .5, v * .7 + 20)) * (j >= M ? 1.12 : 1); col.push(k * tint[0], k * tint[1], k * tint[2]); } });
  const N = M + T + 1; for (let i = 0; i < pts.length - 1; i++) { if (skip((pts[i][0] + pts[i + 1][0]) / 2)) continue; for (let j = 0; j < N - 1; j++) { const a = i * N + j, b = a + N; id.push(a, b, a + 1, a + 1, b, b + 1); } }
  const m = new THREE.Mesh(geo(pos, uv, col, id), mat); m.castShadow = m.receiveShadow = true; return m;
}
let stoneT; export function stoneMat() {                              // 一整塊的石頭面：灰裡帶一點土色，有斑點和青苔
  if (!stoneT) { const N = 128, [c, g] = canvas(N, N), R = rng(404), im = g.createImageData(N, N), w = (x, y, s, o) => { const f = v => (v % s + s) % s, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = (p, q) => noise(f(p) + o, f(q) + o * 1.7); return lerp(lerp(a(i, j), a(i + 1, j), u), lerp(a(i, j + 1), a(i + 1, j + 1), u), v); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = w(x / 8, y / 8, 16, 3), b = w(x / 3.2, y / 3.2, 40, 31), m = w(x / 11, y / 11, N / 11 | 0, 57), k = .66 + a * .3 + b * .22 + (R() < .04 ? -.2 : 0) + (R() - .5) * .08, moss = m > .60 ? 1 : 0, C = moss ? [104, 116, 70] : [146, 138, 120], i = (y * N + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = Math.round(C[q] * k / 9) * 9; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); stoneT = pixTex(c, { repeat: true }); }
  return new THREE.MeshStandardMaterial({ map: stoneT, roughness: 1, vertexColors: true, side: THREE.DoubleSide });
}
export const bevel = g => { const N = g.attributes.normal, C = g.attributes.color; for (let i = 0; i < C.count; i++) { const k = N.getY(i) > .5 ? 1.12 : Math.abs(N.getZ(i)) > .5 ? .74 : .6; C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); } return g; };      // 頂面亮、側面暗，一塊一塊才分得清楚
export function steps(st, lo, hi, mat, tint = [1, 1, 1], seed = 5) {                      // 一塊一塊的石階，兩邊各一排矮石頭
  const R = rng(seed), n = Math.max(4, Math.round((hi - lo) / .24)), list = [], block = (w, h, d, x, y, z, k, r = 0) => { const g = new THREE.BoxGeometry(w, h, d, 2, 1, 2), P = g.attributes.position, U = g.attributes.uv, c = [], u0 = R(), v0 = R(); for (let i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i) + (R() - .5) * .03, P.getY(i) + (P.getY(i) > 0 ? (R() - .5) * .03 : 0), P.getZ(i) + (R() - .5) * .03); U.setXY(i, U.getX(i) * w / 4 + u0, U.getY(i) * (Math.abs(g.attributes.normal.getY(i)) > .5 ? d : h) / 4 + v0); const q = k * (.92 + R() * .16); c.push(q * tint[0], q * tint[1], q * tint[2]); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); bevel(g); if (r) g.rotateY(r); g.translate(x, y, z); list.push(g); };
  const len = (st.z1 - st.z0) / n; for (let i = 0; i < n; i++) { const y = lo + (hi - lo) * (n - i) / n, z = st.z0 + (i + .5) * len; let x = st.x - st.w / 2; while (x < st.x + st.w / 2 - .05) { const w = Math.min(.55 + R() * .5, st.x + st.w / 2 - x); block(w - .025, y - lo + .5, len + .05, x + w / 2, (y + lo - .5) / 2, z, .96 + R() * .22); x += w; } }
  for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const y = lo + (hi - lo) * (n - i) / n; block(.3 + R() * .1, y - lo + .62, len * 1.12, st.x + s * (st.w / 2 + .13), (y + lo) / 2 - .1, st.z0 + (i + .3) * len, .82 + R() * .2, (R() - .5) * .12); }
  const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; return m;
}

// ── 水：格子狀的波紋順著 flow 流，亮的地方會閃；fall：瀑布（往下沖的直條）
const WATER = (fall) => `varying vec2 vU; varying vec3 vP; uniform float time, dark; uniform vec3 deep, light, glint; uniform vec2 flow;
float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ vec2 g = floor((${fall ? 'vU' : 'vP.xz'}) * 26.) / 26.;
 ${fall ? 'float a = n(vec2(g.x*7., g.y*1.1 + time*2.6)), b = n(vec2(g.x*17.+3., g.y*2.0 + time*3.8)); float s = a*.6 + b*.4; vec3 c = mix(deep, light, smoothstep(.25,.7,s)); c = mix(c, glint, smoothstep(.62,.80,s)); c = mix(c, glint, smoothstep(.28,0.,vU.y)*.8);'
    : 'vec2 p = g*vec2(1.25,1.9) - flow*time*.8, w = vec2(n(p*.9 + time*.16), n(p*.9 + 7. - time*.13))*1.5; float e = smoothstep(.0,.30,vU.x)*smoothstep(1.,.70,vU.x), a = n(p*.55 + 3.), r1 = 1. - abs(2.*n(p*1.55 + w) - 1.), r2 = 1. - abs(2.*n(p*2.5 - w*.8 + 5.) - 1.), k = pow(r1*.62 + r2*.42, 9.); vec3 c = mix(mix(deep, light, .46), deep*.82, e*(.55 + .45*a)); c = mix(c, light*1.12, clamp(k, 0., 1.)*.62); float s = n(vec2(g.x*7. + time*.5, g.y*15. - time*.35)); c += glint*smoothstep(.90,.95,s)*smoothstep(.45,.75,n(p*.7 + 11. - time*.1))*1.1; c = mix(c, glint, (1.-smoothstep(.0,.05,vU.x)*smoothstep(1.,.95,vU.x))*step(.42,n(g*4.+time*.35))*.45);'}
 gl_FragColor = vec4(c * dark, 1.); }`;
export function water(g, { flow = [0, .5], deep = 0x1d4a52, light = 0x4f8f8a, glint = 0xdff4e0, fall = false, dark = 1 } = {}) {
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }', fragmentShader: WATER(fall), side: THREE.DoubleSide, uniforms: { time: { value: 0 }, dark: { value: dark }, flow: { value: new THREE.Vector2(...flow) }, deep: { value: new THREE.Color(deep) }, light: { value: new THREE.Color(light) }, glint: { value: new THREE.Color(glint) } } }));
}
export function ribbon(line, w, y) {                               // 沿著線的一條水面：uv.x 橫越水面、uv.y 順著水流
  const pos = [], uv = [], id = []; let s = 0; line.forEach(([x, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if (i) s += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]); for (const k of [-1, 1]) { pos.push(x + nx * w * k, typeof y === 'function' ? y(x, z) : y, z + nz * w * k); uv.push((k + 1) / 2, s); } if (i) { const q = i * 2; id.push(q - 2, q, q - 1, q - 1, q, q + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}

// ── 成批的紙片（樹、灌木、花）：同一種圖畫一次就好。擋在主角前面的會變成網點狀半透明，走到樹後面也看得到人
export const seen = { hero: { value: new THREE.Vector3(0, 0, -999) }, eye: { value: new THREE.Vector2(1, 1) } };                   // hero：主角的位置；eye：畫面大小（像素）
export const seeThrough = (s, z = 'instanceMatrix[3].z') => {     // 主角站在這張紙片後面、又剛好被蓋住時，挖出一個網點狀的洞
  s.uniforms.uHero = seen.hero; s.uniforms.uEye = seen.eye; s.vertexShader = 'uniform vec3 uHero; varying vec3 vSee;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n { vec4 h = projectionMatrix * viewMatrix * vec4(uHero + vec3(0., .8, 0.), 1.); vSee = vec3(h.xy / h.w * .5 + .5, ${z} - uHero.z); }`);
  s.fragmentShader = 'uniform vec2 uEye; varying vec3 vSee;\n' + s.fragmentShader.replace('void main() {', `void main() { if (vSee.z > .12) { vec2 q = (gl_FragCoord.xy / uEye - vSee.xy) * vec2(uEye.x / uEye.y, 1.); float k = smoothstep(.17, .085, length(q)) * .84; vec2 b = mod(floor(gl_FragCoord.xy / max(1., floor(uEye.y / 430.))), 2.); if ((b.x * 2. + b.y * 3. - b.x * b.y * 4. + .5) / 4. < k) discard; }`);
};
export function stand(S, prop, list, { wind, sway = 0, tint = 0xffffff, see = true, shadow = true, ground, emissive = 0 } = {}) {   // list：[x, z, 高, 翻面, 顏色, 離地]
  if (!list.length) return null; const A = prop.w / prop.h, g = new THREE.PlaneGeometry(A, 1, 1, sway ? 4 : 1); g.translate(0, .5, 0); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
  g.setAttribute('flip', new THREE.InstancedBufferAttribute(new Float32Array(list.map(q => q[3] ? 1 : 0)), 1)); const m = new THREE.MeshStandardMaterial({ map: prop.tex, alphaTest: .5, roughness: 1, side: THREE.DoubleSide }); if (emissive) { m.emissiveMap = prop.tex; m.emissive.set(0xffffff); m.emissiveIntensity = emissive; }
  m.onBeforeCompile = s => { if (wind) s.uniforms.wind = wind; s.vertexShader = `attribute float flip; ${wind ? 'uniform float wind;' : ''}\n` + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n if (flip > .5) { vMapUv.x = 1. - vMapUv.x; }').replace('#include <begin_vertex>', `#include <begin_vertex>\n ${wind && sway ? `{ vec4 q = instanceMatrix[3]; float k = position.y * position.y; transformed.x += k * ${sway.toFixed(4)} * (sin(wind * .9 + q.x * .5) + .4 * sin(wind * 2.1 + q.z * 3.)); }` : ''}`); if (see) seeThrough(s); };
  const M = new THREE.InstancedMesh(g, m, list.length), o = new THREE.Object3D(), c = new THREE.Color(), base = new THREE.Color(tint); list.forEach(([x, z, h, , k, y], i) => { o.position.set(x, ground(x, z) - .04 + (y || 0), z); o.scale.set(h, h, 1); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, k ? c.set(k) : base); }); M.castShadow = shadow; M.receiveShadow = true; M.frustumCulled = false; S.add(M); return M;
}
// ── 跟著鏡頭走的太陽：影子的範圍只蓋住畫面附近，格子對齊，走動時影子不會抖
export function followSun(S, color, power, dir, { w = 21, up = 14, down = 13, map = [4096, 2048], view }) {
  const sun = new THREE.DirectionalLight(color, power), D = new THREE.Vector3(...dir), f = D.clone().normalize(), r = new THREE.Vector3(0, 1, 0).cross(f).normalize(), u = f.clone().cross(r), c = new THREE.Vector3(), sx = 2 * w / map[0], sy = (up + down) / map[1];
  sun.castShadow = true; sun.shadow.mapSize.set(...map); Object.assign(sun.shadow.camera, { left: -w, right: w, top: up, bottom: -down, near: 1, far: 64 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; S.add(sun, sun.target);
  return { sun, tick(y = 0) { c.set(view.x, y, view.z); const a = Math.round(c.dot(r) / sx) * sx, b = Math.round(c.dot(u) / sy) * sy, d = c.dot(f); sun.target.position.set(0, 0, 0).addScaledVector(r, a).addScaledVector(u, b).addScaledVector(f, d); sun.position.copy(sun.target.position).add(D); } };
}
export const inStairs = (list, x, z, m) => list.find(s => s.has(x, z, m));
export { lineDist, mergeGeometries };
