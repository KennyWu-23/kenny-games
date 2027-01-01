// 首都被攻擊的那天，和之後：門後面不肯開門的人、躲在教會的人、打完以後回到街上的人；皇宮裡的傭人、圖書館二樓的安利克、地牢最裡面的火之神。照原作影片 11 的內容重寫
// g.done：ekey 拿到地下室的鑰匙、seal11 里歐給的家徽、phoenix 打贏火之神、pope 里歐說過預言的事（這樣才會有後面的對話）
import { later } from './riftfolk.js';
import * as THREE from 'three';
import { say, toast, wait, fade, turn, look, walk, close, shake, tween } from './director.js';
import { playMusic, sfx } from './audio.js';
import { burst } from './fx.js';
import { N_ } from './scene28.js';
import { siegeOf, PIT } from './siege.js'; import { driver } from './moorfolk.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', C = '克蕾亞', B = '貝加路思';
const L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); }, once = (g, k) => !g.done[k] && (g.done[k] = 1);
const kit = g => { const T = (a, n) => (t, face = 'calm', o) => say(a, n, t, { face, ...o }); return { dS: T(g.du, D), pS: T(g.pa, P), lS: T(g.al, A), cS: T(g.cl, C), bS: T(g.be, B), all: () => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible) }; };

// ── 被攻擊的那天：每一扇門都從裡面頂住
const BEHIND = { mhall: ['魔法師的聲音', '結界不見了……\n三百年的結界\n不見了……！'], kclub: ['裡面的聲音', '沒有人在！\n騎士都不在！\n……去找別人！'], magics: ['莎拉的聲音', '查思！\n都什麼時候了\n你還睡！\n快起來把門頂住！'], tavern: ['旅館老闆的聲音', '客滿了！\n今天不做生意！'], fran: ['侍女的聲音', '請小聲一點……\n老爺他\n什麼都不知道。'], eri: ['艾里波的聲音', '經過七個王，\n月亮失去光彩……\n原來、\n原來是這個意思！'], depot: ['裡面的聲音', '噓——！\n別敲了，\n會把牠們引來！'], home1: ['小孩的聲音', '媽媽，\n巴宜真的\n進來了嗎？'], arms: ['防具店主人的聲音', '鎧甲？\n鎧甲我自己\n穿在身上了！'], blades: ['武器店主人的聲音', '要劍的話\n門口自己拿！\n別叫我開門！'], duo: ['裡面的聲音', '……是誰說\n有城牆在\n就沒事的啊。'], black: ['門後的聲音', '今天不對暗號。\n今天\n誰來都不開。'] };
export const barred = (k, D7) => async g => { const [n, t] = BEHIND[k], [x, z] = D7[k]; await say({ x, z, tall: 1.7, mesh: { position: { y: 0 }, visible: true } }, n, t); };
export const inSiege = g => siegeOf(g) === 1;
export async function gate11(g) { const { cS, lS } = kit(g); if (g.era < 36) { await cS('不行。\n修米絲\n還在裡面……！', 'stern'); return; } await cS('城裡的人\n還沒有救完。\n……現在\n不能走。', 'stern'); await lS('是！', 'tense'); }

