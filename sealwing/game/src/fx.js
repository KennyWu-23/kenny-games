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
export function burst(scene, x, y, z, { n = 14, color = [0xe8d5bd, 0xc79a86], v = 3, up = 3, size = .09, life = .7, g = 9, glow = 1 } = {}) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, s = v * (.35 + R() * .65); p.set([x, y, z], i * 3); vel.push([Math.cos(a) * s, up * (.3 + R() * .7), Math.sin(a) * s * .6]); const k = new THREE.Color(color[R() * color.length | 0]).multiplyScalar(glow); c.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: size * 2.6, vertexColors: true, transparent: true, depthWrite: false })); m.frustumCulled = false; scene.add(m);
  live.push({ m, t: 0, life, tick(o, dt) { for (let i = 0; i < n; i++) { const w = vel[i]; w[1] -= g * dt; p[i * 3] += w[0] * dt; p[i * 3 + 1] = Math.max(.04, p[i * 3 + 1] + w[1] * dt); p[i * 3 + 2] += w[2] * dt; } geo.attributes.position.needsUpdate = true; m.material.opacity = 1 - (o.t / o.life) ** 2; } });
}
export const dust = (s, x, z) => burst(s, x, .1, z, { n: 12, color: [0x6b5646, 0x8a6f58], v: 1.7, up: .9, size: .13, life: .55, g: 1.5, glow: .5 });
export function fxTick(dt) { for (let i = live.length - 1; i >= 0; i--) { const o = live[i]; o.t += dt; if (o.t >= o.life) { o.m.parent?.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); live.splice(i, 1); } else o.tick(o, dt); } }
// 閃電般的爆光：中間一團白，往四周竄出參差的光舌
const BOLT = `varying vec2 u; uniform float t, seed; float h(float n){ return fract(sin(n)*43758.5); } float nz(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h(i), h(i+1.), f); }
  void main(){ float r = length(u*vec2(.82, 1.25)), a = atan(u.y, u.x)/6.28318 + .5, s = seed + floor(t*9.)*7.3; float k = min(nz(a*11.+s), nz((1.-a)*11.+s+40.)*1.0+.25); float spike = .20 + 1.0*pow(k, 2.6) + .10*nz(a*47.+s*3.); float fade = 1.-smoothstep(.55, 1., t), rr = spike*(.55+.6*min(1., t*5.))*fade;
  float core = 1.-smoothstep(rr*.55, rr*.8, r), halo = exp(-max(0., r-rr*.6)*13.)*fade*.8; vec3 c = mix(vec3(.30, .45, 1.), vec3(1.), core); gl_FragColor = vec4(c*(core*.62 + halo*.20)*(1.-smoothstep(.9, 1., length(u))), 1.); }`;
export function bolt(scene, x, y, z, size = 3.1, life = .46) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ vertexShader: ARC.v, fragmentShader: BOLT, uniforms: { t: { value: 0 }, seed: { value: R() * 90 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); m.rotation.x = -.35; scene.add(m); live.push({ m, t: 0, life, tick(o) { o.m.material.uniforms.t.value = o.t / o.life; } });
}
