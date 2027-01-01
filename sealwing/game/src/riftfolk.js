// 第六十五段以後：首都和皇宮的人換成新的話（堤利安過世、到處在找有屬性的人、地震的謠言），還有裂縫、鏡門、水晶這些東西的事件
import { say, toast, wait, turn } from './director.js';
import { sfx } from './audio.js';
const all = g => g.party.list.length > 4, once = (g, k) => !g.done[k] && (g.done[k] = 1), L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
const kit = g => { const T = (a, n) => (t, f = 'calm') => say(a, n, t, { face: f }); return { dS: T(g.du, '多倫'), pS: T(g.pa, '派蒂亞'), lS: T(g.al, '阿路思'), cS: T(g.cl, '克蕾亞'), fS: T(g.be, '菲奧林') }; };
// ── 回傳 true＝這張地圖已經擺好了
export function later(g, k) {
  if (g.era < 68) return false; const { dS, pS, lS, cS, fS } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), maid = (x, z, d, t, o) => N('maid', x, z, d, '侍女', t, o), call = g.era > 69, gone = g.era > 74;
  if (k === 'phall') { N('knight', -1.9, 4.9, 'down', '騎士', gone ? ['去山上的人，\n還沒有消息。\n……會回來的。'] : ['堤利安殿下的劍，\n我們收在\n王座旁邊。'], { fixed: true }); N('knight', 1.9, 4.9, 'down', '騎士', call ? ['樹的屬性\n最難找。\n整座城\n只有三個人。'] : ['那天晚上\n守在樓下的\n是我。\n……我什麼\n都沒聽見。'], { fixed: true }); maid(-6.4, 2.6, 'right', ['堤利安殿下\n也過世了……', '為什麼\n這個王家，\n老是遇到\n這種事呢？'], { wander: .7 }); return true; }
  if (k === 'den') { N('rio', -2.0, -.9, 'right', '里歐', call ? ['正在募集\n五種屬性的人。', '找到一個，\n就送一個到\n特利密亞山。'] : ['公主殿下。\n請您\n也要休息。'], { fixed: true }); N('buck', 2.7, -.5, 'left', '巴克', call ? ['準備好了，\n就跟我\n說一聲。'] : ['…………\n那一天，\n我再快一點\n就好了。'], { fixed: true }); return true; }
  if (k === 'pcor') { maid(-16.4, .8, 'right', ['大家\n都沒有精神。\n天氣\n也變得好怪。', '昨天晚上，\n牆上的盾牌\n自己掉下來了。'], { wander: .8 }); N('man', 5.2, .6, 'left', '傭人', call ? ['聽說在找\n屬性不一樣\n的人。\n找來\n要做什麼啊？'] : ['這塊地毯，\n我會\n一直洗下去。'], { wander: .8 }); maid(14.6, 1.0, 'left', ['大家都說，\n聖麗慈\n會整個\n塌下去。', '……我不敢問\n公主殿下\n是不是真的。'], { wander: .7 }); return true; }
  if (k === 'pup') { N('man', -4.4, .7, 'right', '傭人', ['黑暗騎士\n走過的地方，\n蠟燭\n全都滅了。'], { wander: .7 }); maid(13.6, .8, 'left', ['先王陛下、\n修米絲殿下、\n堤利安殿下……', '要打掃的\n空房間，\n又多了一間。']); return true; }
  if (k === 'plib2') { N('anni', -1.6, -.2, 'right', '安利克', ['您見過\n宜波特了？', '守護王家的\n火之神，\n就睡在\n這座宮殿\n底下呢。']); return true; }
  if (k === 'cap') {
    N('priest', -10.4, -8.3, 'down', '聖職者', ['地震停了以後，\n來教會的人\n更多了。'], { fixed: true }); N('jessica', -14.6, -7.9, 'right', '潔西卡', ['馬丁\n一直在找\n那天幫過他\n的人。', '他說\n想再當面\n道謝一次。']);
    N('elder', -8.2, -7.4, 'down', '市民', ['我們說\n耶林是善良的，\n因為他\n幫助人類。', '對巴宜來說，\n法莉亞\n才是善良的\n也說不定。']); N('clown', -10.6, 15.0, 'down', '小丑', ['地面在晃？\n那不是地震。\n是我\n跳舞跳得\n太用力了。', '……有人笑嗎？\n沒有啊。']);
    N('lina', 0, 3.75, 'down', '莉娜', ['從前從前，\n有四個巨人，\n扛著\n一整片大地。', '孩子們問：\n他們\n累了的話\n怎麼辦？'], { fixed: true }); N('kid', -1.2, 4.6, 'up', '小女孩', ['巨人累了，\n換我們\n扛就好啦。']); N('boy', .1, 5.3, 'up', '小男孩', ['我昨天\n在地上跳，\n地\n也跳了一下！']);
    N('girl', 8.8, 4.2, 'down', '長椅上的女孩', ['水池裡的水\n自己在晃。\n……又來了。']); N('man', -25.4, .2, 'right', '市民', ['那個晚上\n我真的看到\n英雄了！', '劍跟魔法\n都好厲害，\n把巴宜\n全打跑了。\n……他們\n到底是誰啊？'], { wander: 1 });
    N('wife', -20.6, 4.6, 'up', '市民', ['有人說，\n撐著聖麗慈的\n東西\n快要倒了。', '……那種話，\n我不想\n讓孩子聽到。'], { wander: 1 }); N('maid', 13.4, 1.8, 'left', '女僕', ['堤利安殿下\n小時候，\n常常一個人\n坐在這裡\n看噴泉。'], { wander: 1 }); N('elder', 27.4, 1.2, 'left', '老人', ['東邊的城門\n開了。\n走那邊，\n就到得了\n特利密亞山。']);
    N('mil', -35.0, .7, 'right', '市民團員', ['西邊\n由我們守著。', '……不管\n是誰倒下，\n這裡\n都不會倒。'], { fixed: true }); N('und1', 19.6, 3.2, 'left', '地下人', call ? ['捷萊特說，\n我們裡面\n也有屬性的人。', '我是火。\n你呢？'] : ['住在地底下\n的時候，\n也會晃。\n可是\n沒這麼大。'], { wander: 1 }); N('guard', 31.6, .2, 'down', '騎士', ['從這裡出去\n就是東邊的\n大路。\n北邊\n是特利密亞山。'], { fixed: true }); return true;
  }
  return false;
}

