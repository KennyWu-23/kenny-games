// 人物的影子（兩倍細的人用），分兩層：腳底的接觸陰影跟著每一格的腳走、地面的投影轉向光源。腳的位置在 feet.js
import * as THREE from 'three';
import { FEET } from './feet.js';

const EVEN = ['doulun', 'patia', 'alus', 'claire', 'jis', 'ian', 'knight', 'mil', 'mil2', 'mil3', 'des', 'bk', 'kris', 'jel', 'begg', 'fion'];      // 跑步跟站著一樣高的人：起步時不用把正面、背面拉高來遮（actor.js 的 tilt）
export const shoes = pics => { for (const k in FEET) { const i = pics[k.replace('_b', 'B')]; if (i) i.feet = FEET[k], i.even = EVEN.includes(k); } };      // 把腳步資料掛到圖上
const PX = 1 / 102 / 2, DEEP = 1 / Math.sin(.60);                  // 半個像素多寬；畫面上往下一像素＝地面上往前多少（鏡頭從上往下看）

// ── 接觸陰影：兩隻鞋底各一小塊深的，身體下面一圈淡的。踩著的腳深又小，抬起來的腳變淡、散開
export function contact() {
  const U = { f0: { value: new THREE.Vector4() }, f1: { value: new THREE.Vector4() }, mid: { value: new THREE.Vector4() }, axis: { value: new THREE.Vector2(.1, .1) } }, mat = new THREE.MeshBasicMaterial({ color: 0x0e0a1a, transparent: true, depthWrite: false });
  mat.onBeforeCompile = o => { Object.assign(o.uniforms, U); o.vertexShader = 'varying vec2 vP;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz;');
    o.fragmentShader = `uniform vec4 f0, f1, mid; uniform vec2 axis; varying vec2 vP; float foot(vec4 f) { float r = length((vP - f.xy) / (axis * f.w)); return f.z * (1. - smoothstep(.30, 1., r)); }\n` + o.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a = 1. - (1. - foot(f0)) * (1. - foot(f1)) * (1. - mid.z * (1. - smoothstep(0., 1., length((vP - mid.xy) / (vec2(.36, .25) * mid.w)))));'); };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3).rotateX(-Math.PI / 2), mat); m.renderOrder = -1; m.feet = U; return m;
}
// 這一格踩在哪裡。at：feet.js 裡從第幾個數字開始；side：朝左右（鞋子橫著）；flip：圖左右翻過來；up：整個人跳起來多高
export function tread(m, feet, at, side, flip, up) {
  const U = m.feet, s = flip ? -PX : PX, f = [0, 3].map(k => ({ x: feet[at + k] * s, z: feet[at + k + 1] * PX * DEEP, up: feet[at + k + 2] * PX + up })), w = f.map(q => Math.max(0, 1 - q.up / .17) ** 1.6), sum = w[0] + w[1];
  U.axis.value.set(side ? .125 : .082, side ? .066 : .098);
  [U.f0, U.f1].forEach((u, i) => u.value.set(f[i].x, f[i].z - (side ? 0 : .012), w[i] * (sum > 1.3 ? .86 : .94), 1 + Math.min(1.2, f[i].up * 4)));      // 兩隻腳都踩著：重量分在兩邊；只有一隻踩著：那一隻深一點
  const k = sum > .05 ? w[0] / sum : .5, low = Math.min(f[0].up, f[1].up); U.mid.value.set(f[0].x * k + f[1].x * (1 - k), f[0].z * k + f[1].z * (1 - k), .46 / (1 + low * 7), 1 + low * .9);
}