// ── 街上。被攻擊時沒有人，只有教會還開著；打完以後大家慢慢回來
export function street11(g) { if (later(g, 'cap')) { g.capGate = async g => true; if (!g.capDoor) g.capDoor = async () => { }; driver(g, 'cap'); return; }
  const { dS, pS, lS, cS, bS, all } = kit(g), N = (w, x, z, d, n, t, o) => g.npc('cap', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o); if (!g.capDoor) g.capDoor = async () => { };
  if (inSiege(g)) { g.capGate = gate11; N('priest', -11.0, -8.4, 'down', '聖職者', ['這裡是教會！\n快進去躲一躲，\n門是開著的！', '裡面有藥，\n也可以\n歇一口氣。'], { fixed: true }); return; }
  g.capGate = async g => true; driver(g, 'cap');
  N('priest', -10.4, -8.3, 'down', '聖職者', ['昨天晚上，\n整座城的人\n都在教會裡祈禱。', '連平常\n從來不捐錢的人\n也來了。'], { fixed: true });
  N('elder', -8.2, -7.4, 'down', '市民', async a => { const s = t => say(a, '市民', t); await s('三百年來，\n沒有一隻巴宜\n穿得過這道牆。'); await s('……上個月\n我還跟人家\n這樣講呢。'); });
  N('clown', -10.6, 15.0, 'down', '小丑', ['箱子還在，\n我也還在。\n嘿嘿。', '今天\n沒有人笑得出來。\n可是明天\n一定會有的。']);
  N('lina', 0, 3.75, 'down', '莉娜', async a => { const s = t => say(a, '莉娜', t); await s('孩子們說，\n今天不想聽\n打仗的故事。'); await s('所以，\n我講了\n種樹的故事。'); }, { fixed: true });
  N('kid', -1.2, 4.6, 'up', '小女孩', ['提佩蕾特\n種了好多好多樹。\n樹長大了，\n鳥就來了。']); N('boy', .1, 5.3, 'up', '小男孩', ['我以前最喜歡\n打仗的那一段。\n……現在\n不喜歡了。']);
  N('girl', 8.8, 4.2, 'down', '長椅上的女孩', ['要是早一點\n知道會這樣，\n我就……', '……我又能\n怎麼樣呢？']);
  N('man', -25.4, .2, 'right', '市民', ['奧本夏瑪？\n巴宜一來，\n他就不見了。', '他手下的騎士\n跑得更快。'], { wander: 1 });
  N('wife', -20.6, 4.6, 'up', '市民', ['我們搬進來，\n就是因為\n這裡安全。', '……現在\n哪裡還有\n安全的地方呢？'], { wander: 1 });
  N('maid', 13.4, 1.8, 'left', '女僕', async a => { const s = t => say(a, '女僕', t); await s('修米絲陛下……\n才當了\n沒多久的國王。'); await s('他那麼小，\n一定很害怕吧。'); if (all() && once(g, 'maid11')) { g.emote(g.cl, '…'); await wait(.9); await cS('…………\n……他很勇敢。', 'worry'); } }, { wander: 1 });
  N('elder', 27.4, 1.2, 'left', '老人', ['我不怕死。\n我怕的是，\n這麼大一座城，\n只靠一道牆。']);
  N('mil', -35.0, .7, 'right', '市民團員', async a => { const s = t => say(a, '市民團員', t); await s('西門\n由我們守著。\n要出去\n請自便。'); if (all() && once(g, 'mil11')) { turn(a, 'right'); await s('……多倫。\n孫叫我們\n別跟你說話。'); await dS('那就別說。', 'calm'); } }, { fixed: true }); N('mil2', -35.0, 4.2, 'right', '市民團員', ['結界沒了，\n就用人來守。', '我們準備\n這一天，\n準備了好幾年。'], { fixed: true });
  N('und1', 19.6, 3.2, 'left', '地下人', ['以前我們\n只能待在\n地底下。', '捷萊特說，\n現在可以\n走上來了。'], { wander: 1 }); N('jessica', -14.6, -7.9, 'right', '潔西卡', ['馬丁他\n把教會的門\n頂了一整夜。', '那些錢……\n算了，\n不用還了。']);
}
// ── 屋子裡：要換掉的幾間（其他的照舊）。回傳 true＝這張地圖已經擺好了
export function rooms11(g, k) {
  if (g.era < 34) return false; const { dS, pS, lS, cS, all } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), war = inSiege(g);
  if (k === 'pday') { if (!war) { N('knight', -1.7, -5.4, 'down', '騎士', ['女王陛下！\n……啊，不。\n公主殿下。\n請進。'], { fixed: true }); N('knight', 1.7, -5.4, 'down', '騎士', async a => { await say(a, '騎士', '我們回來晚了……\n非常抱歉。'); if (all() && once(g, 'late11')) await dS('晚得剛剛好。', 'annoyed'); }, { fixed: true }); N('maid', 9.6, 6.4, 'left', '女僕', ['水池裡的水，\n昨天還是紅的。\n……今天\n已經清了。'], { wander: .8 }); } return true; }
  if (k === 'chap' && war) {
    N('priest', .2, -3.6, 'down', '加里歐斯', async a => { const s = t => say(a, '加里歐斯', t); await s('你們是……\n從外面\n進來的？'); await s('先坐下。\n傷口\n處理一下。'); await fade(1, .6); g.rest_(); sfx('heal'); await wait(.9); await fade(0, .7); toast('HP、AP 都恢復了。'); await s('願愛利歐思\n……不。\n願你們的劍，\n保佑你們。'); }, { fixed: true });
    N('monk', -.6, 4.6, 'down', '馬丁', ['這扇門\n我來頂！\n師姊，\n妳到後面去！']); N('jessica', 1.5, 3.4, 'left', '潔西卡', ['笨蛋，\n你一個人\n頂得住嗎！']); N('wife', -3.4, .7, 'right', '市民', ['住在城裡\n絕對安全……\n大家不是\n都這樣說嗎？']); N('elder', 3.2, 1.4, 'left', '老人', ['結界\n不是昨天\n才壞的。', '這幾年，\n牆上的光\n一年比一年暗。\n……沒有人\n肯聽我說。']); N('kid', -2.8, 2.6, 'right', '小女孩', ['姊姊，\n巴宜\n長什麼樣子？', '……我看到了。\n跟故事裡\n不一樣。']); N('boy', 3.4, 3.2, 'left', '小男孩', ['等我長大，\n我要當\n市民團的人！']); N('maid', -5.2, -2.6, 'down', '侍女', ['宮裡的騎士\n一個一個\n都跑了。', '只有陛下\n還坐在\n王座上……']); return true; }
  if (war) return true;
  if (k === 'tavern') { N('keeper', -3.4, -3.4, 'down', '旅館老闆', async a => { await say(a, '旅館老闆', '是各位救了\n這座城吧？\n今天不收錢。'); if (await g.ask(['休息一下', '不用了'])) return; await fade(1, .7); g.rest_(); sfx('heal'); await wait(1); await fade(0, .8); }); N('rosa', 1.0, -1.4, 'right', '羅詹尼', async a => { const s = t => say(a, '羅詹尼', t); await s('先王過世了，\n修米絲陛下\n也過世了。'); await s('接下來，\n大家都在看\n公主殿下呢。'); if (all() && once(g, 'rosa11')) { await cS('…………', 'worry'); await s('哎呀。\n……我是不是\n認錯人了？'); } }); N('man', -6.6, 1.6, 'right', '市民', ['我不相信國王，\n可是我相信城牆。', '……我現在\n要相信什麼啊？']); N('elder', 3.8, .8, 'left', '市民', ['市民團\n從森林裡\n跑出來的時候，\n我還以為\n在作夢。']); return true; }
  if (k === 'duo') { N('wife', .4, 1.7, 'up', '市民', ['有城牆在，\n誰進得來啊……\n是我說的。', '對不起。\n住在外面的人，\n每天都是\n這樣過的吧。']); return true; }
  if (k === 'kclub') { const K = (x, z, d, n, t) => N('knight', x, z, d, n, t, { fixed: true }); K(-15.6, .5, 'right', '騎士', ['跑掉的人，\n都不敢\n回來這裡。']); K(-8.7, .9, 'left', '拉宜奧娜', async a => { const s = t => say(a, '拉宜奧娜', t); await s('公主殿下……\n您真的\n還活著。'); if (all() && once(g, 'lai11')) { await cS('嗯。\n我回來了。', 'smile'); await s('那天晚上，\n我沒有\n拔劍攔住他們。'); await s('您罵我吧。'); await wait(.5); await cS('……下一次，\n站在我前面。', 'calm'); await s('……是！'); } }); K(3.2, -.4, 'down', '騎士', ['昨天\n站著沒跑的，\n只有六個人。', '……我是\n第七個回來的。']); return true; }
  return false;
}

