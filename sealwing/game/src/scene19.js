// 第一章第十段：通行證。情節照原作（docs/story.md 第 29、30 段）：在馬達里聽說黑甲騎士穿過城牆進了首都；辦事處不發通行證；替貴族小姐拿水、找項鍊，換來一張；再請阿菲德照著畫一張；過了西門的吊橋，走進首都
import { say, wait, walk, turn, look, fade, close } from './director.js';
import { playMusic, sfx } from './audio.js';
import { NECK } from './road.js';
const D = '多倫', P = '派蒂亞';

export async function scene19(g) {
  const { du, pa } = g, all = (...a) => Promise.all(a), dS = (t, face) => say(du, D, t, { face }), pS = (t, face) => say(pa, P, t, { face });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }; g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); g.allOff(); g.wakeAll(); await fade(1, 0); await g.need('vale', 'yard', 'town'); g.clearFolk('yard', 'nave', 'refect', 'garden', 'inn', 'town'); const { vale, town } = g; du.plain = pa.plain = false; g.rest_();
  // ── 天亮了
  g.enter(vale); playMusic('forest', 1.4, true); set(du, -28.8, -1.0, 'left'); set(pa, -27.4, -.6, 'left'); look(-27.4, -.8); g.snap(); await fade(0, 1.6); await wait(.7); await dS('…………', 'stern'); await pS('不行啦，多倫。\n現在回去，\n會被他們發現的。', 'worry'); await pS('快點離開這裡吧……', 'worry'); await wait(.6); await dS('……那群人是誰，\n為什麼要找我……', 'stern'); await dS('我一定會查清楚。', 'stern'); turn(du, 'right'); await wait(.3); await dS('先去馬達里。', 'calm');
  const no = { vale: { yard: async () => { await pS('不可以回去啦！\n會被他們發現的！', 'worry'); } } }; const pass = async () => { const t = town.folk?.filter(a => a.gossip) || []; if (t.length < 2) { g.done.rumor = 1; return; } const [m1, m2] = t[0].gossip === 1 ? t : [t[1], t[0]], A = t2 => say(m1, '村民甲', t2), B = t2 => say(m2, '村民乙', t2); look(.6, -6); await all(walk(du, [.6, -7.4], 2.4), walk(pa, [1.6, -8.0], 2.4)); turn(du, 'down'); turn(pa, 'down');
    await A('真是的，\n太奇怪了。'); await B('怎麼啦？'); await A('昨天晚上，我到\n首都附近去了一趟，\n想看看城牆的夜景。'); await A('結果看到一群\n穿黑色鎧甲的人，\n往城牆那邊走。'); await A('一開始我也沒多想……\n可是他們，就像穿過空氣\n一樣，走進了城牆裡！\n然後往首都裡面消失了。'); await dS('……！！', 'stern'); await B('哈哈，你看到的\n是魔法師吧。'); await A('不是，不是啊！\n你也知道的，\n耶林的城牆上有結界，\n什麼魔法都會失效！'); await B('這麼說也對……\n那可真是怪了。'); await A('我以為見鬼了，\n躲到天亮才敢回來。'); await walk(du, [.7, -6.4], 3); await dS('你說那些人\n去了哪裡？', 'stern'); await A('咦？\n你、你是誰啊？'); await dS('快說！\n他們去了哪裡！', 'shout'); m1.dir = 'up'; m1.sync(0); await A('你……你幹嘛啊！\n不關我的事！\n就是首都啊！'); await B('真是個怪人！\n走吧走吧！'); await all(walk(m1, [[2.2, -4], [4.6, 1.2]], 3), walk(m2, [[-1.4, -4], [-5.2, 2.2]], 3), wait(.8)); g.done.rumor = 1; g.leaveNpc(m1); g.leaveNpc(m2);
    await dS('首都……', 'stern'); await pS('可是，我們沒有\n通行證耶。', 'worry'); await pS('辦事處在西邊，\n去問問看吧！', 'smile'); };
  const tip = () => { const d = g.done, b = g.party.bag; return !d.rumor ? '往東南走，去馬達里' : d.pass ? '帶著通行證，往東走到首都的西門' : b.pass0 > 0 ? '找阿菲德畫一張一樣的　　畫室在鎮上的東南邊' : b.neck > 0 ? '把項鍊還給旅館二樓的愛利西阿' : d.askneck ? '找愛利西阿的項鍊　　掉在馬達里往首都的路上' : d.water === 2 ? '把水拿上二樓' : d.water === 1 ? '跟旅館老闆要一杯水' : d.hint ? '去旅館二樓找貴族小姐' : d.refuse ? '跟門口那個人聊聊' : '去通行證辦事處　　鎮上的西邊'; };
  let at = 'vale'; g.tipNow = tip; for (; ;) {
    const q = await g.roamer({ hero: du, mate: pa, at, guard: no, tip: tip(), stop: (h, m) => m === 'town' && !g.done.rumor && h.z > -11.5 ? 'talk' : m === 'east' && g.party.bag.pass > 0 && h.x > 17.2 && Math.abs(h.z - .4) < 1.8 && 'gate' }); at = q.at; if (q.hit === 'gate') break; await pass();
  }
  // ── 過橋
  g.leave = null; g.tipNow = null; const { east } = g, gd = east.folk.find(a => a.npc === 'guard'); look(18.6, .2); await all(walk(du, [17.8, .3], 2.2), walk(pa, [16.8, .8], 2.2)); turn(du, 'right'); turn(pa, 'right'); await say(gd, '守衛', '請出示通行證。'); await wait(.5); sfx('item'); await wait(.7); await say(gd, '守衛', '…………'); await pS('（拜託拜託……\n不要看出來……）', 'worry'); await wait(.6); await say(gd, '守衛', '嗯。\n兩位，可以過去了。'); await pS('嘿嘿，謝謝！', 'grin'); await dS('……走了。', 'calm'); look(23, .2); await all(walk(du, [[22, .3], [28.6, .3]], 2.6), wait(.3).then(() => walk(pa, [[21, .7], [27.6, .6]], 2.6)), wait(2.4).then(() => fade(1, 1.2))); g.allOff();
}
export { NECK };
