// 夜裡的守衛：照著固定的路線走來走去，手上提燈，前面有一片看得到的扇形。走進扇形就會被發現；躲在箱子後面、趁他轉身時過去就沒事
import * as THREE from 'three';
import { sfx } from './audio.js';
import { toast, wait } from './director.js';
const REACH = 3.1, HALF = .52;
export function makeWatch(g, map, list, { onCaught }) {
  const fan = () => { const n = 14, P = [0, 0, 0], C = [1, .86, .5, .5], I = []; for (let i = 0; i <= n; i++) { const a = -HALF + 2 * HALF * i / n; P.push(Math.cos(a) * REACH, 0, Math.sin(a) * REACH); C.push(1, .8, .4, 0); if (i) I.push(0, i + 1, i); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); q.setIndex(I); return new THREE.Mesh(q, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); };
  const G = list.map(o => { const a = g.npc(map, o.who || 'mil', ...o.path[0], 'down'); const f = fan(), l = new THREE.PointLight(0xffc070, 5, 5, 1.7); f.position.y = .05; map.scene.add(f, l); return Object.assign(a, { path: o.path, i: 0, hold: o.hold ?? 1.2, rest: .5, fan: f, lamp: l, ang: 0, alert: 0, foes: o.foes || ['mil'] }); });
  const clear = (a, h) => { for (let k = .15; k < 1; k += .1) { if (!map.solid) { if (!map.walkable(a.x + (h.x - a.x) * k, a.z + (h.z - a.z) * k)) return false; continue; } const x = a.x + (h.x - a.x) * k, z = a.z + (h.z - a.z) * k; if (map.solid.some(([p, q, r, s]) => x > p + .18 && x < q - .18 && z > r + .1 && z < s - .1) || !map.on(x, z)) return false; } return true; };
  const drop = a => { a.fan.removeFromParent(); a.lamp.removeFromParent(); a.lamp.dispose?.(); g.leaveNpc(a); G.splice(G.indexOf(a), 1); };
  return { G, drop, tick(dt, h) {
    for (const a of G) {
      const [tx, tz] = a.path[a.i], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d < .04) { a.moving = false; if ((a.rest -= dt) < 0) { a.i = (a.i + 1) % a.path.length; a.rest = a.path[a.i][2] ?? a.hold; } a.sync(0); } else { const s = Math.min(d, 1.15 * dt); a.face(dx, dz); a.x += dx / d * s; a.z += dz / d * s; a.moving = true; a.gait = g.WALK; a.sync(s); }
      const want = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[a.dir]; let e = want - a.ang; e = Math.atan2(Math.sin(e), Math.cos(e)); a.ang += Math.max(-4 * dt, Math.min(4 * dt, e)); a.fan.position.set(a.x, .05, a.z); a.fan.rotation.y = -a.ang; a.lamp.position.set(a.x + Math.cos(a.ang) * .6, 1.0, a.z + Math.sin(a.ang) * .6 + .1);
      const X = h.x - a.x, Z = h.z - a.z, D = Math.hypot(X, Z), da = Math.atan2(Z, X) - a.ang, see = !g.calm && !g.rest && (D < .8 || D < REACH && Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < HALF) && clear(a, h); a.alert = Math.max(0, a.alert + (see ? dt * 2.6 : -dt * 1.5)); a.fan.material.color.setRGB(1, 1 - a.alert * .8, 1 - a.alert); if (a.alert > .3 && !a.said) { a.said = true; sfx('warn'); } if (!a.alert && a.said) { a.said = false; onCaught(a, true); }
      if (a.alert >= 1) { a.alert = 0; a.said = false; onCaught(a, false); return; }
    } } };
}
