// 第二十四、二十五段的新地圖：地下村、地下水道的出口（首都南邊的林子），還有阿德修道院後面沒進去過的地方（紅毯走廊、大祭壇、地窖）。照原作影片 6 的樣子
import * as THREE from 'three';
import { buildRoom } from './room.js';
import { buildWild } from './wild.js';
import { Still } from './actor.js';
import { canvas, pixTex, rng } from './util.js';
import { say, toast, wait } from './director.js';
import { sfx } from './audio.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', C = '克蕾亞', FIRE = 0xff9a50, S_ = { side: 's', w: 1.7, bare: true };

// ── 地下村：三間石室用短短的通道連在一起，只有火把和桌上的燈
const burrow = tx => buildRoom(tx, { rooms: [[-17, -6, -3.5, 3.5], [-6, -4, -1, 1], [-4, 7, -4.5, 4], [7, 9, -1, 1], [9, 17, -3.5, 3]], skin: 'sewer', floor: 'damp', H: 2.9, seed: 701, music: 'under', arena: 'culvert', hush: .52, foot: false, stairs: [[0, -4.5, 'up', 1.6]], chests: [[15.8, -2.5]],
  props: [['barrels', -15.8, -3.0], ['barrels', -14.2, -3.0], ['barrel', -16.3, -1.6], ['barrel', -16.3, -.6], ['crates', -12.4, -3.0], ['counter', -9.6, -1.5, 3.4], ['shelf', -9.6, -3.5, 2.2], ['torch', -11.6, -3.5], ['torch', -7.4, -3.5], ['bed', -15.9, 1.7, { q: 'tartan' }], ['bed', -13.8, 1.7, { q: 'blue' }], ['crate', -8.0, 2.6, .8],
    ['table', 2.4, .2, 3.6, 1.1, { c: 2, seats: 3 }], ['torch', -2.0, -4.5], ['torch', 3.0, -4.5], ['barrel', 5.8, -4.0], ['barrel', 6.4, -3.3], ['crates', 4.6, -4.0], ['stove', -3.3, -4.5], ['rug', -2.0, 1.8, 2.6, 1.8, [[84, 62, 54], [130, 104, 78]]], ['logs', -3.2, 3.2],
    ['bars', 13.0, -3.5, 1.8, 1.6], ['torch', 10.6, -3.5], ['torch', 15.4, -3.5], ['round', 14.6, 1.0, { c: 1, chairs: 2, q: 'tartan' }], ['barrels', 9.9, 2.3], ['rack', 11.6, -2.9]],
  lights: [[-11.6, 2.0, -2.6, 7, 8, FIRE, true], [-7.4, 2.0, -2.6, 6, 7, FIRE], [-14.6, 1.8, .6, 4, 6, 0xffb468], [-2.0, 2.0, -3.6, 7, 8, FIRE], [3.0, 2.0, -2.4, 8, 9, 0xffa860, true], [2.4, 1.6, 1.4, 6, 7, 0xffb468], [10.6, 2.0, -2.6, 7, 8, FIRE], [15.0, 1.9, -.6, 7, 8, 0xffb468]] });

