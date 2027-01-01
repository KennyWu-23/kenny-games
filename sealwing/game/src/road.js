// 馬達里往首都的路，和首都耶林的西門：護城河、放下來的吊橋、高高的灰石城牆。照原作影片：草地上的碎石路通到吊橋，兩個藍白鎧甲的守衛站在橋頭
import * as THREE from 'three';
import { buildWild } from './wild.js';
import { pixTex } from './util.js';
import { say, toast, wait } from './director.js';
const D = '多倫', P = '派蒂亞';
export const NECK = [-9.2, 9.0], GATE_ = [18.4, .4], MOAT = 23.0;
const chainTex = () => { const c = document.createElement('canvas'); c.width = 16; c.height = 8; const g = c.getContext('2d'); g.fillStyle = '#1c1a20'; g.fillRect(0, 1, 10, 6); g.fillRect(9, 3, 7, 2); g.fillStyle = '#5c5a66'; g.fillRect(1, 1, 8, 1); g.clearRect(3, 3, 4, 2); const t = pixTex(c); t.wrapS = THREE.RepeatWrapping; return t; };
const east = tx => buildWild(tx, { box: [-34, 40, -20, 22], seed: 331, music: 'forest', arena: 'grove', tiers: [{ line: [[-34, -8.0], [-22, -7.0], [-12, -8.2], [-2, -7.2], [8, -8.0], [16, -7.4], [40, -7.8]], lo: 0, hi: 2.0, tint: [.96, .98, .92], skip: (x) => x > 19 }], stairs: [{ tier: 0, x: -14, w: 2.2, len: 2.6 }],
  land: [[[-33, -17], [18.4, -17], [18.8, -8], [19.6, -3], [19.6, 15], [-8, 18.4], [-33, 16]], [[17, -1.2], [30, -1.2], [30, 2.0], [17, 2.0]]], ways: [{ line: [[-34, .4], [-22, .8], [-8, -.2], [6, .8], [16, .4], [40, .4]], w: 1.05, kind: 'stone' }, { line: [[9, .8], [10.4, 8], [8, 14], [8, 22]], w: .7 }, { line: [[-14, .2], [-14, -5]], w: .5 }],
  rivers: [{ line: [[MOAT, -20], [MOAT, 0], [MOAT, 22]], w: 3.0, y: -.55, look: { deep: 0x1c4058, light: 0x4c86a0, glint: 0xd8f0ff, flow: [0, .25] } }], bridges: [[19.2, 27.2, -1.2, 2.0, .02, 'x']], noTree: x => x > 17.4,
  trees: [['treea', 5.4, -26, -3.4], ['fir', 6, -18.4, 5.6], ['treeb', 5.4, -3.4, -4.2], ['treea', 5.2, 3.4, 6.4], ['bare', 5, -22.4, -12.4], ['treeb', 5.2, 2.4, -12.4], ['treea', 5.4, -15.8, 11.4], ['treeb', 5, 14.6, -12.0]], props: [['signe', 1.25, 11.6, -.9], ['boulder', 1.5, -10.6, 5.6], ['rock', .9, 6.0, -3.0], ['stump', .95, -6.0, 9.4], ['log', 1.4, 1.0, 11.2], ['rock', .8, -28.4, 3.6], ['crate', 1.0, 17.6, -2.8], ['barrel', .95, 18.4, -3.4]], flora: { posy: 34, flower: 40, toad: 14, bush: 22, blade: 24 }, fill: 3000,
  chests: [[-28.4, -12.4], [11.6, -13.6], [-29.6, 13.2]], beams: [[-24, 3], [-8, 2], [6, 4], [-14, 12], [14, 2]], dust: 560, view: { x: [-26, 26], z: [-13, 15] },
  extra(S, { slab, join, std }) {
    // 城牆：吊橋北邊、南邊各一段，中間是門洞；上緣有垛口
    const stone = std(pixTex(tx.block, { repeat: true }), { bumpMap: pixTex(tx.block, { repeat: true }), bumpScale: 1.2, color: 0xb4c0d8 }), W = [], X = 27.0, H = 6.2, put = (...a) => W.push(slab(...a)); for (const [a, b] of [[-20, -1.5], [2.3, 22]]) { put(5.2, H + 1, b - a, X + 2.6, -1, (a + b) / 2, { s: 4.6, u0: .3 }); for (let z = a + .5; z < b; z += 1.5) put(.7, .8, .8, X + .35, H, z, { s: 3 }); }
    put(3.4, 2.6, 3.9, X + 3.5, 3.6, .4, { s: 4.6 }); put(1.0, H + 1.5, 1.2, X + .1, -1, -2.0, { s: 4 }, 0); put(1.0, H + 1.5, 1.2, X + .1, -1, 2.8, { s: 4 }); put(1.3, .4, 1.5, X + .1, H + .5, -2.0, { s: 3 }); put(1.3, .4, 1.5, X + .1, H + .5, 2.8, { s: 3 }); S.add(join(W, stone));
    const dk = new THREE.Mesh(new THREE.BoxGeometry(.1, 3.7, 3.9), new THREE.MeshBasicMaterial({ color: 0x07080c })); dk.position.set(X + 3.4, 1.8, .4); S.add(dk);
    // 吊橋的鐵鏈
    const t = chainTex(); for (const z of [-1.3, 2.1]) { const a = new THREE.Vector3(19.4, .2, z), b = new THREE.Vector3(X + .1, 4.6, z), L = a.distanceTo(b), m = new THREE.Mesh(new THREE.PlaneGeometry(L, .2), new THREE.MeshStandardMaterial({ map: t.clone(), alphaTest: .5, side: THREE.DoubleSide, roughness: .6 })); m.material.map.repeat.set(L / .42, 1); m.material.map.needsUpdate = true; m.position.copy(a).lerp(b, .5); m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); m.castShadow = true; S.add(m); }
    return {};
  } });