export const rift = (g, k) => { if (k === 'trim') return camp(g); if (k === 'khall') return hall(g); if (k === 'klong' && g.era > 76) g.clearFolk('klong'); };
// 大廳：水晶裡的移索德、倒在地上的騎士（兩個是巴克和捷萊特）。最後一欄是要不要左右翻過來
export const LIE = [['fallk1', -5.4, 2.5, 0], ['fallk2', -4.0, 3.9, 1], ['fallk1', 4.9, -.9, 1], ['fallk2', 8.9, 3.6, 0], ['fallk2', -9.6, .4, 0], ['fallk1', 9.6, .5, 1], ['fallk2', -8.8, 5.4, 1], ['fallk1', 4.4, 5.6, 0]];
const hall = g => { const m = g.khall; if (!m.isol) { const b = m.isol = g.beast(m, 'isol61', 0, -2.96); b.flip = false; b.mesh.onBeforeRender = () => { }; b.shadow && (b.shadow.visible = false); b.mesh.renderOrder = 3; b.sync?.(); } (m.lay ||= []).splice(0).forEach(q => { q.mesh.removeFromParent(); q.shadow.removeFromParent(); }); for (const [n, x, z, f] of LIE) { const q = g.figure(m, n, x, z, { tall: .62, sw: 1.6, flip: !!f }); g.stills.splice(g.stills.indexOf(q), 1); q.show(true); m.lay.push(q); } };
rift.view = g => toast('整片天空都在腳下。再往下看，首都的屋頂像撒在桌上的積木。', 3.2);
rift.rift = async g => { const { cS } = kit(g); if (g.era > 80 || g.done.back80) { toast('裂縫的另一邊，時間還停著。', 2.6); await wait(.2); return false; } if (g.era > 74) return true; toast('天空裂開一條縫，可是裡面是硬的，手伸不進去。', 3); sfx('throb'); await wait(.2); };
rift.glass = async g => { const { pS, fS, lS } = kit(g); toast('牆上嵌著六塊有顏色的玻璃。從左邊數過來：藍、白、橘、紅、黃、紫。', 4); if (once(g, 'glass')) { await wait(1.2); await pS('好漂亮……\n像彩虹\n一樣。', 'calm'); await fS('彩虹的顏色\n不會\n這樣排。\n……是她\n自己排的。'); } };
rift.core = async g => { const { pS, lS } = kit(g); toast('移索德閉著眼睛，一動也不動。水晶摸起來是溫的。', 3.2); if (once(g, 'core')) { await wait(1.0); await pS('看不見，\n也聽不見……\n一個人\n關在裡面，\n不知道\n要多久……', 'worry'); await lS('…………', 'worry'); } };
const camp = (g) => { const { cS } = kit(g); const N = (w, x, z, d, n, t, o) => g.npc('trim', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o);
  if (g.era < 73) { N('man', 6.2, 4.0, 'down', '採果子的人', ['這座山上\n結的果子，\n首都的人\n最愛吃了。', '以前啊，\n北邊的山頂\n還會\n挖到冰石呢。']); return; }
  const gone = g.era > 74; N('rio', -1.2, 1.9, 'down', '里歐', g.done.back80 ? async a => { const r = L('里歐', '公主殿下！\n您平安……！', '……巴克\n他們呢？'); if (once(g, 'rio80')) { turn(g.cl, 'left'); await r(a); await cS('…………\n等一切\n結束，\n我們\n去接他們\n回來。', 'worry'); await say(a, '里歐', '…………\n是。\n老臣\n會在這裡\n等著。'); } else await say(a, '里歐', '營火\n不會熄的。\n請您\n放心去吧。'); } : gone ? ['老臣\n就在這裡\n等各位回來。', '……不管\n要等多久。'] : ['老臣\n能做的，\n只有在這裡\n等了。'], { fixed: true }); N('knight', -4.0, 3.2, 'right', '騎士', gone ? ['我也想去。\n可是\n屬性不合……'] : ['有樹屬性的人\n太少了。\n只要找得到，\n小孩也要\n帶過去……\n幸好\n沒有走到\n那一步。']); N('guard', 3.0, 1.4, 'down', '騎士', ['能去的人\n不多。\n所以\n挑的都是\n最強的。']);
  if (!gone) { N('buck', .9, 1.7, 'down', '巴克', ['您放心。\n一定\n做得到。'], { fixed: true }); N('jel', -9.0, 2.2, 'right', '捷萊特', ['以前我們\n躲在地底下，\n現在\n要去\n別的次元了。\n……人生\n真奇怪啊。']); N('arch', 8.6, 6.2, 'left', '弓手', ['另一個次元\n也有風嗎？\n沒有風的話，\n箭會\n飛得\n比較直吧。']); } };