// ── 水道出口：亂石矮崖中間一個拱形的洞，兩邊是低一層的水塘；往北回西郊、往東是首都南門、往南是賽比斯
export const MOUTH = [8, -5.6];
const outfall = tx => buildWild(tx, { box: [-30, 32, -20, 22], seed: 711, music: 'forest', arena: 'grove', tiers: [{ line: [[-9, -20], [-8.4, -11], [-5.6, -7.6], [0, -6.6], [8, -6.4], [16, -7.0], [24, -8.2], [32, -7.8]], lo: 0, hi: 2.9, tint: [1.04, .96, .84], skip: x => x < -5.4 }],
  land: [[[-28, -7.6], [-7, -6.6], [0, -5.4], [30, -6.6], [30, 15], [14, 18.6], [-10, 18.6], [-28, 15]], [[-22.4, -20], [-13, -20], [-13, -6], [-22.4, -6]], [[17.8, 12], [24.2, 12], [24.2, 22], [17.8, 22]]], ways: [{ line: [[8, -7], [7.6, -2.6], [3.4, .8], [-1.0, 3.6]], w: .85, kind: 'stone' }, { line: [[-1, 3.6], [-9, 1.6], [-16.4, -3.6], [-17.4, -11], [-17.4, -20]], w: 1.0, kind: 'stone' }, { line: [[-1, 3.6], [10, 5.4], [20, 3.6], [32, 4.4]], w: 1.0, kind: 'stone' }, { line: [[-1, 3.6], [.6, 10], [-1.6, 22]], w: .9, kind: 'stone' }, { line: [[18.6, 4.2], [20.6, 10], [21, 22]], w: .9, kind: 'stone' }, { line: [[-10, 2], [-19, 7], [-26, 8.6]], w: .4 }],
  rivers: [{ line: [[3.4, -4.4], [-2.2, -3.8], [-5.0, -4.6]], w: 1.1, y: -.42, look: { flow: [0, .12] } }, { line: [[12.6, -4.2], [18.4, -4.0], [22.4, -5.0]], w: 1.2, y: -.42, look: { flow: [0, .12] } }],
  trees: [['treea', 5.4, -5.6, 7.0], ['treeb', 5.2, 6.4, 9.2], ['fir', 6, 14.8, 9.6], ['treea', 5.4, -12.4, 5.2], ['treeb', 5.2, -23.4, -2.6], ['treea', 5.6, 24.4, 9.4], ['fir', 6, -20.6, 12.0], ['bare', 5, 4.6, 14.6], ['treeb', 5.4, 12.6, 1.4], ['sakura', 4.6, 14.2, -9.2], ['sakura', 4.8, .4, -9.4], ['sakura', 4.6, 21.6, -10.4]],
  props: [['signo', 1.25, -.2, 1.9], ['signw', 1.2, 10.4, -2.0], ['boulder', 1.5, -16.0, 10.4], ['rock', .9, 3.8, 4.6], ['stump', .95, -8.8, 10.4], ['log', 1.5, 16.0, 12.6], ['rock', .8, 23.8, 1.2], ['boulder', 1.3, -25.4, 3.6], ['stump', .9, 9.6, 13.0], ['log', 1.4, -20.4, 3.2]], flora: { posy: 32, flower: 46, bush: 28, blade: 30, berry: 16, toad: 6 }, fill: 3000,
  chests: [[-26.2, 11.6], [27.6, 12.4], [22.6, -2.0]], beams: [[-18, 0], [-6, 6], [6, 3], [18, 7], [-14, 13]], dust: 560,
  extra(S, { slab, join, std, height }) {
    // 洞口：一圈石頭圍起來的拱門，裡面全黑，上緣垂著草
    const [x, z] = MOUTH, L = [], st = std(pixTex(tx.block, { repeat: true }), { color: 0xd8c4a0 }), W = 1.25, H = 1.35; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push(slab(.5 + (i & 1) * .12, .36, .7, x + s * (W + .16), i * .36 - .1, z, { s: 2.4, u0: i * .3, tint: [1 - i * .03, .98, .94] }));
    for (let i = 0; i < 11; i++) { const a = Math.PI * i / 10, g = slab(.46, .52, .74, 0, -.26, 0, { s: 2.4, u0: i * .2, tint: [1.02, .98, .92], rz: 0 }); g.rotateZ(a - Math.PI / 2); g.translate(x - Math.cos(a) * -(W + .16), H + Math.sin(a) * (W * .82), z + .02); L.push(g); }
    S.add(join(L, st)); const sh = new THREE.Shape(); sh.moveTo(-W, -.1); sh.lineTo(-W, H); sh.absellipse(0, H, W, W * .86, Math.PI, 0, true); sh.lineTo(W, -.1); const dk = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), new THREE.MeshBasicMaterial({ color: 0x050608 })); dk.position.set(x, 0, z + .06); S.add(dk);
    const [c, q] = canvas(96, 26), R = rng(8); for (let i = 0; i < 150; i++) { const a = R() * 96 | 0, h = 6 + R() * 18 | 0; q.fillStyle = ['#46602c', '#5e7a34', '#7d9444', '#38502a'][R() * 4 | 0]; q.fillRect(a, 0, 1 + (R() * 2 | 0), h); } const v = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .95), new THREE.MeshStandardMaterial({ map: pixTex(c), alphaTest: .5, roughness: 1, side: THREE.DoubleSide })); v.position.set(x, H + W * .86 + .02, z + .42); v.castShadow = true; S.add(v); return {}; } });