async function stopped(g) {                                             // 沒有通行證就過不去；政變以後守衛認得克蕾亞的臉，根本不能靠近
  if (g.done.king) return true; if (g.era > 22) { if (g.cl.mesh.visible) await say(g.cl, '克蕾亞', '不能再靠近了。\n守城門的人，\n每一個都認得我。', { face: 'worry' }); else toast('吊橋前面站滿了騎士，不能靠近。'); return; }
  const a = g.east.folk?.find(q => q.npc === 'guard'), s = t => say(a, '守衛', t), two = !!g.mateNow(); await s('請出示通行證。'); if (g.done.gate) return s('沒有通行證，\n就不能進去。\n這是規定。'); g.done.gate = 1; if (!two) return; await say(g.pa, P, '什麼通行證啊？', { face: 'calm' }); await s('沒有通行證，\n就不能進去。'); await say(g.pa, P, '首都不也是\n這個國家的土地嗎？\n為什麼不能進去？', { face: 'shout' }); await wait(.3);
  const d = (t, f = 'calm') => say(g.du, D, t, { face: f }); await d('三百年前，\n跟法莉亞的戰爭結束後，\n才蓋了這座城牆。'); await d('完工那一天，聖麗慈的\n魔法師全部聚在一起，\n布下了保護的魔法陣。\n什麼巴宜都進不去。'); await say(g.pa, P, '嗯……', { face: 'calm' }); await d('要是隨便放人進去，\n這道牆就沒意義了。'); await d('萬一有隻菇怪\n變成女孩子的樣子\n混進去，怎麼辦？', 'annoyed'); await say(g.pa, P, '你在說誰啊——！', { face: 'shout' });
}
export const MAPS17 = {
  east: { build: east, title: '首都西郊', music: 'forest', chests: [[-28.4, -12.4, { heal2: 2, magic: 1 }], [11.6, -13.6, { gear: 'hide' }], [-29.6, 13.2, { money: 260 }]], signs: [[11.6, -.9, '東：首都耶林　　南：賽比斯、首都南門　　西：馬達里', 1.6]],
    herd: [[-20, 4.0, ['cap', 'cap'], 4.5], [-4, 4.8, ['bird', 'cap', 'bird'], 5], [-23.4, 10.8, ['worm', 'worm', 'cap'], 5], [-3.0, 13.6, ['cap', 'worm', 'bird'], 4.6], [13.6, 12.2, ['beetle'], 4.8], [-20.4, -11.8, ['beetle', 'bird'], 5], [-4.4, -11.6, ['beetle', 'worm'], 5], [7.4, -12.4, ['beetle', 'beetle'], 4.6]],
    exits: [{ to: 'town', on: h => h.x < -31.2, at: [31.6, 4.3], dir: 'left', back: [-29.4, .5] }, { to: 'outfall', on: h => h.z > 16.0 && h.x > 4 && h.x < 13, at: [-17.4, -14.8], dir: 'down', back: [8.6, 13.4] }, { id: 'gate', to: 'cap', at: [-35.4, 2.4], dir: 'right', on: h => h.x > (g_?.done.king ? 28.2 : g_?.era > 22 ? 13.4 : g_?.party.bag.pass > 0 ? 28.4 : 19.6), back: [11.4, .4], shut: stopped }],
    people: g => { g_ = g; const t = async a => { if (g.done.king) return say(a, '守衛', '修米絲陛下有令，\n各位可以自由進出。'); if (g.party.bag.pass > 0) return say(a, '守衛', '有通行證啊。\n可以過去了。'); await say(a, '守衛', '這裡是首都耶林的西門。\n沒有通行證的人，\n請回吧。'); }; g.npc('east', 'guard', 18.6, -1.9, 'left', t, { fixed: true }); g.npc('east', 'guard', 18.6, 2.7, 'left', t, { fixed: true }); },
    spots: g => [{ x: NECK[0], z: NECK[1], r: 1.3, y: .9, mark: true, glint: true, get off() { return !!(g.done.pass || g.done.foundneck || g.party.bag.neck > 0 || g.party.bag.pass0 > 0); }, use: async () => { if (g.party.bag.neck > 0 || g.done.pass || g.party.bag.pass0 > 0 || g.done.foundneck) return; if (!g.done.askneck) return toast('草叢裡有什麼東西閃了一下……看不太清楚。'); g.done.foundneck = 1; g.mode = 'cut'; g.gift({ neck: 1 }); await wait(.6); await say(g.du, D, '這就是那位小姐\n弄丟的項鍊嗎？', { face: 'calm' }); g.resume(); } }] },
}; let g_;