// ── 投影：另外畫在地上的人形影子。紙片正對鏡頭，讓它直接投影會被斜光壓成長條，所以自己算：轉向光源、太長的縮短、離腳越遠越淡越柔。樹蔭、屋簷下本來就暗，那裡不再加深
const CAST = new WeakMap(), P = new THREE.Vector3(), B = new THREE.Vector3(), LU = c => c.r * .2126 + c.g * .7152 + c.b * .0722;
function lights(scene) { let q = CAST.get(scene); const now = performance.now(); if (!q || now - q.t > 2000) { q = { t: now, list: [] }; scene.traverse(o => { if (o.isLight) q.list.push(o); }); CAST.set(scene, q); } return q.list; }
// 站在這裡，主要的光從哪裡來、佔全部的幾成。好幾盞燈的時候照亮度混合，走過去影子慢慢轉，不會突然跳
function glow(scene, x, y, z, out) {
  let cast = 0, fill = 0; out.set(0, 0, 0);
  for (const l of lights(scene)) { if (!l.visible || l.intensity <= 0) continue; let e = l.intensity * LU(l.color); if (!l.isDirectionalLight && !l.isPointLight && !l.isSpotLight) { fill += e; continue; }
    P.setFromMatrixPosition(l.matrixWorld); if (l.target) B.setFromMatrixPosition(l.target.matrixWorld);
    if (l.isDirectionalLight) P.sub(B).normalize(); else { const ax = l.isSpotLight ? B.sub(P).normalize() : null; P.x -= x; P.y -= y + .6; P.z -= z; const r = P.length() || .1; P.divideScalar(r); e *= Math.max(r, .3) ** -l.decay * (l.distance ? Math.max(0, 1 - (r / l.distance) ** 4) ** 2 : 1); if (ax) e *= THREE.MathUtils.smoothstep(-ax.dot(P), Math.cos(l.angle), Math.cos(l.angle * (1 - l.penumbra)) + 1e-4); }
    e *= Math.max(0, P.y); if (l.castShadow) { cast += e; out.addScaledVector(P, e * e); } else fill += e; }
  out.normalize(); return cast / (cast + fill + 1e-4);
}
const MASK = THREE.ShaderChunk.shadowmask_pars_fragment.replace(/#if NUM_POINT_LIGHT_SHADOWS > 0[\s\S]*?#pragma unroll_loop_end\s*#endif/, '');      // 只看太陽和聚光燈有沒有被擋住：屋裡一盞遠遠的燈被桌子擋到，不能算站在陰影裡
const NX = 2, NY = 16;
export function figure(tex, w, h, foot) {                          // w×h：紙片多大；foot：腳底在這一格的幾成高
  const U = { face: { value: tex }, dark: { value: 0 } }, mat = new THREE.ShadowMaterial({ color: 0x0c0a20, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.onBeforeCompile = o => { Object.assign(o.uniforms, U, { at: { value: tex.offset }, one: { value: tex.repeat } }); o.vertexShader = 'varying vec2 vC;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = uv;');
    o.fragmentShader = `uniform sampler2D face; uniform vec2 at, one; uniform float dark; varying vec2 vC; float body(vec2 c) { c = clamp(c, vec2(.005), vec2(.995)); return textureLod(face, at + c * one, 0.).a; }\n` + o.fragmentShader.replace('#include <shadowmask_pars_fragment>', MASK).replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `float k = clamp((vC.y - ${foot.toFixed(3)}) / .9, 0., 1.), c = 0.; vec2 e = (1.5 + 8. * k) / vec2(textureSize(face, 0)) / one;
for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + .5) / 16.), t = float(i) * 2.39996; c += body(vC + vec2(cos(t), sin(t)) * r * e); }
gl_FragColor = vec4(color, dark * mix(1., .62, k) * min(1., c / 12.) * getShadowMask());`); };
  const g = new THREE.PlaneGeometry(1, 1, NX, NY), m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = -2; m.info = { U, w, h, foot, dir: new THREE.Vector3(), key: '' }; return m;
}
export function lay(m, s, y) {                                     // 鋪在地上：照地面的高低彎，樓梯、斜坡都貼著
  const { U, w, h, foot, dir, key } = m.info, scene = s.mesh.parent; if (!scene) return; const k = glow(scene, s.x, y, s.z, dir), flat = Math.hypot(dir.x, dir.z); U.dark.value = Math.min(.70, 1.10 * k) / (1 + s.hop * .8); if (k < .02) return;
  let a = Math.atan2(dir.x, dir.z); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;      // 轉的角度不超過 90 度，左右不會反過來
  const long = Math.min(.66, .84 * flat / Math.max(.05, dir.y)), lx = flat > .01 ? -dir.x / flat : 0, lz = flat > .01 ? -dir.z / flat : -1, cx = Math.cos(a) * w * s.mesh.scale.x, cz = -Math.sin(a) * w * s.mesh.scale.x, now = [s.x, s.z, y, s.hop, lx, long, cx].map(n => n.toFixed(3)).join(); if (now === key) return; m.info.key = now;
  const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const u = uv.getX(i) - .5, v = (uv.getY(i) - foot) * h + s.hop, q = Math.max(0, Math.min(1, (uv.getY(i) - foot) / .78)), x = u * (w * s.mesh.scale.x * (1 - q) + cx * q) + lx * v * long, z = u * cz * q + lz * v * long; p.setXYZ(i, x, Math.max(-1.2, Math.min(1.2, s.ground(s.x + x, s.z + z) - y)), z); } p.needsUpdate = true;      // 根部對準畫出來的鞋底，往上才慢慢轉向光源
}