// ── 修道院後面：紅毯走廊
const K = o => ({ skin: 'grey', music: 'abbey', arena: 'crypt', H: 3.0, ...o });
const corr = tx => buildRoom(tx, K({ rooms: [[-11, 11, -2, 2]], floor: 'slate', seed: 721, hush: .66, doors: [{ side: 'e', at: .4, on: 11, w: 1.5 }, { side: 'n', at: 2.6, on: -2, w: 1.5 }], stairs: [[-8.4, -2, 'down', 1.6]],
  props: [['rug', 0, .4, 21.4, 1.5, [[128, 26, 34], [178, 130, 62]]], ['arch', -4.6, -2, 2.2], ['arch', 7.4, -2, 2.2], ['window', -4.6, -2, 1.0, 1.35], ['window', 7.4, -2, 1.0, 1.35], ['torch', -6.6, -2], ['torch', -.4, -2], ['torch', 5.2, -2], ['stela', -1.8, -1.25], ['stela', 9.7, -1.25], ['marble', -4.6, -1.5, 1.7, .55, .5, 1], ['brazier', 1.0, -1.5], ['brazier', 4.2, -1.5], ['pew', -9.7, 1.5, 1.8]],
  lights: [[-6.6, 2.0, -1.2, 6, 7, 0xffa850], [-.4, 2.0, -1.2, 6, 7, 0xffa850, true], [5.2, 2.0, -1.2, 6, 7, 0xffa850]] }));
// 大祭壇：左邊一扇彩色玻璃窗，把五彩的光灑在地上；右邊是長長的祭台
const glassTex = () => { const [c, g] = canvas(44, 76), R = rng(31), K2 = ['#e8743c', '#4a90d8', '#f0c04a', '#8a5ac8', '#58b878', '#d84858', '#f0e4c0']; g.save(); g.beginPath(); g.moveTo(2, 76); g.lineTo(2, 24); g.arc(22, 22, 20, Math.PI, 0); g.lineTo(42, 76); g.clip(); g.fillStyle = '#141018'; g.fillRect(0, 0, 44, 76); for (let y = 0; y < 76; y += 6) for (let x = 2 - (y / 6 & 1) * 3; x < 44; x += 6) { const d = Math.hypot(x - 19, y - 28); g.fillStyle = d < 9 ? '#fff0c0' : d < 15 ? K2[2] : K2[R() * 7 | 0]; g.fillRect(x + 1, y + 1, 5, 5); } g.fillStyle = '#141018'; g.fillRect(21, 0, 2, 76); g.fillRect(0, 50, 44, 2); g.restore(); return pixTex(c); };
const sanctum = tx => buildRoom(tx, K({ rooms: [[-9, 9, -5, 5]], floor: 'check', seed: 731, H: 3.3, hush: .5, doors: [{ ...S_, at: -5.4, on: 5 }],
  props: [['stain', -4.6, -.6, 5.2, 4.0], ['stain', -4.3, -.3, 4.0, 3.0], ['rug', 4.0, -.9, 7.2, 3.6, [[94, 70, 54], [156, 122, 84]]], ['marble', 4.4, -2.4, 5.0, .8, .8, 1], ['candle', 2.6, -2.4, .92], ['candle', 4.4, -2.4, .92], ['candle', 6.2, -2.4, .92], ['openbook', 3.5, -2.35, .92], ['orb', 5.3, -2.4, .34, 0, { y: .92, emissive: .7 }], ['arch', 4.4, -5, 2.4], ['angel', 4.4, -4.3, 2.3], ['pillar', .6, -4.4], ['pillar', 8.2, -4.4], ['pillar', -8.3, 4.0],
    ['stela', -7.4, -3.0], ['stela', -7.6, 1.2], ['brazier', -1.6, -4.3], ['brazier', 8.2, 1.2], ['pew', 3.2, 3.4, 2.2], ['pew', 6.2, 3.4, 2.2], ['candela', -8.3, -4.2], ['candela', -.6, 3.9], ['candela', .4, 4.1], ['candela', 1.3, 3.8], ['torch', 1.9, -5], ['torch', 6.9, -5], ['chest', -6.9, -5, 1.0]],
  lights: [[-4.4, 2.9, -1.2, 5.5, 8, 0xffd8a8, true], [4.4, 1.9, -1.6, 8, 8, 0xffb468], [.6, 1.7, 3.2, 6, 6, 0xffa850], [8.0, 1.7, 1.0, 5, 6, 0xffa850]],
  extra(S, { stone, put, slab }) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.5), new THREE.MeshBasicMaterial({ map: glassTex(), transparent: true })); m.position.set(-4.4, 1.95, -4.96); S.add(m); put(stone, slab(1.9, .16, .3, -4.4, .56, -4.9, { s: 3 }), slab(.18, 1.7, .22, -5.26, .7, -4.92, { s: 3 }), slab(.18, 1.7, .22, -3.54, .7, -4.92, { s: 3 })); return {}; } }));
