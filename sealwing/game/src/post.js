// 後製：場景 → 景深（移軸攝影感）→ 光暈 → 調色和暗角。HD-2D 的味道大半在這裡。
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GROW } from './crisp.js'; import { STEP } from './steps.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const DOF = /* glsl */`
varying vec2 vUv;
uniform sampler2D tColor, tDepth;
uniform vec2 px;
uniform float near, far, focus, range, maxBlur, on;
float viewZ(vec2 uv){ float d = textureLod(tDepth, uv, 0.).x; return near*far/(far - d*(far-near)); }
// 焦點前後 range 內完全清楚，再往外才慢慢糊：角色和腳下的地一定是銳利的
float coc(float z){ float d = abs(z - focus) - range; return clamp(d / (z < focus ? 4.5 : 6.5), 0., 1.) * maxBlur; }
void main(){
  vec4 c = texture2D(tColor, vUv);
  if (on < .5) { gl_FragColor = c; return; }
  float z = viewZ(vUv), cs = coc(z), tot = 1., r = .6, a = 0., st = .85*maxBlur*.16*(cs < .7 ? 2.2 : 1.25);      // 本來就清楚的地方少取幾點，省時間
  vec3 col = c.rgb;
  for (int i = 0; i < 64; i++) {
    if (r > maxBlur) break;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * px * r;
    vec3 s = min(textureLod(tColor, uv, 0.).rgb, vec3(6.));
    float sz = viewZ(uv), sc = coc(sz);
    if (sz > z) sc = clamp(sc, 0., cs * 2.);
    col += mix(col / tot, s, smoothstep(r - .5, r + .5, sc));
    tot += 1.; a += 2.39996323; r += st / r;
  }
  gl_FragColor = vec4(col / tot, 1.);
}`;

// 接地的暗部：看深度算每一點被旁邊的東西擋住多少（畫面的一半大小，合成的時候再抹平）
const AO = /* glsl */`
varying vec2 vUv;
uniform sampler2D tDepth; uniform vec2 px, pj; uniform float near, far;
float vz(vec2 uv){ float d = texture2D(tDepth, uv).x; return near*far/(far - d*(far-near)); }
vec3 P(vec2 uv){ float z = vz(uv); return vec3((uv*2. - 1.)*z/pj, -z); }
void main(){
  vec3 p = P(vUv); if (-p.z > far*.95) { gl_FragColor = vec4(1.); return; }
  vec3 r = P(vUv + vec2(px.x, 0.)) - p, l = p - P(vUv - vec2(px.x, 0.)), u = P(vUv + vec2(0., px.y)) - p, d = p - P(vUv - vec2(0., px.y));
  vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  const float R = .85; float s = R*pj.y*.5/-p.z, a = (mod(floor(gl_FragCoord.x), 4.)*4. + mod(floor(gl_FragCoord.y) + 2.*mod(floor(gl_FragCoord.x), 2.), 4.))/16.*6.2832, o = 0.;
  for (int i = 0; i < 5; i++) { float k = (float(i) + .5)/5., t = a + float(i)*2.39996; vec2 q = vec2(cos(t)*pj.x/pj.y, sin(t))*k*s; vec3 v = P(vUv + q) - p; float dd = dot(v, v), f = max(0., R*R - dd); o += f*f*f*max(0., (dot(v, n) - .035)/(dd + .02)); }
  gl_FragColor = vec4(clamp(1. - o*5./(5.*R*R*R*R*R*R), 0., 1.));
}`;
// 合成：接地的暗部、地上慢慢移動的雲影
const COMP = /* glsl */`
varying vec2 vUv;
uniform sampler2D tColor, tDepth, tAO; uniform vec2 px, pj; uniform float near, far, ao, cloud, time; uniform mat4 inv;
float vz(vec2 uv){ float d = texture2D(tDepth, uv).x; return near*far/(far - d*(far-near)); }
/* 亂數不要用 sin：格子角落從兩邊算會差很多，雲影會出現直線 */ float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec4 c = texture2D(tColor, vUv); float z = vz(vUv);
  if (z < far*.9) {
    vec2 m = floor(vUv/(px*2.) + .5)*px*2.; float o = 0., w = 0.; for (int i = -1; i <= 1; i += 2) for (int j = -1; j <= 1; j += 2) { vec2 q = m + vec2(i, j)*px*2.;      /* 剛好把 4×4 格各自的角度平均掉，不會留下網格 */ float k = max(.001, 1. - abs(vz(q) - z)*2.5); o += texture2D(tAO, q).r*k; w += k; }
    o = mix(1., o/w, ao*smoothstep(40., 24., z)); float lum = dot(c.rgb, vec3(.3, .6, .1)); o = mix(o, 1., smoothstep(.9, 2., lum)); c.rgb *= mix(vec3(.20, .21, .34), vec3(1.), o);
    if (cloud > 0.) { vec4 p = inv*vec4((vUv*2. - 1.)*z/pj, -z, 1.); vec2 g = p.xz*.085 + vec2(-p.y*.05, p.y*.03) + time*vec2(.020, .009); float k = n(g)*.62 + n(g*2.3 + 7.)*.27 + n(g*5.1 + 3.)*.11; c.rgb *= mix(vec3(1.), mix(vec3(.76, .85, .98), vec3(1.18, 1.11, .99), smoothstep(.28, .50, k)), cloud); }
  }
  gl_FragColor = c;
}`;

const GRADE = /* glsl */`
varying vec2 vUv;
uniform sampler2D tColor;
uniform float time, fade, expo, gray, wave, sat, con, sun, gain, up; uniform vec3 sunCol;
${GROW}
uniform vec3 shadowTint, lightTint;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){
  vec2 w = vUv + wave * vec2(sin(vUv.y * 26. + time * 7.) + .5 * sin(vUv.y * 61. - time * 11.), cos(vUv.x * 21. + time * 6.) * .8) * .02;      // 整個畫面像水面一樣晃
  vec3 c = aces((up > .5 ? grow(tColor, w) : texture2D(tColor, w)).rgb * expo * gain);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(c * shadowTint, c * lightTint, smoothstep(.04, .55, l));
  c = max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat));
  if (sun > 0.) { float k = smoothstep(${STEP.clear ? '.84' : '1.15'}, .0, length((vUv - vec2(.02, 1.06))*vec2(1., .9))); c = 1. - (1. - min(c, 1.))*(1. - sunCol*k*k*sun); }      // 左上角斜斜照進來的陽光
  if (gray > 0.) { float m = dot(c, vec3(.30, .59, .11)); c = mix(c, vec3(m * .96, m * .99, m * 1.03) * 1.08, gray); }      // 時間停住：褪成黑白
  vec2 q = vUv - .5; q.x *= 1.05;
  c *= 1. - smoothstep(.30, .86, length(q)) * .62;
  c = pow(c, vec3(1. / 2.2));
  if (con > 0.) { float m = dot(c, vec3(.30, .59, .11)), k = mix(m, m*m*(3. - 2.*m)*.94 + m*.06, con); c *= k/max(m, .004); }      // 對比：暗的再暗一點、亮的再亮一點
  c += (h(vUv * 913. + fract(time)) - .5) * .014;
  gl_FragColor = vec4(c * fade, 1.);
}`;

export class Post {
  constructor(renderer, w, h) {
    this.r = renderer;
    const o = { type: THREE.HalfFloatType, samples: 4 };
    this.scene = new THREE.WebGLRenderTarget(w, h, o);
    this.scene.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.mid = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.dof = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: DOF, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: this.scene.texture }, tDepth: { value: this.scene.depthTexture }, px: { value: new THREE.Vector2() },
        near: { value: 1 }, far: { value: 60 }, focus: { value: 14 }, range: { value: 1.6 }, maxBlur: { value: 7 }, on: { value: 1 } } }));
    const Q = (f, u) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: f, depthTest: false, depthWrite: false, uniforms: u })), D = { value: this.scene.depthTexture };
    this.aoT = new THREE.WebGLRenderTarget(w / 2, h / 2, { depthBuffer: false }); this.base = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); this.neo = true; this.k = null;
    this.ao = Q(AO, { tDepth: D, px: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 60 } });
    this.comp = Q(COMP, { tColor: { value: this.scene.texture }, tDepth: D, tAO: { value: this.aoT.texture }, px: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 60 }, ao: { value: 1 }, cloud: { value: 0 }, time: { value: 0 }, inv: { value: new THREE.Matrix4() } });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.75, 0.85);
    this.grade = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GRADE, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: this.mid.texture }, time: { value: 0 }, fade: { value: 0 }, expo: { value: 1 }, gray: { value: 0 }, wave: { value: 0 }, gain: { value: 1 }, sat: { value: 1.12 }, con: { value: 0 }, sun: { value: 0 }, up: { value: 0 }, sunCol: { value: new THREE.Color(1, 1, 1) },
        shadowTint: { value: new THREE.Color(0.86, 0.9, 1.12) }, lightTint: { value: new THREE.Color(1.06, 1.0, 0.92) } } }));
    this.size(w, h);
  }
  size(w, h, W = w) {                                              // W：螢幕真正多寬；比 w 大就由最後一道放大
    this.grade.material.uniforms.up.value = W > w * 1.01 ? 1 : 0;
    this.scene.setSize(w, h); this.mid.setSize(w, h); this.base.setSize(w, h); this.aoT.setSize(w >> 1, h >> 1); this.ao.material.uniforms.px.value.set(1 / w, 1 / h); this.comp.material.uniforms.px.value.set(1 / w, 1 / h); this.bloom.setSize(w, h);
    const u = this.dof.material.uniforms; u.px.value.set(1 / w, 1 / h); u.maxBlur.value = Math.max(3, h / 105);
  }
  // 這張地圖的光線（look.js 的 lookOf）；沒有＝舊的樣子
  look(K) { this.k = K; const u = this.grade.material.uniforms; u.shadowTint.value.setRGB(...(K?.shadow || [.86, .9, 1.12])); u.lightTint.value.setRGB(...(K?.light || [1.06, 1, .92])); u.gain.value = K?.expo ?? 1; u.sat.value = K?.sat ?? 1.12; u.con.value = K?.con ?? 0; u.sun.value = K?.sun ?? 0; if (K) u.sunCol.value.copy(K.sunColor); }
  render(scene, cam, dt, focus, air, more) {
    const r = this.r, u = this.dof.material.uniforms, g = this.grade.material.uniforms;
    u.near.value = cam.near; u.far.value = cam.far; u.focus.value = focus; g.time.value += dt;
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    const K = this.k; if (K) { const P = cam.projectionMatrix.elements; for (const q of [this.ao, this.comp]) { const m = q.material.uniforms; m.near.value = cam.near; m.far.value = cam.far; m.pj.value.set(P[0], P[5]); } const m = this.comp.material.uniforms; m.ao.value = K.ao; m.cloud.value = K.cloud; m.time.value += dt; m.inv.value.copy(cam.matrixWorld); r.setRenderTarget(this.aoT); this.ao.render(r); r.setRenderTarget(this.base); this.comp.render(r); }
    u.tColor.value = K ? this.base.texture : this.scene.texture; r.setRenderTarget(this.mid); this.dof.render(r); if (more) { r.autoClear = false; r.render(more, cam); r.autoClear = true; } if (air) { r.autoClear = false; r.render(air, cam); r.autoClear = true; }
    this.bloom.render(r, null, this.mid, dt, false);
    r.setRenderTarget(null); this.grade.render(r);
  }
}
