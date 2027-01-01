// 後製：場景 → 景深（移軸攝影感）→ 光暈 → 調色和暗角。HD-2D 的味道大半在這裡。
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const DOF = /* glsl */`
varying vec2 vUv;
uniform sampler2D tColor, tDepth;
uniform vec2 px;
uniform float near, far, focus, range, maxBlur, on;
float viewZ(vec2 uv){ float d = texture2D(tDepth, uv).x; return near*far/(far - d*(far-near)); }
// 焦點前後 range 內完全清楚，再往外才慢慢糊：角色和腳下的地一定是銳利的
float coc(float z){ float d = abs(z - focus) - range; return clamp(d / (z < focus ? 4.5 : 6.5), 0., 1.) * maxBlur; }
void main(){
  vec4 c = texture2D(tColor, vUv);
  if (on < .5) { gl_FragColor = c; return; }
  float z = viewZ(vUv), cs = coc(z), tot = 1., r = .6, a = 0.;
  vec3 col = c.rgb;
  for (int i = 0; i < 64; i++) {
    if (r > maxBlur) break;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * px * r;
    vec3 s = min(texture2D(tColor, uv).rgb, vec3(6.));
    float sz = viewZ(uv), sc = coc(sz);
    if (sz > z) sc = clamp(sc, 0., cs * 2.);
    col += mix(col / tot, s, smoothstep(r - .5, r + .5, sc));
    tot += 1.; a += 2.39996323; r += .85 / r * (maxBlur * .16);
  }
  gl_FragColor = vec4(col / tot, 1.);
}`;

const GRADE = /* glsl */`
varying vec2 vUv;
uniform sampler2D tColor;
uniform float time, fade, expo, gray, wave;
uniform vec3 shadowTint, lightTint;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){
  vec2 w = vUv + wave * vec2(sin(vUv.y * 26. + time * 7.) + .5 * sin(vUv.y * 61. - time * 11.), cos(vUv.x * 21. + time * 6.) * .8) * .02;      // 整個畫面像水面一樣晃
  vec3 c = aces(texture2D(tColor, w).rgb * expo);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(c * shadowTint, c * lightTint, smoothstep(.04, .55, l));
  c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.12);
  if (gray > 0.) { float m = dot(c, vec3(.30, .59, .11)); c = mix(c, vec3(m * .96, m * .99, m * 1.03) * 1.08, gray); }      // 時間停住：褪成黑白
  vec2 q = vUv - .5; q.x *= 1.05;
  c *= 1. - smoothstep(.30, .86, length(q)) * .62;
  c = pow(c, vec3(1. / 2.2));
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
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.75, 0.85);
    this.grade = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GRADE, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: this.mid.texture }, time: { value: 0 }, fade: { value: 0 }, expo: { value: 1 }, gray: { value: 0 }, wave: { value: 0 },
        shadowTint: { value: new THREE.Color(0.86, 0.9, 1.12) }, lightTint: { value: new THREE.Color(1.06, 1.0, 0.92) } } }));
    this.size(w, h);
  }
  size(w, h) {
    this.scene.setSize(w, h); this.mid.setSize(w, h); this.bloom.setSize(w, h);
    const u = this.dof.material.uniforms; u.px.value.set(1 / w, 1 / h); u.maxBlur.value = Math.max(3, h / 105);
  }
  render(scene, cam, dt, focus, air) {
    const r = this.r, u = this.dof.material.uniforms, g = this.grade.material.uniforms;
    u.near.value = cam.near; u.far.value = cam.far; u.focus.value = focus; g.time.value += dt;
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    r.setRenderTarget(this.mid); this.dof.render(r); if (air) { r.autoClear = false; r.render(air, cam); r.autoClear = true; }
    this.bloom.render(r, null, this.mid, dt, false);
    r.setRenderTarget(null); this.grade.render(r);
  }
}
