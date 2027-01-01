// 西倫森林：第一張可以自己亂走的野外地圖。三層台地（北邊高、中間平、南邊低），石階相連；小溪從北邊流下來，過橋往東是拉林，往西南下去是市民團。
// 沒有一條路是劇情擋住的：西北的老林有打不贏的白天牛守著寶箱，靠走位躲得過；密林裡另外有一條小路可以從後面繞進去。
import * as THREE from 'three';
import { rng, lerp, clamp, smooth, fbm, noise, polyDist, lineDist } from './util.js';
import { shaftBeams, mistSheets, motes, chest } from './cave.js';
import { tufts } from './meadow.js';
import { edge, stair, paint, field, rockMat, ledge, steps, stoneMat, bevel, water, ribbon, stand, followSun, mergeGeometries } from './land.js';
import { view } from './director.js';

const BOX = [-40, 38, -34, 18], UP = 1.7, LOW = -1.6;
const E1 = [[-40, 5.6], [-30, 6.2], [-26, 5.0], [-22, 5.2], [-17, 5.2], [-12, 6.4], [-6, 5.2], [0, 5.8], [6, 6.6], [12, 5.4], [18, 6.0], [24, 5.2], [38, 6.0]], E2 = [[-40, -11.4], [-30, -10.6], [-24, -11.6], [-20, -11.4], [-14, -12.4], [-9, -10.8], [-3, -11.6], [3, -12.6], [7, -11.4], [11, -11.4], [16, -12.4], [20, -11.8], [24, -11.0], [29, -11.4], [38, -11]];
const e1 = edge(E1), e2 = edge(E2), ST = [Object.assign(stair(e2, 9, 2.6), { lo: 0, hi: UP }), Object.assign(stair(e2, -22, 2.1), { lo: 0, hi: UP }), Object.assign(stair(e2, 26.6, 1.7), { lo: 0, hi: UP }), Object.assign(stair(e1, -19.6, 2.8), { lo: LOW, hi: 0 })];
const BROOK = [[21.6, -34], [21.2, -24], [20.4, -18], [20.7, -14], [20.9, -8.4], [20.2, -6.2], [20.9, -3], [21.4, .4], [20.7, 3.4], [21, 6], [20.5, 9.4], [21.4, 18]], BR = { x0: 18.5, x1: 23.3, z: -3, w: .85 }, SPRING = [19.3, -9.4];
export const CHESTS = [[27.6, -15.6], [-28.4, -20.4], [-30.6, 9.0]], SIGN = [10.6, -3.4], IN = [9, -23.6], OUT = [-19.6, 12.4];
// 走得到的範圍
const NE = [[3.4, -11], [4.2, -17], [6.2, -20.4], [6.6, -27], [11.6, -27], [12.2, -20.6], [16, -18.4], [18.2, -14.6], [18.4, -11]], NW = [[-32.4, -10], [-32.6, -19], [-29.4, -23], [-23, -23.4], [-16.6, -21.4], [-14.6, -16], [-15, -11]], NC = [[23.2, -10], [23, -15.6], [25.6, -17.8], [29.6, -16.6], [30.2, -10]], LANE = [[-17, -19.6], [-11, -21.4], [-4, -20.2], [1, -21.6], [7, -20]], SW = [[-32.4, 4], [-33, 11], [-26, 12.6], [-23.6, 17], [-15.6, 17], [-14.6, 12.4], [-9, 11], [-8.6, 4]];
const GROVES = [[-6, -6.4, 2.9], [-13.2, 1.2, 2.2], [15.2, 1.8, 2.2], [-27, -2.4, 2.5], [1.6, 2.2, 1.6], [-1.6, -7.6, 1.9], [14.4, -8.6, 1.5], [28.6, 2.2, 1.8], [-17.6, -7.4, 1.5], [-7.4, 2.8, 1.2]];
const TRUNKS = [['treea', 5.4, 5.2, -5.0], ['treeb', 5.2, 11.8, 1.2], ['fir', 5.8, -10.0, -2.0 - 4.2], ['bare', 5.2, -23.6, -7.2], ['treea', 5.4, -31.0, 2.6], ['treeb', 5.0, 24.8, -7.4], ['bare', 5.0, 4.6, -15.4], ['fir', 5.6, 14.8, -15.6], ['bare', 5.6, -20.4, -17.4], ['fir', 6.0, -25.4, -14.8], ['treea', 5.2, -13.0, 9.0], ['bare', 5.0, -27.4, 9.8]], ROCKS = [[13.0, -5.6, 1.1], [-3.2, 1.6, .8], [-29.6, 1.0, 1.0], [-11.6, -8.6, .9], [25.4, 1.6, .9], [-24.4, 11.4, .8], [8.0, -17.2, .8]];
const SOLID = [...TRUNKS.map(([, , x, z]) => [x, z, .5]), ...ROCKS.map(([x, z, w]) => [x, z, w * .55]), [...SIGN, .35], ...CHESTS.map(([x, z]) => [x, z, .62]), ...GROVES.map(([x, z, r]) => [x, z, r])];
const brook = (x, z) => lineDist(BROOK, x, z), onBridge = (x, z, m = 0) => x > BR.x0 && x < BR.x1 && Math.abs(z - BR.z) < BR.w - m, arch = x => .10 + .46 * Math.sin(Math.PI * clamp((x - BR.x0) / (BR.x1 - BR.x0), 0, 1));
const level = (x, z) => z < e2(x) ? UP : z < e1(x) ? 0 : LOW, soil = (x, z) => (fbm(x * .3 + 90, z * .3 + 20) - .5) * .34 * smooth(0, 1.4, Math.min(Math.abs(z - e1(x)), Math.abs(z - e2(x)))) - smooth(1.75, .7, brook(x, z)) * .8;
export function height(x, z) { for (const s of ST) if (s.has(x, z)) return lerp(s.lo, s.hi, s.t(z)); if (onBridge(x, z)) return arch(x); return level(x, z) + soil(x, z); }
export function walkable(x, z) {
  for (const [a, b, r] of SOLID) if (Math.hypot(x - a, (z - b) * 1.2) < r) return false; for (const s of ST) { if (b2(s, x, z)) return true; if (Math.abs(x - s.x) < s.w / 2 + .5 && z > s.z0 - .8 && z < s.z1 - .1) return false; }      // 石階只能從上下兩頭走，不能從旁邊跨上去
  if (onBridge(x, z, .22)) return true; if (brook(x, z) < 1.45) return false; const a = z - e1(x), b = z - e2(x);
  if (Math.abs(lineDist(E1, x, z)) < (a > 0 ? .75 : .45) || lineDist(E2, x, z) < (b > 0 ? .75 : .45)) return false;
  return b < 0 ? polyDist(NE, x, z) > 0 || polyDist(NW, x, z) > 0 || polyDist(NC, x, z) > 0 || lineDist(LANE, x, z) < .72 : a < 0 ? x > -33 && x < 30.6 : polyDist(SW, x, z) > 0;
}
const b2 = (s, x, z) => Math.abs(x - s.x) < s.w / 2 - .24 && z > s.z0 - .85 && z < s.z1 + .5;

