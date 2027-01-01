// 第一章第八十一段：守約。情節照原作（影片 28）：洞口外面，派蒂亞忽然停下來；哈西德說「就是會變成這樣」；阿路思讓佩莉亞進到自己的身體裡
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { burst } from './fx.js';
import { put } from './scene34.js';
import { crew, scene } from './scene53.js';
import { lay } from './scene65.js';
import { DONE89, curl } from './scene89.js';
import { CURL } from './mine.js';
export const DONE90 = { ...DONE89, duel89: 1 };
export async function scene90(g) {
  const c = await crew(g, 'minez', 'mineway'), { du, pa, al, cl, dS, pS, lS, cS } = c, { minez: m, mineway: w } = g, [x, z] = CURL; Object.assign(g.done, DONE90);
  // ── 洞口外面
  await scene(g, w, [[pa, -.6, 1.6, 'down'], [cl, .9, 2.2, 'down']], [.1, .6], { clear: 'mineway', music: 'feather', fresh: true, dark: true }); w.mood('day'); await fade(0, 1.3); await Promise.all([walk(pa, [-.6, 3.4], 2.6), walk(cl, [.9, 3.9], 2.6)]); await cS('出來了……\n這裡\n應該安全了。', 'calm'); await wait(.5); g.emote(pa, '!'); await wait(.6); turn(pa, 'up'); await pS('……多倫？', 'shock'); await wait(.5); turn(cl, 'left'); await cS('派蒂亞？\n妳怎麼了？', 'worry'); await pS('多倫……\n不可以……', 'shock'); await walk(pa, [-.4, 1.4], 4.4); await pS('不可以！\n多倫！！', 'shout'); await wait(.6); await fade(1, 1.0);
  // ── 礦坑最深處：哈西德
  const ha = g.npc('minez', 'hasi', -3.6, .9, 'right', null, { fixed: true, thin: true }), hS = t => say(ha, '哈西德', t); await scene(g, m, [[al, .35, -.1, 'left']], [.4, -.4], { music: null, dark: true, zoom: 1.2 }); ha.show(true); const K = curl(g, m), L = g.still(m, 'doulunL', -.6, -.3); hush(true, .1); g.tremor = .12; await fade(0, 1.5); await wait(1.0); await hS('就是會\n變成這樣。'); g.emote(al, '!'); hush(false); playMusic('omen', .5, true); await hS('虎克瑪\n說得對。\n人，\n就只是\n這樣而已。'); await hS('把未來\n定下來的，\n從來\n不是預言。\n是你們自己\n願意\n往那裡走。'); await wait(.4); await hS('我們\n再怎麼希望，\n你們還是會\n用自己的意志，\n選擇滅亡。'); await wait(1.0); await lS('…………', 'worry'); await wait(.9); turn(al, 'right'); look(1.9, -1.0); await wait(.8); playMusic('white', 1.2, true); await walk(al, [[1.2, -.6], [1.75, -1.15]], 1.3); al.show(false); const k = g.figure(m, 'alusK', 1.85, -1.15, { tall: 1.1, sw: 1.1 }), A = { x: 1.85, z: -1.15, tall: 1.15, mesh: k.mesh }, kS = (t, f) => say(A, '阿路思', t, { face: f }); await wait(1.3); await kS('佩莉亞。', 'calm'); await wait(.4); await kS('對不起。\n這麼久，\n我都\n沒有\n遵守約定。', 'worry'); await wait(1.0); g.emote(ha, '?'); await hS('……你\n要做什麼？'); await wait(.6); await kS('現在……', 'calm'); await wait(.5); await kS('進到我的\n身體裡\n來吧。', 'smile'); await wait(.7); sfx('aura'); for (let i = 0; i < 26; i++) { const q = i / 25, a = i * .8; burst(m.air, x - .2 - 1.2 * q, .25 + Math.sin(q * 3.14) * .9, z + .5 + Math.sin(a) * .25, { n: 3, v: .25, up: .5, g: -.3, size: .11 + .05 * q, life: .9, color: [0xffffff, 0xd8ccff], glow: 5 }); await wait(.045); } await fade(1, 1.6, '#ffffff'); K.out(); g.leaveNpc(ha); g.done.vow90 = 1; await wait(.9); g.tremor = 0;
}
