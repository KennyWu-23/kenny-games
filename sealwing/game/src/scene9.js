// 序章第九段：皇宮。情節和順序照原作（docs/story.md 第 16 段），台詞重寫。三個人的位置也照原作：克蕾亞坐在桌子後面，里歐和奧登巴克站在桌前，背對鏡頭
// 演出順序：奧登巴克問公主怎麼看預言 → 里歐插話，唸出解得開的那一段（跟石碑上刻的一字不差），講先王、教徒和兩個團覆滅的往事 → 克蕾亞問：為什麼從第二首開始？第一首應驗了嗎？→ 奧登巴克說，恐怕某個地方已經開始了。沒有玩家操作
import { say, wait, look, fade, tween, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { stage } from './dialog.js';
import { gown } from './faces.js';
const C = '克蕾亞', R = '里歐', O = '奧登巴克';

export async function scene9(g) {
  const { claire, rio, oden, study } = g, cS = (t, face, mode) => say(claire, C, t, { face, mode }), rS = (t, mode) => say(rio, R, t, { mode }), oS = (t, face, mode) => say(oden, O, t, { face, mode });
  const pose = (s, c, flip) => { s.pose = c; s.mesh.scale.x = flip ? -1 : 1; }, EYES = 0, SHUT = 2, BACK = 4, SIDE = 6, OBACK = 8, OSIDE = 10;                      // court.png 的格子。克蕾亞：睜眼、閉眼；里歐、奧登巴克：背對、側面朝左（flip＝朝右）
  gown(true); g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(2.6); for (const a of [...g.cast, g.hold, g.point, g.blade, g.ache, ...Object.values(g.lie)]) a.show(false); await fade(1, 0); g.enter(study); study.dim(0); stage.cast = [claire, rio, oden]; for (const s of stage.cast) s.show(true); pose(claire, EYES); pose(rio, BACK); pose(oden, OBACK);
  // ── 主教的問題
  const pan = (x0, x1, z, s) => tween(s, k => { const e = k * k * (3 - 2 * k); look(x0 + (x1 - x0) * e, z); }); look(4.6, -1.7); g.snap(); close(1); playMusic('court', .3, true); fade(0, 1.6); g.title('皇宮　書房'); await wait(.9); close(1.1, 4.2); await pan(4.6, 1.0, -1.7, 4.2); await wait(1.2);
  await cS('你說……預言嗎，主教？', 'calm'); await oS('是的。', 'calm'); await oS('從聖麗慈流傳出來的那些預言，\n不知公主殿下怎麼看？', 'calm'); await wait(.4); await cS('…………', 'calm');
  await cS('我說不上來。', 'calm'); await cS('愛利思娜的預言，盡是些古怪的句子。\n同一句話，可以有幾十種解釋。', 'calm'); await cS('我不是要否定聖麗慈的人\n對愛利思娜的信仰……', 'calm'); await cS('只是我不明白，\n她究竟想透過預言告訴我們什麼。', 'worry'); await wait(.3); await cS('不過，主教。\n你為什麼突然問起這個？', 'calm');
  await oS('…………', 'calm'); await oS('我只是在想，要是能早一步\n解開預言的祕密……', 'calm'); await oS('聖麗慈的每一座修道院、每一間教堂，\n為什麼都要抄錄她的預言？', 'calm'); await oS('很久以前封印了卡莉蓮恩的愛利思娜，\n又為什麼要留下這些話，\n讓我們有機會改變未來呢？', 'sly');
  pose(claire, SHUT); await wait(.7); await cS('也許……', 'worry'); pose(claire, EYES); await cS('也許，我們只是一群\n看不見未來的愚人罷了。', 'calm'); await oS('這一點，我也有同感。', 'sly'); await wait(.5);
  // ── 里歐：解得開的只有這一段
  pose(rio, SIDE, true); await wait(.5); await rS('兩位聊得真有意思。\n要是想知道，老朽倒是可以說上幾句。'); pose(oden, OSIDE); await wait(.6); pose(rio, BACK); look(.5, -1.8); close(1.26, 3.2); await wait(.7);
  sfx('gust'); tween(1.3, k => study.dim(k)); await rS('七王逝去，\n月亮失去光彩之時，\n幸福的賣藝人\n喚醒了黑暗。', 'poem'); await rS('光明失去光彩，\n獅子失去頭顱。', 'poem'); tween(1.8, k => study.dim(1 - k)); await wait(.5); await rS('那篇預言流傳到今天，\n解得開的，也只有這一段。'); await wait(.4);
  await cS('第七位王……\n…………', 'worry'); await cS('你說的是……父王，對嗎？', 'worry'); await wait(.4); await rS('是。'); pose(claire, SHUT); await wait(.5);
  // ── 當年的事
  await rS('克萊曼慈陛下病倒的那段日子，\n法莉亞的教徒到處作亂。'); await rS('在他們手裡，\n卡莉蓮恩的幼蟲正一天天長大。'); await rS('誰都知道，背後撐腰的\n是修曼特爵。'); await rS('修曼特一族，混著巴宜的血。\n禍根，就是從那血脈發作的。'); pose(claire, EYES);
  await rS('他們不拜愛利歐思，改拜法莉亞，\n還說這樣才能掃除世上的邪惡。'); await rS('愛利歐思的魔法師團，\n和聖麗慈的騎士團得知以後，\n就往教徒藏身的地方去了。'); await rS('付出很大的代價，\n總算攻破了他們的中心……'); await rS('可是，幼蟲早就\n被狂信徒救走了。'); await rS('當年發現那些教徒\n帶著幼蟲逃走的地方，\n就在現在的羅德索移一帶。'); await wait(.4);
  await cS('我知道。', 'calm'); await cS('……他們就是在那裡，\n全軍覆沒的。', 'worry'); await wait(.5); await rS('「光明失去光彩」，說的是\n愛利歐思魔法師團的覆滅。'); await rS('「獅子失去頭顱」，說的是\n獅子騎士團的覆滅。'); await wait(.3); await rS('如今，正是預言到來的時候。'); await wait(1.0);
  // ── 第一首
  close(1.14, 3); look(.8, -1.7); await cS('…………', 'calm'); await cS('可是……為什麼\n是從第二首開始的呢？', 'worry'); pose(oden, OBACK); await wait(.4); await cS('主教。第一首應驗了嗎？\n那首詩，又是什麼意思？', 'calm'); await wait(.5); await oS('…………', 'calm'); await oS('我也很想回答殿下。\n只可惜，我也不知道。', 'calm'); await wait(.3); await oS('不過，那首詩說的……\n恐怕是在某個地方，\n已經開始了的事。', 'sly'); await wait(1.1);
  await cS('……主教說的，\n也許是對的。', 'worry'); pose(claire, SHUT); await wait(.6); await oS('…………', 'sly'); tween(2.2, k => study.dim(k * .8)); await wait(.5); await fade(1, 1.8); for (const s of stage.cast) s.show(false); stage.cast = g.cast; close(1); study.dim(0); await wait(.4);
  gown(false);
}
