// 全遊戲共用的質感：每張地圖是什麼光線（自動看太陽、霧的顏色判斷，地圖寫 look: {…} 可以改）、人物的輪廓光、飄在空中的落葉／花粉／螢火蟲。
// 接地的暗部、雲影、調色的程式在 post.js
import * as THREE from 'three';

export const rim = { value: new THREE.Color(0, 0, 0) }, rimX = { value: -1 }, solid = { value: 1 }, tone = { value: new THREE.Vector4(1, 2, 0, 0) };          // 輪廓光的顏色（黑＝沒有）、光從哪一邊來（-1 左、1 右）
const suns = new WeakMap(), L = c => c.r * .2126 + c.g * .7152 + c.b * .0722;
const sunOf = s => { if (!suns.has(s)) { let q = null; s.traverse(o => { if (o.isDirectionalLight && (!q || o.intensity > q.intensity)) q = o; }); suns.set(s, q); } return suns.get(s); };
// ao 接地的暗部多深、cloud 雲影多深、shadow／light 暗部和亮部的顏色、sat 彩度、con 對比、rim 輪廓光多亮、drift 飄什麼、sun 斜陽的光多亮、tone 人物顏色怎麼融進來（見 tone.js）
const KIND = {
  day: { ao: .55, cloud: 1, shadow: [.82, .96, 1.18], light: [1.06, 1.0, .88], sat: 1.12, con: .30, rim: .9, drift: 'leaf', sun: .05, expo: 1.42, tone: [.16, .34, .012, .35] },
  dusk: { ao: .6, cloud: .8, shadow: [.86, .88, 1.22], light: [1.10, .99, .88], sat: 1.18, con: .28, rim: 1, drift: 'leaf', sun: .05, expo: 1.35, tone: [.16, .34, .012, .4] },
  night: { ao: .6, cloud: .5, expo: 1.34, shadow: [.78, .90, 1.22], light: [1.04, 1.0, .98], sat: 1.10, con: .26, rim: .75, drift: 'fly', sun: 0, tone: [.16, .34, .012, .4] },
  room: { ao: 1, expo: 1.08, cloud: 0, shadow: [.84, .90, 1.16], light: [1.06, 1.0, .91], sat: 1.10, con: .28, rim: .55, drift: null, sun: 0, tone: [.18, .42, .010, 1.7] },
  cave: { ao: 1, expo: 1.18, cloud: 0, shadow: [.82, .88, 1.20], light: [1.07, 1.0, .90], sat: 1.10, con: .22, rim: .60, drift: null, sun: 0, tone: [.18, .40, .010, .8] },
};
const COOL = new THREE.Color(.55, .68, 1), tmp = new THREE.Color();
export function lookOf(map) {
  const s = map.scene, fog = s.fog ? L(s.fog.color) : 0, open = !map.room && (map.houses || map.day === true || fog > .1), sun = sunOf(s), kind = !open ? (map.room ? 'room' : 'cave') : fog > .15 ? 'day' : fog > .06 ? 'dusk' : 'night', K = { ...KIND[kind], ...map.look, kind };
  tmp.copy(sun && sun.intensity > .3 ? sun.color : COOL); const m = Math.max(tmp.r, tmp.g, tmp.b) || 1; K.sunColor = tmp.multiplyScalar(1 / m); K.side = sun ? Math.sign(sun.position.x - sun.target.position.x) || -1 : -1; return K;
}
export function applyRim(K, on) { rim.value.copy(K.sunColor).multiplyScalar(on ? K.rim : 0); rimX.value = K.side; solid.value = on ? 1 : 0; tone.value.set(...(on ? K.tone : [1, 2, 0, 0])); }

// 飄的東西：一直跟著鏡頭繞著補，走到哪裡都有
const AREA = 26, mk = (n, kind) => {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), q = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { p[i] = Math.random(); q[i] = Math.random(); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 3));
  const fly = kind === 'fly', m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: fly ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { time: { value: 0 }, mid: { value: new THREE.Vector3() }, px: { value: 1 }, c0: { value: new THREE.Color(fly ? 0xc8ff7a : 0x8a5a26) }, c1: { value: new THREE.Color(fly ? 0xffe28a : 0x5c7428) } },
    vertexShader: `attribute vec3 q; uniform float time, px; uniform vec3 mid; varying vec3 vQ; varying float vA;
void main(){ vQ = q; vec3 a = vec3(${AREA}., ${fly ? '2.6' : '7.'}, ${AREA}.), v = ${fly ? 'vec3(sin(time*.31+q.x*40.)*1.1, sin(time*.7+q.y*50.)*.35, cos(time*.27+q.z*30.)*1.1)' : 'vec3(time*(.55+.5*q.x) + sin(time*.9+q.y*30.)*.5, -time*(.22+.22*q.y), time*.10 + cos(time*.7+q.z*20.)*.4)'};
 vec3 w = position*a + v; w.xz = mod(w.xz - mid.xz + a.xz*.5, a.xz) + mid.xz - a.xz*.5; w.y = ${fly ? 'position.y*a.y + v.y + .3' : 'mod(w.y, a.y)'} + mid.y; vec4 p = viewMatrix*vec4(w, 1.); gl_Position = projectionMatrix*p;
 vec2 e = abs(w.xz - mid.xz)/(a.xz*.5); vA = (1. - smoothstep(.8, 1., max(e.x, e.y))) * ${fly ? 'smoothstep(.15, .9, sin(time*(.8+q.x) + q.y*60.))' : 'smoothstep(0., .5, w.y - mid.y)*smoothstep(7., 5.5, w.y - mid.y)'};
 gl_PointSize = px * ${fly ? '(9. + 5.*q.x)' : '(10. + 6.*q.x)'} * 14. / -p.z; }`,
    fragmentShader: `uniform float time; uniform vec3 c0, c1; varying vec3 vQ; varying float vA; void main(){ vec2 p = gl_PointCoord*2. - 1.; ${fly ? 'float r = length(p), a = exp(-r*r*7.)*.55 + smoothstep(.26, .14, r)*1.6; gl_FragColor = vec4(mix(c0, c1, vQ.y)*a*vA, 1.);' : 'float t = time*(1.2+2.*vQ.y) + vQ.z*40., s = sin(t), c = cos(t); p = mat2(c, s, -s, c)*p; p.y /= .28 + .5*abs(sin(t*1.7)); if (abs(p.y) > .62*(1. - p.x*p.x) || abs(p.x) > .95) discard; gl_FragColor = vec4(mix(c0, c1, vQ.y)*(.62 + .4*vQ.x)*(abs(p.y) < .1 ? .72 : 1.), vA*.9);'} }` }));
  m.frustumCulled = false; m.renderOrder = 30; return m;
};
const SETS = {}, hold = new THREE.Scene(); let cur = null;
export function drift(K, v, y, t, px, on) {
  const k = on ? K.drift : null; if (k !== cur) { cur && hold.remove(SETS[cur]); cur = k; if (k) hold.add(SETS[k] ||= mk(k === 'fly' ? 46 : 26, k)); } if (!k) return null;
  const u = SETS[k].material.uniforms; u.time.value = t; u.mid.value.set(v.x, y, v.z); u.px.value = px; if (k === 'leaf') { u.c0.value.set(K.leaf?.[0] ?? 0x8a5a26); u.c1.value.set(K.leaf?.[1] ?? 0x5c7428); } return hold;
}
