// 第一章第七十三段：由害怕決定愛的命運。情節照原作（影片 25「告白」）：晚上的營火旁，派蒂亞問多倫卡莉蓮恩會不會死；樹林的另一邊，克蕾亞向阿路思提親
import { say, wait, walk, turn, look, fade, shake, tween, close } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { roam5 } from './scene32.js';
import { crew, scene } from './scene53.js';
import { DONE81 } from './scene81.js';
import { EARTH } from './mine.js';
import { night } from './scene54.js';
export async function scene82(g) {
  const c = await crew(g, 'thicket', 'lake'), { du, pa, al, cl, be, all, rest, dS, pS, lS, cS, fS } = c, { thicket: m, lake } = g; Object.assign(g.done, DONE81, { lake81: 1 });
  if (g.part < 2) {
  // ── 營火旁
  const day = night(m, 0x6c8cff, .62); await scene(g, m, [[pa, 1.4, .6, 'left'], [du, -1.0, .8, 'down']], [.2, .2], { clear: 'thicket', music: 'night', fresh: true, dark: true }); const F = camp(g, m, .2, 1.5), b = g.still(m, 'beggL', -3.6, .2, { tall: .8 }); await fade(0, 1.6); await wait(1.0); await pS('多倫。\n你睡了嗎？', 'calm'); await wait(.5); await dS('沒有。', 'calm'); await wait(.6); await pS('……卡莉蓮恩\n會\n怎麼樣？', 'worry'); await pS('會死嗎？', 'worry'); await wait(1.1); await dS('……這個嘛。', 'calm'); await pS('以前\n我一直覺得，\n她死掉\n最好。', 'worry'); await pS('可是\n最近\n我常常\n夢到她。\n夢裡面，\n她一個人\n坐著，\n什麼都\n沒做。', 'worry'); await wait(.8); turn(du, 'right'); await dS('……\n睡吧。', 'calm'); await pS('嗯。', 'calm'); await wait(.8); await fade(1, 1.1); F.out(); b.show(false);
  // ── 樹林的另一邊
  await scene(g, m, [[cl, .9, -3.6, 'up'], [al, -1.4, -2.0, 'right']], [-.1, -3.2], { dark: true, music: 'feather', fresh: true }); close(1.14); await fade(0, 1.4); await wait(.6); await walk(al, [-.7, -3.3], 1.4); turn(al, 'right'); await lS('公主。\n您\n找我？', 'calm'); await wait(.5); turn(cl, 'left'); await cS('阿路思。\n你還記得\n那一首嗎？', 'calm'); await cS('「恐懼決定\n愛的命運時，\n愛利歐思\n會把路\n打開。」', 'calm', { mode: 'poem' }); await lS('……是。\n我記得。', 'calm'); await wait(.6); await lS('您\n已經\n決定了\n什麼嗎？', 'worry'); await cS('嗯。', 'calm'); await wait(1.1); await cS('所有的事情\n結束以後……', 'calm'); await wait(.6); await cS('我要向你\n求婚，\n阿路思。', 'calm'); hush(true, .6); g.emote(al, '!'); await wait(1.0); await lS('公主……！\n這、\n這樣的話，\n我……', 'shock'); await cS('這就是\n我的決定。', 'stern'); hush(false); await cS('代表我的\n是恐懼。\n代表你的\n是愛。', 'calm'); await cS('由恐懼\n來決定\n愛的命運。\n……這樣，\n預言\n就實現了。', 'calm'); await wait(1.2); await lS('…………', 'worry'); await wait(.7); await cS('沒關係。\n你不用\n回答我。', 'worry'); await wait(.5); await cS('……對不起。', 'worry'); await wait(1.2); await lS('不……', 'calm'); await wait(.5); await lS('謝謝您，\n公主。', 'smile'); await wait(1.5); turn(cl, 'up'); await wait(1.2); await g.exp(3000); await fade(1, 1.5); close(1); day();
  }
  g.done.vow82 = 1;
  // ── 早上，往西卡拉
  await scene(g, lake, [[al, -11.6, 4.8, 'left'], [cl, -10.6, 5.2, 'left'], [du, -12.8, 5.3, 'left'], [pa, -9.8, 4.6, 'left'], [be, -9.2, 5.5, 'left']], [-11.4, 4.6], { folk: 'lake', music: 'forest', fresh: true }); await pS('嗯——！\n睡得好飽！', 'grin'); g.emote(al, '…'); g.emote(cl, '…'); await dS('你們兩個\n怎麼了？\n臉色\n好差。', 'calm'); await lS('沒、\n沒有。\n沒什麼。', 'tense'); await cS('走吧。\n西卡拉\n西南邊的山坡。\n那裡\n有土的柱子。', 'stern');
  await roam5(g, { hero: al, mate: rest, at: 'lake', tip: '去西卡拉　　從果樹園往西南邊走，找山坡上的十字　　（可以從首都坐馬車）', stop: (h, k) => k === 'earth' && Math.hypot(h.x - EARTH[0], h.z - EARTH[1]) < 4.6 && 'earth' });
}
// 營火：幾塊石頭、兩根木柴、火光
import * as THREE from 'three';
import { flame } from './cave.js';
import { slab } from './house.js';
export const camp = (g, m, x, z) => { const G = new THREE.Group(), y = m.height(x, z), s = new THREE.MeshStandardMaterial({ color: 0x6a6070, roughness: 1 }), w = new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = new THREE.Mesh(slab(.2, .15, .17, x + Math.cos(a) * .46, y - .02, z + Math.sin(a) * .36, { ry: a }), s); q.castShadow = true; G.add(q); } for (const r of [.5, -.6, 1.7]) G.add(new THREE.Mesh(slab(.72, .1, .11, x, y + .03, z, { ry: r }), w)); const f = flame(), l = new THREE.PointLight(0xff9a50, 15, 9, 1.5); l.position.set(x, y + .9, z + .3); G.add(l); f.position.set(x, y + .06, z + .02); f.scale.setScalar(1.15); G.add(f); m.scene.add(G); let on = true; (async () => { const t0 = performance.now(); while (on) { const t = (performance.now() - t0) / 1000; f.material.uniforms.time.value = t; l.intensity = 15 + 2 * Math.sin(t * 9) * Math.sin(t * 5.3); await wait(.016); } })(); return { out() { on = false; G.removeFromParent(); } }; };
