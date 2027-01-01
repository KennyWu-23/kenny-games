// 第一章第八十七段：不開始，就不會結束。情節照原作（影片 28 最後）：黑白的木屋，賽琳問年老的愛利思娜滿不滿意；整首預言從頭捲到尾；一片翅膀
import { say, wait, walk, turn, look, fade, tween, close, view } from './director.js';
import { playMusic, sfx, hush } from './audio.js';
import { crew, scene } from './scene53.js';
import { DONE95 } from './scene95.js';
import { ALL9 } from './scene59.js';
import { roll } from './roll.js';
import { wings, feathers } from './plume.js';
// 片尾名單
const CAST = [['多倫', '憤怒'], ['派蒂亞', '喜樂'], ['阿路思', '愛'], ['克蕾亞', '恐懼'], ['菲奧林', '悲傷']];
export async function scene96(g) {
  const c = await crew(g, 'sserin', 'darkw'), { sserin: s, darkw: dk } = g; Object.assign(g.done, DONE95, { friend95: 1 });
  if (g.part < 2) {
  // ── 賽琳的家，黑白的
  s.filled = null; g.clearFolk('sserin'); const se = g.npc('sserin', 'serin', -.2, -.3, 'right', null, { fixed: true, thin: true }), ol = g.npc('sserin', 'olde', 1.7, -.2, 'left', null, { fixed: true, thin: true }), sS = t => say(se, '賽琳', t, { face: 'calm' }), eS = t => say(ol, '愛利思娜', t, { face: 'old' }); await scene(g, s, [], [.8, -.5], { music: 'feather', fresh: true, dark: true }); se.show(true); ol.show(true); view.gray = 1; close(1.1); g.snap(); await fade(0, 2.0); await wait(1.4); await sS('妳滿意\n這個結果嗎？'); await wait(.9); await eS('這是\n我想得到的，\n最好的\n結果了。'); await wait(1.2); await sS('愛利思娜。'); await eS('什麼事？'); await sS('再回答我\n一個問題。'); await wait(.4); await sS('妳以前\n用過的那個名字，\n阿思達羅德。\n那是什麼\n意思？'); await wait(1.3); await eS('……\n聽說是，\n人的\n兩面。'); await wait(.5); await eS('守護\n一個國家的人，\n手裡同時\n握著\n善和惡。'); await eS('那就叫做\n「平衡」。'); await wait(1.6); turn(se, 'up'); await wait(1.8);
  // ── 整首預言
  playMusic('chant', 1.6, true); const P = ALL9.flatMap(t => [...t.split('\n'), '']); await roll([{ h: '愛利思娜的預言' }, '', ...P, '四個海，四個大陸', '四座山，四個湖', '四枝樹，四塊岩石', '四個方向，四個標誌', '', '走到這首詩盡頭的人', '會給卡莉蓮恩新的生命', '繼承她的人，就在他們之中', '', '', '', '可是這首詩', '', '不開始，就不會結束。'], { hold: 4.2, speed: 52 }); await fade(1, 1.6); view.gray = 0; g.leaveNpc(se); g.leaveNpc(ol); close(1);
  }
  // ── 片尾
  playMusic('ending', 1.2, true); g.allOff(); g.enter(dk); look(0, -1.2); g.snap(); const F = feathers(dk, { box: [-8, 8, -3.4, 2.6], top: 6.4, n: 22, size: .32, stay: false, glow: .34 }); await fade(0, 1.6); await roll([{ h: '封翼之詩' }, { s: 'SEALWING' }, '', '', ...CAST.flatMap(([n, v]) => [n, { s: v }, '']), '', { s: '還有' }, '修米絲　　捷萊特　　巴克　　里歐', '貝加路思　　堤利安　　賽琳', '哈西德　　虎克瑪', '艾斯波', '', '佩莉亞', '', '', { s: '改編自' }, '《封印物語》　Seal，2000', '', { s: '這是玩家為了自己重新做的遊戲，不是官方作品' }, '', '', { s: '音樂' }, '全部的曲子，都是為這個遊戲重新寫的', '', '', { s: '獻給' }, '小時候，坐在螢幕前面的那個人', '', '', '', '謝謝你陪他們走到這裡。'], { dim: .3, hold: 3.2, speed: 56 });
  // ── 一片翅膀
  await fade(1, 1.4); sfx('lid'); await wait(1.2); F.out(); const W = wings(dk, 1.15, .7, -.4, { s: 3.7, tint: 0xc4cbe2 }); W.q[1].visible = false; W.open(1); W.fade(1); look(0, -1.0); g.snap(); await fade(0, 2.4); await wait(.8); g.over = true; g.save(85); g.part = 1;
}
