// 打鬥的特效：刀光、碎片、揚起的灰塵。都畫在 air 場景（景深之後），不會被糊掉。
import * as THREE from 'three';
import { rng } from './util.js';
const live = [], R = rng(77);
export const fxCount = () => live.length;
const ARC = { v: 'varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  f: `varying vec2 u; uniform float t; uniform vec3 col; void main(){ float r = length(u), a = atan(u.y, u.x)/3.14159; float head = mix(-.85, 1.15, min(1., t*2.4)), k = smoothstep(head-1.1, head, a)*step(a, head);
    float w = .26*k; float edge = smoothstep(.80-w, .84-w*.25, r)*(1.-smoothstep(.86, .93, r)); float g = edge*k*(1.-smoothstep(.45, 1., t)); gl_FragColor = vec4(mix(col, vec3(1.), k*k)*g*2.2, 1.); }` };
export function slash(scene, x, y, z, { size = 2, rot = 0, color = 0x9fc4ff, life = .26, flip = false } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: ARC.f, uniforms: { t: { value: 0 }, col: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(-.35, 0, rot); if (flip) m.scale.x = -1; scene.add(m); live.push({ m, t: 0, life, tick(o) { o.m.material.uniforms.t.value = o.t / o.life; } });
}
// 刺出去的一道光（克蕾亞的西洋劍）：一條細線往前竄，尾巴越來越細，劍尖停下來的地方閃一個十字。dir：-1 往左、1 往右；rot：往上挑幾弧度
const STAB = `varying vec2 u; uniform float t; uniform vec3 col; void main(){ float head = mix(-1., .62, 1.-pow(1.-min(1., t*4.2), 2.)), d = head-u.x, k = step(0., d)*(1.-smoothstep(.1, 1.5, d)), fade = 1.-smoothstep(.35, 1., t), y = abs(u.y);
    float w = .15*k*fade, line = smoothstep(w, w*.2, y)*step(.004, w), halo = exp(-y*9.)*k*.35*fade; vec2 q = vec2((u.x-.62)*3.4, u.y); float on = smoothstep(.20, .26, t)*fade, s = on*(exp(-abs(q.x)*3.2)*exp(-abs(q.y)*26.)+exp(-abs(q.y)*3.2)*exp(-abs(q.x)*26.)+.7*exp(-dot(q,q)*26.));
    gl_FragColor = vec4(mix(col, vec3(1.), line*k)*(line*1.9+halo)+mix(col, vec3(1.), .6)*s*2.4, 1.); }`;
export function stab(scene, x, y, z, { size = 2.6, rot = 0, dir = -1, color = 0xffc890, life = .28 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size / 3.4), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: STAB, uniforms: { t: { value: 0 }, col: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(-.35, 0, rot * dir); m.scale.x = dir; scene.add(m); live.push({ m, t: 0, life, tick(o) { o.m.material.uniforms.t.value = o.t / o.life; } });
}
// 由上往下劈的一道光：頭往下衝、尾巴在上面變細
const CHOP = `varying vec2 u; uniform float t; uniform vec3 col; void main(){ float head = mix(1., -.96, min(1., t*2.6)), d = u.y-head, k = step(0., d)*(1.-smoothstep(.2, 1.8, d))*smoothstep(1., .7, u.y); float x = abs(u.x - .45*(1.-u.y*u.y) + .3), w = .34*k*smoothstep(-.02, .5, d+.1);
    float g = smoothstep(w, w*.15, x)*step(.01, w)*(1.-smoothstep(.45, 1., t)); gl_FragColor = vec4(mix(col, vec3(1.), k*.8)*g*2., 1.); }`;
export function chop(scene, x, y, z, { w = .9, h = 2.6, rot = 0, color = 0xbfe0ff, life = .34 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: CHOP, uniforms: { t: { value: 0 }, col: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); m.rotation.set(-.35, 0, rot); scene.add(m); live.push({ m, t: 0, life, tick(o) { o.m.material.uniforms.t.value = o.t / o.life; } });
}
export function burst(scene, x, y, z, { n = 14, color = [0xe8d5bd, 0xc79a86], v = 3, up = 3, size = .09, life = .7, g = 9, glow = 1, dx = 0, front = 0, dir = null, real = false } = {}) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, s = v * (.35 + R() * .65); p.set([x, y, z], i * 3); vel.push(dir ? [dir[0] + Math.cos(a) * s, dir[1] + up * R(), dir[2] + Math.sin(a) * s * .6] : [Math.cos(a) * s + dx * (.4 + R() * .6), up * (.3 + R() * .7), Math.sin(a) * s * .6]); const k = new THREE.Color(color[R() * color.length | 0]).multiplyScalar(glow); c.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: size * 2.6, vertexColors: true, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = front; if (front) m.material.depthTest = false; scene.add(m);
  live.push({ m, t: 0, life, real, tick(o, dt) { for (let i = 0; i < n; i++) { const w = vel[i]; w[1] -= g * dt; p[i * 3] += w[0] * dt; p[i * 3 + 1] = Math.max(.04, p[i * 3 + 1] + w[1] * dt); p[i * 3 + 2] += w[2] * dt; } geo.attributes.position.needsUpdate = true; m.material.opacity = 1 - (o.t / o.life) ** 2; } });
}
// 頭上的小泡泡：sweat 冒汗、! 驚訝、? 疑問、… 說不出話、note 心情好。冒出來彈一下，過一會兒淡掉
const EMO = { sweat: ['', '#5aa8ff'], '!': ['!', '#e0483a'], '?': ['?', '#4a6fd0'], '…': ['…', '#5a5048'], note: ['♪', '#e08a3a'], heart: ['♥', '#e0587c'], ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [n, [String(n), '#2a2430']])) }, emoTex = {};
function emoPic(k) { if (emoTex[k]) return emoTex[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), [t, col] = EMO[k]; if (k === 'sweat') { g.fillStyle = '#17325e'; for (const [x, y, r] of [[22, 34, 13], [44, 24, 9]]) { for (const [s, f] of [[1, '#17325e'], [.78, '#6cb6ff'], [.3, '#e8f6ff']]) { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - r * 1.9 * s); g.quadraticCurveTo(x + r * 1.25 * s, y - r * .1, x + r * .8 * s, y + r * .5 * s); g.arc(x, y + r * .3 * s, r * .92 * s, .2, Math.PI - .2); g.quadraticCurveTo(x - r * 1.25 * s, y - r * .1, x, y - r * 1.9 * s); g.fill(); } } } else { g.fillStyle = '#3b2a1a'; g.beginPath(); g.ellipse(32, 26, 27, 23, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(24, 44); g.lineTo(32, 62); g.lineTo(40, 44); g.fill(); g.fillStyle = '#f6ecd2'; g.beginPath(); g.ellipse(32, 26, 24, 20, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(27, 42); g.lineTo(32, 56); g.lineTo(37, 42); g.fill(); g.fillStyle = col; g.font = 'bold 36px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, k === '…' ? 18 : 28); } return emoTex[k] = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter }); }
export function emote(map, a, k = '!', life = 1.5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), new THREE.MeshBasicMaterial({ map: emoPic(k), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), y = a.mesh.position.y + (a.tall || 1.8) * .95 + .34; m.renderOrder = 20; m.rotation.x = -.5; m.position.set(a.x + (k === 'sweat' ? .24 : 0), y, a.z + .2); map.scene.add(m);
  const dx = k === 'sweat' ? .24 : 0; live.push({ m, t: 0, life, real: true, tick(o) { m.position.x = a.x + dx; m.position.z = a.z + .2; const q = Math.min(1, o.t / .16), s = q < 1 ? q * 1.25 : 1 + .25 * Math.max(0, 1 - (o.t - .16) / .1); m.scale.setScalar(Math.max(.01, s)); m.position.y = y + (k === 'sweat' ? -.10 * Math.min(1, o.t / life) : .03 * Math.sin(o.t * 5)); m.material.opacity = Math.min(1, (life - o.t) / .3); } });
}
export const dust = (s, x, z) => burst(s, x, .1, z, { n: 12, color: [0x6b5646, 0x8a6f58], v: 1.7, up: .9, size: .13, life: .55, g: 1.5, glow: .5 });
export function fxTick(go, real = go) { for (let i = live.length - 1; i >= 0; i--) { const o = live[i], dt = o.real ? real : go; o.t += dt; if (o.t >= o.life || o.end) { o.m.parent?.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); live.splice(i, 1); } else o.tick(o, dt); } }
// 閃電般的爆光：中間一團白，往四周竄出參差的光舌
const BOLT = `varying vec2 u; uniform float t, seed; float h(float n){ return fract(sin(n)*43758.5); } float nz(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h(i), h(i+1.), f); }
  void main(){ float r = length(u*vec2(.82, 1.25)), a = atan(u.y, u.x)/6.28318 + .5, s = seed + floor(t*9.)*7.3; float k = min(nz(a*11.+s), nz((1.-a)*11.+s+40.)*1.0+.25); float spike = .20 + 1.0*pow(k, 2.6) + .10*nz(a*47.+s*3.); float fade = 1.-smoothstep(.55, 1., t), rr = spike*(.55+.6*min(1., t*5.))*fade;
  float core = 1.-smoothstep(rr*.55, rr*.8, r), halo = exp(-max(0., r-rr*.6)*13.)*fade*.8; vec3 c = mix(vec3(.30, .45, 1.), vec3(1.), core); gl_FragColor = vec4(c*(core*.62 + halo*.20)*(1.-smoothstep(.9, 1., length(u))), 1.); }`;
export function bolt(scene, x, y, z, size = 3.1, life = .46) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: BOLT, uniforms: { t: { value: 0 }, seed: { value: R() * 90 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); m.rotation.x = -.35; scene.add(m); live.push({ m, t: 0, life, tick(o) { o.m.material.uniforms.t.value = o.t / o.life; } });
}

const face = (w, h, f, u) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: f, uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); m.rotation.x = -.6; return m; };
// 教徒身上冒出來的紫白光：會一直閃，k＝多亮（0～1），grow() 慢慢變亮，out() 收掉
const AURA = BOLT.replace('uniform float t, seed;', 'uniform float t, seed, k;').replace(/floor\(t\*9\.\)/, 'floor(t*11.)').replace('float k = min(', 'float q = min(').replace('.20 + 1.0*pow(k, 2.6)', '.34 + .60*pow(q, 2.2)').replace('float fade = 1.-smoothstep(.55, 1., t), rr = spike*(.55+.6*min(1., t*5.))*fade;', 'float fade = k, rr = spike*(.35+.75*k);').replace('vec3(.30, .45, 1.)', 'vec3(.52, .30, 1.)');
export function aura(scene, x, y, z, size = 3.0) {
  const m = face(size, size, AURA, { t: { value: 0 }, seed: { value: R() * 90 }, k: { value: 0 } }); m.position.set(x, y, z); scene.add(m);
  const o = { m, t: 0, life: 1e9, want: 0, k: 0, grow(k) { o.want = k; }, out() { o.end = true; }, tick(q, dt) { o.k += (o.want - o.k) * Math.min(1, dt * 2.6); m.material.uniforms.t.value = o.t; m.material.uniforms.k.value = o.k; } }; live.push(o); return o;
}
// 爆炸從右上方衝過來：一整片白熱的火，前緣參差不齊
const BLAST = `varying vec2 u; uniform float t; float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){ vec2 p = floor(u*vec2(150., 90.))/vec2(150., 90.); float d = -p.x*.86 - p.y*.5, r = n(p*3.2+vec2(t*9., t*4.))*.5 + n(p*8.+vec2(t*15., 2.))*.3 + n(p*19.+vec2(t*22., 7.))*.2; float v = mix(-1.5, 1.9, t) - d + (r-.5)*1.05;
  vec3 c = v > .62 ? vec3(3.4, 3.1, 2.7) : v > .34 ? vec3(3., 1.9, .75) : v > .14 ? vec3(2.1, .72, .16) : v > .02 ? vec3(.8, .16, .05) : vec3(0.); if (c.r == 0.) discard; gl_FragColor = vec4(c, 1.); }`;
export function blast(scene, x, y, z, life = 1.1) {
  const m = face(26, 15, BLAST, { t: { value: 0 } }); m.position.set(x, y, z); scene.add(m); live.push({ m, t: 0, life: life + 1.4, tick(o) { m.material.uniforms.t.value = Math.min(1, o.t / life); } });
  for (let i = 0; i < 3; i++) burst(scene, x + 7, y + 3.4, z - 1, { n: 70, color: [0x3a2018, 0x1c1010, 0x6a3018, 0xff8a3a], v: 5, up: 5, dx: -16 - i * 4, size: .055 + i * .035, life: 1.6, g: 6, glow: 1, front: 5 });
}
// 從天上打下來的火柱：r 多粗。白熱的中心、橘色的邊，底下一圈火環往外擴，把東西炸成碎片往鏡頭這邊飛
const PILLAR = `varying vec2 u; uniform float t, k; float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){ vec2 p = floor(u*vec2(40., 150.))/vec2(40., 150.); float r = n(vec2(p.x*5., p.y*7.+t*16.))*.5 + n(vec2(p.x*13., p.y*18.+t*30.))*.3, w = abs(p.x)*(1.25-.25*k) + (r-.4)*.62; float open = smoothstep(0., .10, t)*k; if (p.y < 1.-t*14.) discard; vec3 c = w < .26*open ? vec3(3.4,3.1,2.6) : w < .46*open ? vec3(3.,1.9,.7) : w < .66*open ? vec3(2.0,.66,.14) : w < .80*open ? vec3(.7,.14,.05) : vec3(0.); if (c.r == 0.) discard; gl_FragColor = vec4(c, 1.); }`;
export function pillar(scene, x, y, z, { r = 1.7, life = 1.6, bits = 40, wood = true } = {}) {
  const H = 11, m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, H).translate(0, H / 2, 0), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: PILLAR, uniforms: { t: { value: 0 }, k: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); m.position.set(x, y - .1, z); m.rotation.x = -.12; m.renderOrder = 6; scene.add(m); live.push({ m, t: 0, life, tick(o) { m.material.uniforms.t.value = o.t; m.material.uniforms.k.value = 1 - Math.max(0, o.t / life - .62) / .38; } });
  const g = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.5, .5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); g.position.set(x, y + .12, z); scene.add(g); live.push({ m: g, t: 0, life: 1.1, tick(o) { const k = o.t / 1.1; g.scale.setScalar(.4 + r * 3.4 * (1 - (1 - k) ** 3)); g.material.opacity = 1 - k; } });
  burst(scene, x, y + .6, z + .3, { n: 60, v: 5, up: 7, size: .12, life: 1.3, color: [0xffd27a, 0xff7a2a, 0xff4a14], glow: 3, front: 5 }); if (!wood) return;
  for (let i = 0; i < bits; i++) { const w = .25 + R() * .7, q = new THREE.Mesh(new THREE.BoxGeometry(w, .05 + R() * .05, .12 + R() * .12), new THREE.MeshBasicMaterial({ color: [0x6a4a34, 0x4a342a, 0x8a6446, 0x2e2420][R() * 4 | 0] })); q.position.set(x + (R() - .5) * 1.6, y + .4 + R(), z); scene.add(q); const a = R() * 6.28, v = [Math.cos(a) * (2 + R() * 6), 4 + R() * 7, Math.sin(a) * 3 + 3.4], s = [R() * 9, R() * 9, R() * 9]; live.push({ m: q, t: 0, life: 1.8, tick(o, dt) { v[1] -= 11 * dt; q.position.x += v[0] * dt; q.position.y = Math.max(y + .05, q.position.y + v[1] * dt); q.position.z += v[2] * dt; q.rotation.x += s[0] * dt; q.rotation.y += s[1] * dt; q.rotation.z += s[2] * dt; } }); }
}
// 跟著派蒂亞的藍白光點：五顆在空中飄，會閃出星芒，地上有淡淡的影子
const STAR = `varying vec2 u; uniform float t, s, k; void main(){ float r = length(u), g = .5+.5*sin(t*5.+s*9.), c = cos(t*.6+s), q = sin(t*.6+s); vec2 p = mat2(c,-q,q,c)*u; float core = exp(-r*r*46.), halo = exp(-r*7.)*.55, ray = (exp(-abs(p.x)*46.)*exp(-abs(p.y)*4.6)+exp(-abs(p.y)*46.)*exp(-abs(p.x)*4.6))*g; vec3 col = vec3(.36,.55,1.)*(halo+ray*.8)+vec3(1.2,1.3,1.5)*(core+ray*.35); gl_FragColor = vec4(col*k*(1.-smoothstep(.8,1.,r)), 1.); }`;
export function wisps(map, x, y, z) {
  const N = 5, o = { m: new THREE.Group(), t: 0, life: 1e9, x, y, z, k: 0, want: 1, tight: 1, vx: 0 }, all = [], shade = [];
  for (let i = 0; i < N; i++) { const m = face(1.15, 1.15, STAR, { t: { value: 0 }, s: { value: i * 1.7 }, k: { value: 0 } }); map.air.add(m); all.push(m); const b = new THREE.Mesh(new THREE.CircleGeometry(.17, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthWrite: false })); b.scale.z = .6; b.renderOrder = 1; map.scene.add(b); shade.push(b); }
  const lamp = new THREE.PointLight(0x7fa8ff, 0, 8, 1.6); map.scene.add(lamp); o.m.geometry = o.m.material = { dispose() { for (const q of [...all, ...shade]) { q.removeFromParent(); q.geometry.dispose(); q.material.dispose(); } lamp.removeFromParent(); } };
  o.tick = (_, dt) => {
    o.k += (o.want - o.k) * Math.min(1, dt * 2.2); all.forEach((m, i) => { const a = o.t * (.7 + i * .13) + i * 1.26, r = (.42 + .22 * Math.sin(o.t * .9 + i * 2)) * o.tight, X = o.x + Math.cos(a) * r * 1.25 + (o.tight < .7 ? i * .13 : 0), Y = o.y + Math.sin(a * 1.3 + i) * .34 * o.tight, Z = o.z + Math.sin(a) * r * .6; m.position.set(X, Y, Z); m.material.uniforms.t.value = o.t; m.material.uniforms.k.value = o.k; shade[i].position.set(X, map.height(X, Z) + .03, Z); shade[i].material.opacity = .30 * o.k; });
    lamp.position.set(o.x, o.y, o.z + .3); lamp.intensity = 13 * o.k;
  }; o.out = () => { o.end = true; }; live.push(o); return o;
}