const ROAD = [[[9, -34], [8.8, -20], [9.2, -14], [9, -9], [8.4, -2.4]], [[8.4, -2.4], [2.6, -2.2], [-4, -1.6], [-9.6, -2.6], [-15, -2.4], [-19, .2], [-19.6, 5]], [[8.4, -2.4], [14, -4.2], [19, -3], [23, -3], [27, -2.2], [38, -2.6]], [[-19.6, 7.6], [-20.2, 10], [-19.4, 18]]], TRACK = [[[26, -2.4], [26.6, -8.6]], [[-19, .2], [-22.2, -5], [-22, -8.8]], [[-20, 9], [-26, 8.4], [-30, 9]]];
const road = (x, z) => Math.min(...ROAD.map(l => lineDist(l, x, z))), track = (x, z) => Math.min(...TRACK.map(l => lineDist(l, x, z))) + .35;
export function buildForest(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), wind = { value: 0 }, R = rng(1010), P = tx.props; S.fog = new THREE.FogExp2(0x8f9a78, .0125); S.background = new THREE.Color(0x39442c);
  const old = (x, z) => smooth(-13, -17, x) * smooth(-10.8, -13, z);                                            // 老林：顏色比較暗、比較冷
  const mat = paint(BOX, { grass: tx.out.grass, dirt: tx.out.dirt }, (x, z) => [clamp(fbm(x * .23 + 14, z * .23 + 6) * 1.5 - .28 + old(x, z) * .3, 0, 1), Math.min(road(x, z), track(x, z), Math.max(0, brook(x, z) - .75)), road(x, z) < track(x, z) && brook(x, z) > 1.9 ? .86 : 0], { dry: [1.16, 1.0, .56], lush: [.74, .86, .56], shade: (x, z) => (1 - .34 * old(x, z)) * lerp(.80, 1.10, smooth(.36, .60, noise(x * .55 + 3, z * .75 + 9))) }), rock = rockMat(tx.out.cliff), slab = stoneMat();
  const near = (x, z) => lerp(.50, 1, smooth(0, 1.5, Math.min(z > e1(x) ? z - e1(x) : 9, z > e2(x) && z < e1(x) ? z - e2(x) : 9))), Z = v => () => v;
  const g3 = (x, z) => level(x, z) + soil(x, z), at = l => (x, z) => l + soil(x, z);
  S.add(field(BOX, mat, Z(BOX[2]), e2, at(UP), near), field(BOX, mat, e2, e1, at(0), near), field(BOX, mat, e1, Z(BOX[3]), at(LOW), near));
  S.add(ledge(E1, at(LOW), at(0), rock, { tint: [1.0, .96, .92] }), ledge(E2, at(0), at(UP), rock, { tint: [1.0, .96, .92] }), ...ST.map((s, i) => steps(s, s.lo, s.hi, slab, [1.0, 1.04, .86], 5 + i)));

  // 石橋：一塊一塊的石頭砌成微微拱起的橋，長了青苔
  { const list = [], blk = (w, h, d, x, y, z, k, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d), U = g.attributes.uv, c = [], u = R(), v = R(); for (let i = 0; i < U.count; i++) { U.setXY(i, U.getX(i) * w / 4 + u, U.getY(i) * Math.max(h, d) / 4 + v); const q = k * (.9 + R() * .2); c.push(q * .92, q, q * .74); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); bevel(g); g.rotateZ(rz); g.translate(x, y, z); list.push(g); };
    for (let x = BR.x0; x < BR.x1 - .05; x += .4) { const y = arch(x + .2), rz = Math.atan2(arch(x + .4) - arch(x), .4); for (const [z, d] of [[-.56, .54], [0, .54], [.56, .54]]) blk(.38, .30, d, x + .2, y - .15, BR.z + z, .92 + R() * .3, rz); for (const s of [-1, 1]) blk(.42, .34, .24, x + .2, y + .13, BR.z + s * (BR.w + .1), 1.0 + R() * .25, rz); }
    const m = new THREE.Mesh(mergeGeometries(list), slab); m.castShadow = m.receiveShadow = true; S.add(m); }
  // 小溪、兩處小瀑布
  const wet = [], put = m => { wet.push(m); S.add(m); return m; }, ez2 = e2(20.8), ez1 = e1(21), seg = (a, b) => BROOK.filter(([, z]) => z > a && z < b), C = { deep: 0x25483a, light: 0x4a7259, glint: 0xb8ccae, dark: .8 };
  put(water(ribbon([...seg(-99, ez2 - .3), [20.8, ez2 + .28]], 1.12, UP - .44), { ...C, flow: [0, 1.0] })); put(water(ribbon([[20.8, ez2 + .2], ...seg(ez2 + 1, ez1 - .3), [21, ez1 + .28]], 1.12, -.44), { ...C, flow: [0, .9] })); put(water(ribbon([[21, ez1 + .2], ...seg(ez1 + 1, 99)], 1.2, LOW - .44), { ...C, flow: [0, .9] }));
  for (const [x, z, a, b] of [[20.8, ez2 + .34, UP - .42, -.46], [21, ez1 + .34, -.42, LOW - .46]]) { const g = new THREE.PlaneGeometry(1.75, a - b + .06); g.translate(x, (a + b) / 2, z); put(water(g, { ...C, light: 0x6f9482, glint: 0xd8e4d0, fall: true })); }

  const sun = followSun(S, 0xffdf9e, 4.4, [-13, 18, 9], { view }); S.add(new THREE.HemisphereLight(0xa4bcd8, 0x5e5a30, 1.45));
  // 樹：走不到的地方種滿，越靠近路越稀
  const T = { treea: [], treeb: [], fir: [], bare: [] }, hidden = [], spots = [], open = (x, z, r) => { for (let a = 0; a < 6.2; a += .79) if (walkable(x + Math.cos(a) * r, z + Math.sin(a) * r)) return true; return walkable(x, z); }, tone = (x, z) => old(x, z) > .5 ? 0x8c9886 : z > e1(x) ? 0xb4b498 : [0xd2ceb2, 0xc4c6a8, 0xdccfa6][R() * 3 | 0];
  const clear = (x, z, r) => !spots.some(([a, b]) => Math.hypot(a - x, (b - z) * 1.15) < r), plant = (n, h, x, z) => { spots.push([x, z]); T[n].push([x, z, h, R() > .5, tone(x, z)]); };
  TRUNKS.forEach(([n, h, x, z]) => plant(n, h, x, z)); const kind = (x, z) => { const k = R(), o = old(x, z) > .3; return o ? k < .52 ? 'fir' : k < .8 ? 'bare' : 'treea' : k < .40 ? 'treea' : k < .72 ? 'treeb' : k < .93 ? 'fir' : 'bare'; };
  for (const [x, z, r] of GROVES) for (let i = 0; i < 40; i++) { const a = R() * 6.3, d = Math.sqrt(R()) * (r - .35), X = x + Math.cos(a) * d, Z1 = z + Math.sin(a) * d / 1.2; if (clear(X, Z1, 1.5)) plant(kind(X, Z1), 4.4 + R() * 1.3, X, Z1); }
  for (let i = 0; i < 5200; i++) { const x = -39 + R() * 76, z = -31 + R() * 48, a = z - e1(x), b = z - e2(x); if (Math.abs(a) < 1.0 || Math.abs(b) < 1.0 || brook(x, z) < 1.7 || road(x, z) < 1.5 || onStair(x, z) || a > 0 && x > -9 && z < 9.4 || open(x, z, .75) || !clear(x, z, z < -26 ? 2.6 : 2.05)) continue; plant(kind(x, z), 4.7 + R() * 1.5, x, z); }
  for (const n in T) T[n] = T[n].filter(([x, z]) => ![1.2, 2.2, 3.2, 4.2].some(d => (road(x, z - d) < 1.1 || d < 3 && lineDist(LANE, x, z - d) < .6) && walkable(x, z - d)) || (hidden.push([x, z, .9 + R() * .3]), false));      // 種在路南邊的大樹會把路遮住，改成灌木
  const G = { wind, ground: g3 }; for (const n in T) stand(S, P[n], T[n], { ...G, sway: n === 'bare' ? .004 : .012 });
  // 小東西：灌木、花、草叢、樹樁、倒木、石頭
  const small = (n, w, list, o = {}) => stand(S, P[n], list.map(([x, z, s = 1, f = R() > .5, c]) => [x, z, w * s * P[n].h / P[n].w, f, c]), { ...G, ...o }), around = (n, near, far, on, tries = 1) => { const q = []; for (let i = 0; i < n * 40 && q.length < n; i++) { const x = -36 + R() * 70, z = -27 + R() * 42; if (Math.abs(z - e1(x)) < .7 || Math.abs(z - e2(x)) < .7 || brook(x, z) < 1.5 || onStair(x, z) || !on(x, z)) continue; q.push([x, z, .8 + R() * .45]); } return q; };
  const side = (x, z) => { const r = Math.min(road(x, z), track(x, z)); return walkable(x, z) && r > 1.35 && !SOLID.some(([a, b, c]) => Math.hypot(a - x, b - z) < c * .6); };
  small('bush', 1.7, hidden, { tint: 0x98a47c, sway: .02 }); small('bush', 1.5, around(70, 0, 0, (x, z) => !walkable(x, z) && open(x, z, 1.1) && road(x, z) > 1.2), { tint: 0x98a47c, sway: .02 }); small('posy', .95, [[7.0, -13.4], [11.4, -13.8], [6.8, -4.8], [12.2, -1.2], [-3.4, 1.2 - 5.2], [24.6, -5.4], [-24.4, 3.4], [-16.2, 9.4], ...around(20, 0, 0, side)], { sway: .03, tint: 0xd8d4d8 }); small('berry', .7, around(22, 0, 0, side), { sway: .03 }); small('blade', .85, around(46, 0, 0, side), { sway: .06, tint: 0xc8c890, see: false }); small('toad', .5, around(16, 0, 0, (x, z) => side(x, z) || old(x, z) > .6 && walkable(x, z)), { shadow: false, see: false });
  small('stump', .95, [[5.6, -.6], [-10.6, 3.6], [-28.4, -13.8], [16.6, -16.2]], { see: false }); small('log', 1.35, [[-1.2, 4.0], [-24.6, -19.6], [-12.4, 7.6], [27.6, -5.0]], { see: false }); small('rock', 1, ROCKS.map(([x, z, w]) => [x, z, w]), { tint: 0xc4bca4, see: false }); small('flower', .6, around(26, 0, 0, side), { sway: .03, see: false }); small('weed', .65, around(34, 0, 0, side), { sway: .04, see: false });
  small('sign', 1.24, [[...SIGN, 1, false]], { see: false });
  // 草
  const blade = [], lip = []; for (let i = 0; i < 26000; i++) { const x = -38 + R() * 74, z = -27 + R() * 43, r = Math.min(road(x, z), track(x, z)), n = noise(x * 1.1, z * 1.1); if (r < 1.05 || n < .34 || Math.abs(z - e1(x)) < .25 || Math.abs(z - e2(x)) < .25 || brook(x, z) < 1.05 || onStair(x, z)) continue; const l = fbm(x * .23 + 14, z * .23 + 6) * 1.5 - .28 + old(x, z) * .3 > .5, k = 1 - .35 * old(x, z); blade.push([x, z, .7 + R() * .6, l ? .20 + R() * .06 : .145 + R() * .045, .40, ((l ? .105 : .155) + R() * .05) * k, R() > .5]); }
  for (const L of [E1, E2]) for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], D = Math.hypot(bx - ax, bz - az); for (let d = 0; d < D; d += .19) { const t = d / D, x = lerp(ax, bx, t) + (R() - .5) * .3, z = lerp(az, bz, t) - .16 - R() * .4; if (brook(x, z) < 1.2 || ST.some(s => Math.abs(x - s.x) < s.w / 2 + .1 && Math.abs(z - s.z0) < 1)) continue; lip.push([x, z, .8 + R() * .6, .18 + R() * .06, .42, .12 + R() * .06, R() > .5]); } }
  const g4 = (x, z) => (z < e2(x) ? UP : z < e1(x) ? 0 : LOW) + soil(x, z) + .02; tufts(S, wind, blade, .46, .30, .5, g4); tufts(S, wind, lip, .46, .30, .5, g4);

  const boxes = CHESTS.map(([x, z]) => { const b = chest(x, z, g3); S.add(b); return b; }), lids = [0, 0, 0];
  const beams = [[9.6, -17], [3, -4.6], [-9, -4.2], [-18.4, -1.6], [24.6, -4.2], [-24, 8.6], [-24.4, -17.6]].flatMap(([x, z], i) => shaftBeams(S, [x - 6.4, 10, z - 3.4], [x + .4, level(x, z), z + .4], { w: 3.6 + i % 3, k: i === 6 ? .03 : .046, dk: .015, color: 0xffe2a0 }));
  const mists = mistSheets(S, [[9, 2.4, -20, 16, 3, .05, 0xd8dca0], [-24, 2.2, -18, 22, 4, .11, 0x9ab0a8], [-24, 2.0, -21.6, 22, 4, .12, 0x9ab0a8], [-20, -1.2, 11.4, 26, 3, .08, 0xc8d0a0], [0, .5, -8, 30, 3, .04, 0xe0dca0], [20.8, .2, -10.6, 5, 2.2, .16, 0xd8e8d8]]);
  const dust = motes(air, { n: 900, near: 10, seed: 33, from: [9, -17], lit: [9, -17], lean: [-6.4, -3.4], area: [-34, 66, -26, 40], color: [1.5, 1.4, .8] });
  const pool = new THREE.PointLight(0xa8e8d8, 2.2, 4, 1.6); pool.position.set(20.4, .6, -10.4); S.add(pool);
  const N9 = [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]], lift = (x, z) => N9.reduce((s, [a, b]) => s + lev(x + a, z + b), 0) / 5, lev = (x, z) => { for (const s of ST) if (s.has(x, z, -.4)) return lerp(s.lo, s.hi, s.t(z)); return level(x, z); };
  return {
    scene: S, air, height, walkable, day: true, arena: 'grove', music: 'forest', lift, spring: SPRING, view: { x: [-26.4, 24.2], z: [-20.4, 9.6] }, open: i => k => { lids[i] = k; },
    update(t, dt, px) { wind.value = t; for (const m of [...wet, ...beams, ...mists, dust]) m.material.uniforms.time.value = t; dust.material.uniforms.px.value = px; sun.tick(lift(view.x, view.z)); sun.sun.intensity = 4.4 * (.97 + .03 * Math.sin(t * .3)); boxes.forEach((b, i) => { b.userData.lid.rotation.x = -lids[i] * 1.75; }); },
  };
}
const onStair = (x, z) => ST.some(s => Math.abs(x - s.x) < s.w / 2 + .5 && z > s.z0 - 1.6 && z < s.z1 + 1.2);