// 地窖：石頭地、一把靠著牆的木梯、裝著舊東西的箱子
const vault = tx => Object.assign(buildRoom(tx, K({ rooms: [[-9, 9, -4, 3.5]], floor: 'damp', seed: 741, cold: true, hush: .42, foot: false, stairs: [[-6.4, -4, 'up', 1.6]], chests: [[7.8, -2.9]],
  props: [['torch', -4.4, -4], ['torch', 3.0, -4], ['marble', -2.4, -3.4, 1.9, .7, .55, 1], ['marble', .6, -3.4, 1.9, .7, .55, 1], ['brazier', -8.1, -2.9], ['barrels', 5.4, -3.4], ['crates', 8.0, 1.6], ['barrel', 6.8, 2.4], ['crate', -8.2, 2.4, .9]], lights: [[-4.4, 2.1, -3.0, 6, 7, FIRE, true], [3.0, 2.1, -3.0, 6, 7, FIRE], [0, 2.6, 1.6, 3, 7, 0x90a8e8]],
  extra(S, { put, wood, slab }) { for (const s of [-.24, .24]) put(wood, slab(.08, 2.5, .08, 1.9 + s + 2.9, 0, -3.62, { s: 2, rx: -.12 })); for (let i = 0; i < 6; i++) put(wood, slab(.5, .06, .06, 4.8, .3 + i * .38, -3.60 - i * .045, { s: 2 })); return {}; } })), { lamp: 5 });

