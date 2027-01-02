// 懸崖和河邊（夜裡）：上面是據點後山的斷崖，底下是河邊的沙地，往東是下游的樹林。還有多倫惡夢裡的火海。
import * as THREE from 'three';
import { buildWild } from './wild.js';
import { rng, fbm, noise, smooth, clamp, lerp, lineDist } from './util.js';
import { paint, field } from './land.js';
import { motes } from './cave.js';

const TOP = 7, LIP = [[-30, -2.2], [-20, -1.4], [-12, -2.0], [-6, -1.0], [-1, -.6], [3, -.9], [8, -2.0], [14, -3.2], [20, -4.0], [27, -4.4], [40, -4.6]];
const cliffY = z => TOP * (1 - smooth(-2.4, 1.8, z));
const brink = tx => { const W = buildWild(tx, {
  box: [-30, 40, -16, 14], seed: 141, mood: 'night', music: 'night', arena: 'grove', base: 0, lamp: 1.6, bump: .3, tiers: [{ line: LIP, lo: 0, hi: TOP, tint: [.92, .92, 1] }],
  land: [[[-8, -8], [9, -8], [9, -1], [-8, -.4]], [[-15, -.4], [4, 0], [12, -2.2], [32, -3.6], [32, 4.4], [18, 4.6], [9, 3.8], [-15, 3.2]]], ways: [{ line: [[-30, 1.8], [-8, 1.6], [4, 1.7]], w: 2.3 }, { line: [[4, 1.7], [12, 1.2], [20, 1.0], [31, .4]], w: .3 }],
  rivers: [{ line: [[-30, 7.0], [-14, 6.6], [-2, 6.9], [8, 7.4], [16, 8.6], [26, 9.0], [40, 9.6]], w: 2.9, y: -.42, look: { deep: 0x0c1c38, light: 0x26466e, glint: 0xa8c8ff, dark: .8, flow: [0, 1.5] } }],
  trees: [['fir', 6, -6.4, -6.2], ['treea', 5.4, 6.6, -5.6], ['bare', 5.4, 8.6, -3.4], ['treeb', 5.6, 15.4, -1.4], ['bare', 5.2, 25.6, -2.2], ['fir', 5.8, 28.6, 1.4]], tone: [0xb8c0c8, 0xa8b0b8, 0xc0c4c0], fill: 1500, noTree: (x, z) => z > 3 && x < 36, mix: [['fir', .4], ['treeb', .65], ['treea', .82], ['bare', 1]],
  props: [['boulder', 1.5, -11.6, .3], ['rock', .9, -5.2, 3.0], ['rock', .7, 6.2, 3.4], ['stump', .95, 25.4, 3.3], ['log', 1.4, 17.4, 3.4], ['crates', 1.1, -7.0, -3.4]], flora: { posy: 2, flower: 3, bush: 12 }, grass: 8, dust: 260, mist: [[0, .3, 4.8, 60, 2.2, .16, 0x7a94d0], [20, .5, -1.6, 30, 2.6, .10, 0x7a94d0], [0, 6.0, -7, 50, 3, .10, 0x5a70a8]], lift: (x, z) => cliffY(z), view: { x: [-18, 28], z: [-7, 5.2] },
  extra(S) { const m = new THREE.SpotLight(0xb8d0ff, 260, 26, .34, .7, 1.4), t = new THREE.SpotLight(0xa8c4ff, 200, 26, .36, .8, 1.4); m.position.set(-4, 13, 8); m.target.position.set(-2.2, 0, 1.6); t.position.set(20, 13, 9); t.target.position.set(21.4, 0, .6); S.add(m, m.target, t, t.target); return {}; },
}); return W; };

// ── 惡夢：燒起來的村子。黑的地、橘紅的火，天上都是火星
const FIRE = `varying vec2 u; uniform float t, s; float h(vec2 p){ vec3 h3 = fract(p.xyx*.1031); h3 += dot(h3, h3.yzx + 33.33); return fract((h3.x + h3.y)*h3.z); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ vec2 p = floor(u*vec2(72., 54.))/vec2(72., 54.); float w = 1.-pow(abs(p.x*2.-1.), 2.4); float q = n(vec2(p.x*6.+s, p.y*3.4-t*2.6))*.55 + n(vec2(p.x*14.+s*2., p.y*8.-t*4.6))*.30 + n(vec2(p.x*30., p.y*17.-t*7.))*.15; float v = w*1.05 - p.y*1.12 + (q-.5)*1.1;
 vec3 c = v > .74 ? vec3(3.0, 2.5, 1.35) : v > .52 ? vec3(2.7, 1.45, .32) : v > .32 ? vec3(1.9, .58, .10) : v > .16 ? vec3(.75, .13, .04) : vec3(0.); if (c.r == 0.) discard; gl_FragColor = vec4(c*.40, 1.); }`;