// ── 森林裡的戰場：樹林邊的一塊斜坡草地（原作的森林戰場也是這個樣子）
const GB = [-16, 16, -13, 9], gy = (x, z) => (fbm(x * .4 + 60, z * .4 + 30) - .5) * .22 + smooth(-3.4, -8, z) * .7;
export function buildGrove(tx) {
  const S = new THREE.Scene(), air = new THREE.Scene(), wind = { value: 0 }, R = rng(515), P = tx.props; S.fog = new THREE.FogExp2(0x6e7a52, .016); S.background = new THREE.Color(0x2c3820);
  const way = (x, z) => lineDist([[-16, 5.6], [-7, 3.4], [0, 1.0], [6, -.8], [16, -2.6]], x, z), mat = paint(GB, { grass: tx.out.grass, dirt: tx.out.dirt }, (x, z) => [clamp(fbm(x * .3 + 4, z * .3 + 16) * 1.5 - .3, 0, 1), way(x, z) * .8 - .4, 0], { dry: [1.2, 1.04, .58], lush: [.78, .90, .58], shade: (x, z) => lerp(.72, 1.1, smooth(.36, .62, noise(x * .5 + 13, z * .8 + 2))) * lerp(.55, 1, smooth(-5.5, -2, z)) });
  S.add(field(GB, mat, () => GB[2], () => GB[3], gy));
  const T = { treea: [], treeb: [], fir: [], bare: [] }; for (let r = 0; r < 4; r++) for (let x = -15 + r * .7; x < 15; x += 1.9 + R() * .6) { const k = R(), n = k < .36 ? 'treea' : k < .62 ? 'treeb' : k < .92 ? 'fir' : 'bare'; T[n].push([x + (R() - .5) * .6, -5.0 - r * 1.5 - R() * .5, 5 + R() * 1.6, R() > .5, [0xb8bc98, 0x929c7c, 0x747e66, 0x5c6654][r]]); } T.treeb.push([9.6, -2.4, 5.6, false, 0xc4c4a0]); T.fir.push([-9.4, -2.2, 5.8, true, 0xb8bc98]);
  const G = { wind, ground: gy, see: false }; for (const n in T) stand(S, P[n], T[n], { ...G, sway: .010 });
  const some = (n, w, list, o) => stand(S, P[n], list.map(([x, z, s = 1]) => [x, z, w * s * P[n].h / P[n].w, R() > .5]), { ...G, ...o }); some('bush', 1.7, [[-7.4, -3.7], [-3.2, -4.0], [1.6, -4.0], [5.4, -4.1], [8.0, -3.4], [-10, -3.4]], { tint: 0x8a9670, sway: .02 }); some('posy', 1, [[-5.6, -3.0], [6.6, -2.8], [-6.8, 3.6], [7.2, 3.0]], { sway: .03 }); some('berry', .7, [[3.2, -3.4], [-4.4, 4.0], [6.8, 1.0 + 3.2]], { sway: .03 }); some('blade', .9, [[-6.2, .4], [-5.0, 3.4], [2.8, 4.0], [6.9, -1.4], [.2, -3.3], [8.2, 2.0]], { sway: .06, tint: 0xc8c890 }); some('stump', 1, [[-1.2, -3.5]]); some('log', 1.4, [[4.4, -3.5]]);
  const list = []; for (let i = 0; i < 5200; i++) { const x = -15 + R() * 30, z = -8 + R() * 16; if (way(x, z) < 1.5 || noise(x * 1.1, z * 1.1) < .33) continue; const l = fbm(x * .3 + 4, z * .3 + 16) * 1.5 - .3 > .5; list.push([x, z, .7 + R() * .6, l ? .20 + R() * .05 : .15 + R() * .04, .40, ((l ? .105 : .155) + R() * .05) * lerp(.55, 1, smooth(-5.5, -2, z)), R() > .5]); } tufts(S, wind, list, .46, .30, .5, gy);
  const sun = new THREE.DirectionalLight(0xffdf9e, 4.6); sun.position.set(-12, 17, 8); sun.castShadow = true; sun.shadow.mapSize.set(4096, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 11, bottom: -9, near: 1, far: 50 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; S.add(sun, sun.target, new THREE.HemisphereLight(0xa4bcd8, 0x5e5a30, 1.45));
  const beams = [...shaftBeams(S, [-9, 10, -5], [-2.6, 0, .6], { w: 5, k: .05, dk: .016, color: 0xffe2a0 }), ...shaftBeams(S, [-3, 10, -5.6], [3.8, 0, -.4], { w: 4.4, k: .05, dk: .016, color: 0xffe2a0 })], mists = mistSheets(S, [[0, .7, -4.2, 26, 3, .07, 0xd8dca0]]), dust = motes(air, { n: 260, near: 90, seed: 5, from: [-2, .4], lit: [-2.6, .6], lean: [-6.4, -5.6], area: [-13, 26, -5, 10], color: [1.4, 1.3, .8] });
  return { scene: S, air, height: gy, update(t) { wind.value = t; for (const m of [...beams, ...mists, dust]) m.material.uniforms.time.value = t; } };
}