// ── 住在這裡的人
const say_ = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
const lineOf = g => ({ D_: (t, f = 'calm') => say(g.du, D, t, { face: f }), P_: (t, f = 'smile') => say(g.pa, P, t, { face: f }), A_: (t, f = 'calm') => say(g.al, A, t, { face: f }), C_: (t, f = 'calm') => say(g.cl, C, t, { face: f }), all: () => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible) });
function under(g) {
  const m = 'burrow', { D_, P_, C_, all } = lineOf(g), N = (w, x, z, d, t, o) => g.npc(m, w, x, z, d, t, o);
  N('und2', -9.6, -2.5, 'down', async a => { await say(a, '地下人', '有需要的東西，\n就挑挑看吧。'); if (!g.done.uwares && all()) { g.done.uwares = 1; await P_('彎刀長得彎彎的，\n看起來好奇怪，\n不過好像很厲害耶！', 'smile'); await P_('這個高恢復劑嘛……\n嗯～效果是很好，\n就是不好喝。', 'worry'); } await g.shop(['heal', 'heal2', 'magic', 'revive', 'long', 'scimitar', 'mystic', 'hide'], '地下人的攤子'); });
  N('man', -2.6, .4, 'right', async a => { const s = t => say(a, '恰克', t); await s('最近，\n不只水道裡的\n怪物變多了……'); await s('我在另一頭，\n看到幾個\n穿黑衣服的人。'); await s('他們身上\n有一股味道，\n嗆得人想吐。'); if (all() && !g.done.chuck) { g.done.chuck = 1; await C_('奇怪的味道……', 'worry'); await C_('我在皇宮裡\n也聞過那個味道。', 'worry'); await s('什麼？\n那些傢伙，\n已經跑進城裡了嗎？'); await C_('也許吧……', 'worry'); } });
  N('und1', 5.6, -2.4, 'down', say_('地下人', '這裡就像是\n犯人的樂園。\n可是啊，\n也不是每個人都壞。', '我是因為\n繳不出稅，\n才逃到這裡來的。', '窮，\n在上面也是一種罪。'));
  N('boy', .2, 2.7, 'right', async a => { const s = t => say(a, '憂夏林', t); await s('我第一次\n跟公主說話耶！'); if (!all()) return; await s('可不可以……\n跟我握手？'); await C_('好啊。', 'smile'); sfx('ok'); g.emote?.(a, 'note'); await s('嘿嘿，太好了！'); await s('我要三天不洗手！'); if (!g.done.shake) { g.done.shake = 1; await P_('髒死了啦！', 'grin'); } }, { wander: 1.0 });
  N('old', 4.6, 1.9, 'left', say_('拉優德', '以前，\n我是他們的王。\n現在嘛，\n只是個老頭子囉。', '真正的王，\n要知道自己\n什麼時候該退下來。', '……上面的人，\n好像一直學不會。'));
  if (g.done.jel) g.npc(m, 'jel', -12.6, -.4, 'down', async a => { const s = t => say(a, '捷萊特', t); await s('來啦。\n這裡沒什麼\n好招待的，隨便坐。'); if (all() && !g.done.jelt) { g.done.jelt = 1; await C_('你們的人，\n看起來都很信任你。', 'calm'); await s('信任？\n……大概是因為，\n我也沒別的地方可去。'); } await s('出口在水道的南邊。\n出去以後往北走，\n就是首都的西郊。'); });
  N('man', 11.8, .6, 'up', async a => {
    const s = t => say(a, '喬納丹', t); await s('幹嘛？\n別煩我。'); if (!g.done.jona) { if (await g.ask(['「可以跟你聊一下嗎？」', '「你也太沒禮貌了。」'], { cancel: false })) { return s('……哼。\n那你就別跟我說話。'); } g.done.jona = 1; await s('……嘖。\n那你說說看吧。'); }
    for (; ;) { const n = await g.ask(['為什麼住在這裡？', '捷萊特是什麼樣的人？', '你在這裡做什麼？', '我走了'], { title: '要問什麼？' }); if (n === 0) { await s('從很久以前開始，\n犯了罪的人\n就從這條水道逃出城。'); await s('可是啊，\n最後他們都會回來。'); await s('因為走到哪裡，\n都沒有一個地方\n比這下面更太平。'); } else if (n === 1) { await s('他是我們的王。\n這座首都，\n不管地上還是地下，\n沒有他不知道的事。'); if (all()) await C_('你們的王，\n是怎麼選出來的？', 'calm'); await s('捷萊特十五歲那年，\n跟上一任的王決鬥，\n贏了。'); await s('輸的人\n本來是要死的。\n可是他沒有動手。'); await s('……那個老頭子，\n到現在還住在這裡呢。\n他是個好王。'); if (all()) { await C_('好王……嗎。', 'worry'); await C_('真希望在地上，\n也能聽到這句話。', 'worry'); } } else if (n === 2) { await s('活下去。'); await s('除了這個，\n還有什麼\n非做不可的事嗎？'); } else return s('……再見。'); }
  });
}
// 大祭壇裡的里歐：只有背面和側面的圖（flip＝面向右）
export function leo(g, x, z, talk, side = 'left') {
  const m = g.sanctum, s = new Still(m.scene, g.courtImg, 144, side === 'up' ? 4 : 6, x, z, .60, { tall: 1.7, sw: 1.15, ground: m.height, flip: side === 'right' }); Object.assign(s, { npc: 'rio', map: m, dir: side, dir0: side, fixed: true, talk, home: [x, z], base: side === 'up' ? 4 : 6 }); s.idle = () => s.cell(s.base + ((performance.now() / 1000 + 1.3) % 3.2 > 1.7 ? 1 : 0), 0); s.sync = () => { }; s.face_ = d => { s.base = d === 'up' ? 4 : 6; s.mesh.scale.x = d === 'right' ? -1 : 1; }; (m.folk ||= []).push(s); return s;
}