// ── 皇宮裡的人（打完以後）
export function palace11(g, k) {
  if (g.era < 39 || later(g, k)) return; const { dS, pS, lS, cS, bS, all } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), maid = (x, z, d, t, o) => N('maid', x, z, d, '侍女', t, o);
  if (k === 'phall') { N('knight', -1.9, 4.9, 'down', '騎士', ['殿下的房間\n在二樓。\n……那張王座，\n還是空的。'], { fixed: true }); N('knight', 1.9, 4.9, 'down', '騎士', ['從今天起，\n我們不會再\n離開這裡一步。'], { fixed: true }); maid(-6.4, 2.6, 'right', ['地毯怎麼洗，\n都洗不乾淨……\n就是那一塊。'], { wander: .7 }); }
  if (k === 'den') { N('rio', -2.0, -.9, 'right', '里歐', g.done.pope ? ['馬克斯\n以前管的文件，\n比這整間書房\n還要多。', '路上小心，\n公主殿下。'] : ['…………'], { fixed: true }); N('buck', 2.7, -.5, 'left', '巴克', g.done.pope ? ['首都交給我們。\n請您放心。', '……城牆\n可以再蓋。\n人\n也會回來的。'] : ['…………'], { fixed: true }); }
  if (k === 'pcor') { maid(-16.4, .8, 'right', ['里歐大人\n從早上\n就一直待在\n最裡面的書房。'], { wander: .8 }); N('man', 5.2, .6, 'left', '傭人', ['城牆塌下來也好，\n誰當國王也好，\n跟我們\n都沒有關係。', '碗盤\n還是一樣多啊。'], { wander: .8 }); N('man', 14.6, 1.0, 'left', '傭人', ['這種話\n有點不好意思……', '要是巴宜\n沒有闖進來，\n宮裡早晚會變成\n貴族的大本營。\n那可比巴宜\n可怕多了。']); }
  if (k === 'den2') maid(-2.4, 1.6, 'right', ['馬克斯先生啊？\n他脾氣不壞，\n只是不喜歡見人。', '所以\n離開了皇宮，\n一個人住在\n附近的村子裡。'], { wander: .6 });
  if (k === 'plib') maid(-4.6, 2.4, 'down', async a => { for (const s of g.done.ekey ? ['安利克先生\n終於睡著了。\n他好幾天\n沒有闔眼呢。'] : ['安利克先生\n在圖書館二樓，\n說要找\n公主殿下呢。']) await say(a, '侍女', s); }, { wander: .8 });
  if (k === 'pup') { N('man', -4.4, .7, 'right', '傭人', ['修米絲殿下的事，\n真的很遺憾。', '……不過，\n他不適合\n當國王啊。'], { wander: .7 }); maid(13.6, .8, 'left', ['先王陛下的房間，\n我們還是\n每天打掃。']); }
  if (k === 'plib2') N('anni', -1.6, -.2, 'right', '安利克', async a => {
    const s = t => say(a, '安利克', t); if (g.done.ekey) return s('請用那把鑰匙，\n打開地牢\n最裡面的門。\n那是先王陛下\n留給您的。'); if (!all()) return s('…………'); g.done.ekey = 1; look(a.x + 1.6, a.z); turn(a, 'right'); const P = [[g.cl, -.4, -.1], [g.al, .7, -.6], [g.du, 1.5, .2], [g.pa, 2.3, -.5], [g.be, 3.1, .2]]; await Promise.all(P.map(([q, x, z]) => walk(q, [x, z], 2.6))); for (const [q] of P) turn(q, 'left'); await s('公主殿下！\n……真的\n很高興\n再見到您。'); await cS('好久不見了，\n安利克。\n我也很高興。', 'smile'); await s('您不會\n比我更高興的。'); await s('我每天晚上\n都睡不著……\n就怕不能完成\n先王的命令。'); await cS('父王的命令？\n……什麼意思？', 'calm'); await s('有一樣東西，\n要交給您。'); await s('先王陛下說過——\n「城牆倒下以後，\n把這把鑰匙\n交給三個孩子裡\n還留在城裡的\n那一個。」'); await s('我一直以為，\n會是提利安殿下。\n可是……\n留下來的是您，\n真是太好了。'); await wait(.5); await cS('…………\n那麼，父王早就\n知道了。', 'shock'); await cS('城牆的結界\n快要壞了……', 'worry'); await s('我什麼\n都不知道。\n請您收下。'); g.gift({ ekey: 1 }); await wait(1.0); await s('地牢最裡面，\n有一扇門\n打不開。\n鑰匙\n就是開那扇門的。'); await cS('那裡面\n有什麼？', 'calm'); await s('該交給您的，\n都交給您了。\n……那麼，\n請恕我失陪。'); await wait(.3); g.emote(g.du, '…'); await dS('留給\n「留下來的那一個」\n……啊。', 'calm'); });
}
// ── 地牢：關著跑掉的騎士
export const cells11 = (g, n) => g.era < 39 ? null : n ? [['犯人', '我是奧本夏瑪大人\n那一隊的。\n……我承認，\n我跑了。'], ['犯人', '可是那扇門\n後面的東西，\n比巴宜還可怕。\n半夜\n會有笑聲……']] : [['犯人', '守著這裡的人\n全都跑了，\n鑰匙也帶走了。'], ['犯人', '幸好鐵欄杆\n巴宜也咬不開。\n……真是諷刺。']];
// ── 火之神宜波特。克蕾亞一個人跟他打，打輸也沒關係，可以準備好再來
export async function ibote(g) {
  const { du, pa, al, cl, be, pyre: m } = g, { dS, pS, lS, cS, bS } = kit(g), set = (a, x, z, d) => { a.x = x; a.z = z; a.hop = 0; a.moving = false; a.show(true); turn(a, d); }, crew = [al, du, pa, be].filter(a => a.mesh.visible); g.mode = 'cut'; g.halt(); const first = once(g, 'ibote');
  if (g.done.phoenix) { const v = flamer(g, m); await v.rise(.6); await v.s('第九個王。\n火已經\n在妳手裡了。'); await v.s('去吧。\n別讓它熄滅。'); await v.sink(); return g.resume(); }
  look(0, -3.0); await Promise.all([walk(cl, [0, .3], 2.4), walk(al, [-1.3, 1.5], 2.4), walk(du, [1.3, 1.5], 2.4), walk(pa, [-.5, 2.2], 2.4), walk(be, [.7, 2.3], 2.4)]); for (const a of [cl, ...crew]) turn(a, 'up'); const v = flamer(g, m); await wait(.3); sfx('blast'); shake(.4); await v.rise(1.3); for (const a of [cl, ...crew]) g.emote(a, '!');
  if (first) {
    await cS('你是……', 'shock'); await dS('……什麼東西？', 'stern'); await v.s('歡迎。\n聖麗慈的\n第八個王。'); await cS('……第八個？', 'calm'); await v.s('妳的父親\n是第七個。\n不是嗎？'); await v.s('只有\n聖麗慈的國王，\n才能在這裡\n見到我。'); await v.s('我是\n愛利思娜的朋友，\n支撐世界的\n五個元素之一。'); await v.s('火之神，\n宜波特。'); await wait(.4); await cS('…………', 'worry'); await cS('第八個王，\n沒有機會\n走到這裡來。', 'worry'); await cS('我是第九個。', 'stern'); await wait(.5); await v.s('…………\n……是嗎。'); await v.s('那麼，\n第九個王。\n我把王家\n代代相傳的\n最強的火，\n交給妳。'); await v.s('條件\n只有一個。\n跟我打，\n打贏我。'); await v.s('這是每一個王\n都要通過的儀式。\n別人\n不能幫忙。'); await v.s('先說清楚。\n可能\n會沒命喔。');
  } else await v.s('來了啊，\n第九個王。\n要試試看嗎？');
  if (await g.ask(['「我準備好了。」（克蕾亞一個人上場）', '「等我一下。」'], { title: '火之神的試煉　　打輸了可以再來' })) { await v.s('我等了三百年，\n不差這一會兒。'); await v.sink(); return g.resume(); }
  await lS('公主，\n請小心。', 'tense'); await cS('不用擔心。', 'smile'); await pS('加油啊！\n不行的話\n就快點逃！', 'worry'); await v.s('不管是誰，\n都一樣。'); await cS('我知道。', 'stern'); const c = g.who('claire'), p0 = JSON.stringify(g.party.bag); c.hp = c.hpMax; c.ap = c.apMax;
  const r = await g.fight({ foes: ['ibote'], solo: 'claire', fate: true, canFlee: false, music: 'trial', place: 'pit', tip: '她的火球一次好幾顆。看到紅色驚嘆號就先防禦，HP 少一半就吃藥', intro: async a => { await wait(.6); await N_(a, 'claire', C, '……來吧！', 'stern', 1.3); } });
  c.hp = c.hpMax; g.enter(m); set(cl, 0, .3, 'up'); set(al, -1.3, 1.5, 'up'); set(du, 1.3, 1.5, 'up'); set(pa, -.5, 2.2, 'up'); set(be, .7, 2.3, 'up'); v.up(1); look(0, -3.0); g.snap(); await fade(0, .8);
  if (r !== 'win') { Object.assign(g.party.bag, JSON.parse(p0)); await cS('……唔……', 'worry'); await al_(g, lS); await v.s('還不夠。\n妳的火\n還在發抖。'); await v.s('想清楚\n要為誰燃燒，\n再來吧。\n我會\n一直在這裡。'); toast('用掉的道具都還給你了，準備好可以再來。', 3.4); await v.sink(); g.play(al, [cl, du, pa, be].filter(a => a.mesh.visible), g.tipNow?.()); return; }
  await v.s('…………\n哈哈哈！\n好久沒有\n這麼痛快了。'); await v.s('拿去吧，\n第九個王。\n王家的火——\n「不死鳥」。'); sfx('charge'); for (let i = 0; i < 34; i++) { const q = i * .55; burst(m.air, cl.x + Math.cos(q) * (1.3 - i * .03), .1 + i * .05, cl.z + .1 + Math.sin(q) * .5, { n: 3, v: .15, up: 1.0, g: -.4, size: .12, life: .9, color: [0xffd27a, 0xff5a1a], glow: 3.2 }); await wait(.03); } sfx('blast'); await fade(1, .14, '#fff'); await wait(.2); await fade(0, .7); if (!c.skills.includes('phoenix')) c.skills.push('phoenix'); g.done.phoenix = 1; toast('克蕾亞學會了絕技【不死鳥】！', 3.2); sfx('item'); await wait(1.4); await v.s('火不會\n自己熄滅。\n熄滅的，\n永遠是\n拿著它的人。'); await v.s('別忘了。'); await v.sink(); await wait(.3); await cS('……修米絲。\n你的份，\n我也會\n一起燒下去的。', 'calm'); await wait(.5); g.play(al, [cl, du, pa, be].filter(a => a.mesh.visible), g.tipNow?.());
}
const al_ = async (g, lS) => { await walk(g.al, [-.8, .7], 3); turn(g.al, 'right'); await lS('公主！', 'shout'); };
function flamer(g, m) { const im = g.props.ibote, h = 2.9, w = h * im.w / im.h, q = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: im.tex, transparent: true, opacity: 0, alphaTest: .03, depthWrite: false })), lt = new THREE.PointLight(0xff7a30, 0, 9, 1.5); q.rotation.x = -.35; q.position.set(PIT[0], .2, PIT[1] + .2); lt.position.set(PIT[0], 2.2, PIT[1] + 1.2); q.renderOrder = 6; m.scene.add(q, lt); let on = true, k0 = 0; const a = { x: PIT[0], z: PIT[1], tall: 3.1, side: 150, mesh: { position: { y: .7 }, visible: true } }, up = k => { k0 = k; q.material.opacity = .94 * Math.min(1, k * 1.4); q.scale.y = .5 + .5 * k; lt.intensity = 22 * k; }; (async () => { while (on) { const t = performance.now() / 1000; q.position.y = .55 + Math.sin(t * 1.6) * .07; q.scale.x = 1 + Math.sin(t * 5) * .018; if (k0 > .3) burst(m.air, PIT[0] + (Math.random() - .5) * 1.1, 1.0 + Math.random() * 1.8, PIT[1] + .4, { n: 1, v: .2, up: 1.5, g: -.8, size: .10, life: .8, color: [0xffc060, 0xff5a20], glow: 3 }); await wait(.05); } })(); return { up, s: t => say(a, '宜波特', t, { face: 'calm' }), rise: s => tween(s, up), async sink() { await tween(.7, k => up(1 - k)); on = false; q.removeFromParent(); lt.removeFromParent(); q.geometry.dispose(); q.material.dispose(); } }; }