export function blazeWall(scene, x, z, w, h, seed = 1, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FIRE, uniforms: { t: { value: 0 }, s: { value: seed * 7.7 } }, transparent: true, side: THREE.DoubleSide })); m.position.set(x, y - .06, z); scene.add(m); return m; }
const blaze = tx => {
  const S = new THREE.Scene(), air = new THREE.Scene(), BOX = [-16, 16, -10, 9], R = rng(666); S.fog = new THREE.FogExp2(0x2a0a06, .035); S.background = new THREE.Color(0x120404); const gy = (x, z) => (fbm(x * .4, z * .4 + 8) - .5) * .3;
  S.add(field(BOX, paint(BOX, { grass: tx.out.dirt, dirt: tx.out.dirt }, (x, z) => [0, 9, 0], { dry: [.62, .50, .46], shade: (x, z) => lerp(.55, 1.1, smooth(.35, .62, noise(x * .7, z * .9 + 4))) }), () => BOX[2], () => BOX[3], gy));
  const F = [[-6.4, -4.6, 6, 3.2], [-1.0, -5.4, 5.4, 3.6], [4.6, -4.4, 5.6, 3.2], [8.6, -2.2, 3.4, 2.4], [-8.6, -.8, 3, 2.2], [-6.8, 3.0, 1.6, 1.4], [6.8, 2.6, 2.6, 1.8], [-9.0, 4.4, 3.2, 1.9], [2.2, 5.0, 4.4, 1.7], [-3.6, 5.6, 2.2, 1.4]].map(([x, z, w, h], i) => blazeWall(S, x, z, w, h, i + 1, gy(x, z))), L = [[-3, 2.4, -4, 20], [5, 2.2, -3.4, 20], [-7.6, 1.6, 1.4, 9], [6.6, 1.6, 3.4, 10], [0, 1.8, 5.4, 6]].map(([x, y, z, k]) => { const l = new THREE.PointLight(0xff7a2c, k, 16, 1.5); l.position.set(x, y, z); l.k0 = k; S.add(l); return l; }); S.add(new THREE.HemisphereLight(0xff8a60, 0x401818, .6));
  // 燒塌的房子：歪掉的黑木頭
  const bm = new THREE.MeshStandardMaterial({ color: 0x1c1210, roughness: 1 }); for (const [x, z, h, r] of [[-7.4, -4.0, 3.2, .3], [-5.0, -4.2, 2.4, -.24], [3.0, -4.0, 3.4, -.34], [6.0, -3.8, 2.6, .2], [-.4, -5, 3, .12], [-6.2, -3.9, 3.0, 1.3], [4.4, -3.8, 2.8, 1.42]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, h, .24), bm); m.position.set(x, gy(x, z) + h * .42, z); m.rotation.z = r; m.castShadow = true; S.add(m); }
  const dust = motes(air, { n: 700, near: 60, seed: 9, from: [0, 0], lit: [0, 0], lean: [3, -3], area: [-13, 26, -7, 14], color: [2.0, .8, .2] });
  return { scene: S, air, height: gy, walkable: (x, z) => Math.abs(x) < 7 && z > -3 && z < 3.4, lamp: .6, view: { x: [-5, 5], z: [-2.6, 2] }, update(t, dt, px) { dust.material.uniforms.time.value = t * 1.6; dust.material.uniforms.px.value = px; F.forEach(m => { m.material.uniforms.t.value = t; }); L.forEach((l, i) => { l.intensity = l.k0 * (.72 + .5 * noise(t * 5 + i * 9, i)); }); } };
};
export const MAPS14 = { brink: { build: brink, title: '', music: 'night', exits: [] }, blaze: { build: blaze, title: '', exits: [] } };
export { TOP };