const nd = (to, x, z, at, dir, o) => ({ to, on: h => h.z < z + .3 && Math.abs(h.x - x) < .62, at, dir, back: [x, z + 1.4], ...o });
// 國王放行以前，往賽比斯的兩條路上有騎士巡邏：看到人就追，跑得比主角慢，甩得掉
function patrol(g) {
  if (g.done.king) return; const hi = '站住！\n往南邊的路，\n現在不准通過！', cl = '是公主殿下！\n快點，\n別讓他們跑了！';
  for (const [x, z, path, foes] of [[-8.4, 12.6, [[-8.4, 12.6], [-2.6, 11.6]], ['knight', 'knight']], [6.6, 16.4, [[6.6, 16.4], [1.0, 16.2]], ['knight']], [25.6, 11.6, [[25.6, 11.6], [18.4, 13.6]], ['knight', 'knight']]]) g.guard('outfall', x, z, { path, foes, sees: 4.4, road: () => g.cl.mesh.visible ? cl : hi });
}
export const MAPS24 = {
  burrow: { build: burrow, title: '地下村', music: 'under', chests: [[15.8, -2.5, { gear: 'boots2', heal2: 1 }]], exits: [nd('drainn', 0, -4.5, [9.4, -2.2], 'down')], people: under, spots: g => [{ x: 13, z: -2.9, r: 1.2, use() { toast('鐵柵欄後面黑漆漆的，聽得到很遠的水聲。', 3); } }] },
  outfall: { build: outfall, title: '首都南邊的林子', music: 'forest', chests: [[-26.2, 11.6, { heal2: 3, money: 180 }], [27.6, 12.4, { gear: 'platina' }], [22.6, -2.0, { magic: 3 }]], signs: [[-.2, 1.9, '東：首都南門　　北：首都西郊、馬達里　　南：賽比斯、羅德索移', 1.6], [10.4, -2.0, '北：地下水道入口。注意——不是我們朋友的人，會永遠在裡面迷路。　地下人全體', 1.5]],
    herd: [[-9.6, 6.8, ['cap', 'bird', 'cap'], 4.6], [3.6, 7.6, ['pincer', 'pincer'], 4.6], [15.6, 6.4, ['pincer', 'worm', 'pincer'], 5], [-20.0, 8.6, ['beetle', 'cap'], 5], [-18.6, -8.4, ['worm', 'worm'], 4], [24.6, 8.6, ['pincer', 'pincer', 'pincer'], 5], [10.6, 14.8, ['beetle', 'pincer'], 5], [-5.4, 14.4, ['bird', 'bird', 'worm'], 5]],
    exits: [{ to: 'drains', on: h => h.z < -4.6 && Math.abs(h.x - MOUTH[0]) < 1.0, at: [17.2, 2.2], dir: 'left', back: [8, -3.0], id: 'hole', shut: async g => { if (g.done.jel) return true; toast('洞裡的鐵柵從裡面鎖著，推不開。', 3); await wait(.2); } }, { to: 'east', on: h => h.z < -17.2 && h.x < -12, at: [8.4, 14.2], dir: 'up', back: [-17.4, -15.4] }, { id: 'southgate', to: 'sgate', at: [-20, 3.1], dir: 'right', on: h => h.x > 28.8, back: [26.8, 4.2], shut: async g => { if (g.era > 41) return true; toast('首都南門關得緊緊的，城牆上站滿了騎士。', 3); await wait(.2); } }, { id: 'sebis', to: 'swest', at: [9.6, -19.8], dir: 'down', on: h => h.z > 17.4 && h.x < 14, back: [-1.0, 15.2] }, { to: 'sroad', at: [3, -28.4], dir: 'down', on: h => h.z > 19.4 && h.x > 14, back: [21, 17.0] }],
    people: patrol },
  corr: { build: corr, title: '', exits: [{ to: 'refect', on: h => h.x > 10.55 && Math.abs(h.z - .4) < .7, at: [-7.6, .4], dir: 'right', back: [9.2, .4] }, nd('sanctum', 2.6, -2, [-5.4, 3.0], 'up', { sound: 'lid', id: 'sanctum' }), nd('vault', -8.4, -2, [-6.4, -2.2], 'down', { id: 'vault' })], spots: () => [{ x: -1.8, z: -.6, r: 1.1, use() { toast('碑上的字磨得差不多了，只認得出「治療」兩個字。', 3); } }, { x: 9.7, z: -.6, r: 1.1, use() { toast('碑上刻著歷代院長的名字。最後一個是新刻的：克蕾米歐。', 3.4); } }] },
  sanctum: { build: sanctum, title: '大祭壇', exits: [{ to: 'corr', on: h => h.z > 4.6 && Math.abs(h.x + 5.4) < .85, at: [2.6, -.4], dir: 'down', back: [-5.4, 3.2], sound: 'lid' }] },
  vault: { build: vault, title: '修道院　地窖', music: 'under', chests: [[7.8, -2.9, { gear: 'robe2', heal2: 2 }]], exits: [nd('corr', -6.4, -4, [-8.4, -.6], 'down', { id: 'up' })] },
};
