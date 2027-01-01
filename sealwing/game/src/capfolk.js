// 白天的首都：每個人站在哪裡、說什麼。照原作影片 7 的內容重寫；g.done 記住做過的事（riot 在騎士聚會所鬧過事、pw 知道黑市的暗號、toy 拿了裝飾用劍、king 跟修米絲道別了）
import { say, toast, wait, fade, turn, look, walk } from './director.js';
import { playMusic, sfx } from './audio.js'; import { driver } from './moorfolk.js'; import { rooms11 } from './siegefolk.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', C = '克蕾亞';
const L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
const kit = g => ({ D_: (t, f = 'calm') => say(g.du, D, t, { face: f }), P_: (t, f = 'smile') => say(g.pa, P, t, { face: f }), A_: (t, f = 'calm') => say(g.al, A, t, { face: f }), C_: (t, f = 'calm') => say(g.cl, C, t, { face: f }), all: () => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible) });
const once = (g, k) => !g.done[k] && (g.done[k] = 1);
const pay = (g, n) => { if (g.party.money < n) { toast(`錢不夠（要 ${n} 賽格，身上有 ${g.party.money} 賽格）`); sfx('no'); return false; } g.party.money -= n; sfx('coin'); return true; };

// ── 街上
export function street(g) {
  const { D_, P_, A_, C_, all } = kit(g), N = (w, x, z, d, n, t, o) => g.npc('cap', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), king = () => !!g.done.king; driver(g, 'cap');
  // 門口：黑市的暗號、西門、普蘭西斯家的樓梯
  g.capDoor = async g => {
    if (!g.done.pw) { toast('門關得緊緊的。門板後面好像有人……「布穀、布穀。」', 3.4); await wait(.3); return; }
    const Q = [['布穀——\n布穀——', '布穀鳥', '布穀布穀'], ['咪——\n咪——', '貓', '咪咪'], ['汪！汪！', '狗', '汪汪']], k = (g.done.knock = (g.done.knock || 0) + 1) - 1, [v, ok, same] = Q[k % 3], door = { x: 28.6, z: 13.4, tall: 1.7, mesh: { position: { y: 0 }, visible: true } }, s = t => say(door, '門裡的聲音', t); await s(v); const n = await g.ask([`「${ok}。」`, `「${same}。」`], { cancel: false }); if (n && all() && once(g, 'cat')) { await P_('多倫！\n不是要說\n動物的名字嗎？', 'shock'); await D_('……是這樣嗎？', 'calm'); await wait(.3); sfx('lid'); await P_('……咦？', 'shock'); await D_('反正門開了。', 'calm'); } else if (n && all()) await P_('總覺得\n哪裡怪怪的……', 'worry'); return true;
  };
  g.capGate = async g => { if (king()) return true; await C_('守城門的人\n認得我的臉。\n……現在還不能\n從這裡出去。', 'worry'); };
  g.franUp = async g => {
    if (!all()) return true; if (g.done.fran) { await D_('別吵醒他。\n……走吧。', 'calm'); return; } await g.need('fran2'); const { du, pa, al, cl, fran, fran2 } = g; g.done.fran = 1; g.mode = 'cut'; g.fill('fran2'); await D_('……我上去一下。\n馬上回來。', 'calm'); turn(pa, 'left'); await P_('為什麼？\n你認識這裡的人嗎？', 'calm'); await wait(.5); await D_('…………', 'calm'); await walk(du, [-5.4, -3.6], 2); du.show(false); await wait(.8); await fade(1, .7);
    for (const a of [pa, al, cl]) a.show(false); g.enter(fran2); playMusic('grief', 1); du.x = 2.9; du.z = -1.2; du.show(true); turn(du, 'right'); look(3.4, -1.0); g.snap(); await fade(0, 1); const f = fran2.folk?.[0] || { x: 4.6, z: -2, tall: 1, mesh: { position: { y: .3 }, visible: true } }, s = t => say(f, '普蘭西斯', t);
    await D_('…………', 'calm'); await wait(.9); await s('嗯……是誰？\n……給我一杯水。'); await wait(.6); await D_('……還認得我嗎？', 'calm'); await s('艾迪？\n今天來得真早啊。\n……今天要念什麼\n給我聽？'); await D_('…………', 'worry'); await wait(1.1); await D_('我一定會\n親手殺了\n那個混帳。', 'stern'); await s('咦？\n你剛剛說什麼？'); await wait(.4); await D_('……一定會。', 'stern'); await wait(.6); await s('好……\n明天再來吧。\n我等著你。'); await wait(.5); await D_('…………', 'worry'); await fade(1, 1.1);
    g.enter(fran); playMusic('yelin', 1); for (const [a, x, z, d] of [[du, -5.4, -2.5, 'down'], [al, -4.4, -1.3, 'up'], [pa, -5.7, -1.0, 'up'], [cl, -3.4, -1.7, 'left']]) { a.x = x; a.z = z; a.show(true); turn(a, d); } look(-4.6, -1.4); g.snap(); await fade(0, .8); await P_('多倫……？', 'worry'); await D_('讓他睡吧。\n走了。', 'calm'); g.resume();
  };
  // 南邊的空地
  N('clown', -10.6, 15.0, 'down', '小丑', async a => { const s = t => say(a, '小丑', t); if (!all() || !once(g, 'clown')) return s('這個箱子裡\n有好多好多寶物喔！\n可是，\n不能隨便給人看。'); await s('歡迎光臨，\n各位旅人！'); await s('告訴你們一個祕密。\n這個箱子裡，\n裝著很多很多寶物！'); await s('聖麗慈的冒險家\n找遍了天涯海角，\n都找不到的東西，\n就在這裡面。'); await D_('是什麼？'); await s('噢噢噢！\n不行，不行。\n只有「有資格的人」\n才可以看。'); await D_('那你打開來看看啊。', 'annoyed'); await wait(.4); await s('…………'); await s('你到底有沒有\n在聽我說話？'); }, { fixed: true });
  N('boy', -9.2, 16.2, 'up', '小男孩', ['他說的都是騙人的！\n什麼寶物嘛，\n那個箱子根本打不開。', '……不過反正\n也沒別的事好做。']);
  N('lina', 0, 3.75, 'down', '莉娜', async a => {
    const s = t => say(a, '莉娜', t), k = (g.done.tale || 0) % 3; if (await g.ask(['坐下來聽故事', '下次吧'], { title: '她正在講故事給孩子們聽' })) return s('隨時都可以來喔。'); g.done.tale = (g.done.tale || 0) + 1;
    const T = [['來，大家都坐好了嗎？\n今天要說的是，\n這個世界\n是怎麼開始的。', '一開始，\n什麼都沒有。\n只有愛利歐思，\n和在祂身邊唱歌的\n耶林們。', '下面是一座\n看不見底的懸崖。\n過了一萬個白天、\n一萬個夜晚……', '第一天，\n馬魯克德從火海裡\n抓起火花，\n撒向天空。\n那就是星星和太陽。', '太陽太熱了，\n於是移索德\n讓世界裝滿了水。\n第三天，豪德\n用泥土做出了大地。', '第四天，\n迪恩用鐵做成柱子。\n最後，提佩蕾特\n在大地上種了樹——\n世界就完成了。'], ['耶林和法莉亞打仗，\n整整打了\n七千個日子。', '世界撐不住，\n一點一點地\n裂開、倒塌。', '這時候，\n愛利歐思大喊一聲，\n在聖麗慈的四個角落\n釘下四根柱子。', '搖晃停下來了。\n死去的大地，\n又活了過來。', '從此以後，\n耶林和法莉亞\n再也不能見面。', '耶林守護人，\n法莉亞守護巴宜。\n……人和巴宜，\n就是這樣\n開始打架的。'], ['今天說的是，\n這座首都的故事。', '很久很久以前，\n這裡一滴水也沒有。\n大家只能收集\n雨水和露水來喝。', '有一個\n小村子族長的孩子，\n叫做伊斯尼阿。\n他一個人出門\n去找水。', '找了好幾年，\n他向愛利歐思祈禱\n到天亮，\n天上卻什麼聲音\n都沒有。', '他倒下的地方，\n大地裂成了兩半，\n從裂縫裡\n流出了清澈的水。', '那條水，\n就是哥拉西思江。\n那個地方，\n就是我們的首都\n耶林。']][k];
    for (const t of T) await s(t); if (all() && !k && once(g, 'tale0')) { await D_('……真無聊的\n神話故事。走了。', 'annoyed'); await P_('你還不是\n從頭聽到尾！', 'grin'); } if (all() && k === 1 && once(g, 'tale1')) await C_('小時候，\n我也常常\n聽這個故事。', 'smile'); }, { fixed: true });
  N('kid', -1.2, 4.6, 'up', '小女孩', ['莉娜姊姊的故事，\n聽幾次都好聽！']); N('simi', 1.2, 4.7, 'up', '小女孩', ['接下來呢？\n接下來怎麼了？']); N('boy', .1, 5.3, 'up', '小男孩', ['我最喜歡\n打仗的那一段！']);
  N('girl', 8.8, 4.2, 'down', '長椅上的女孩', ['看得到未來的人，\n心情會是什麼樣子呢？', '如果早就知道\n明天會發生什麼事，\n這個世界，\n就一點也不好玩了。', '……對不對？']);
  N('man', -13.6, .4, 'right', '市民', ['聽說這城裡\n有一家「違法」的店，\n東西便宜得要命。', '……要是知道\n在哪裡就好了。'], { wander: 1.2 });
  N('man', -25.4, .2, 'right', '市民', ['現在啊，\n已經是奧本夏瑪的\n天下了。'], { wander: 1 });
  N('maid', 13.4, 1.8, 'left', '女僕', ['修米絲殿下\n當上國王了耶。\n我也是剛剛才知道。', '連像樣的典禮\n都沒有辦……\n這種事，\n還是頭一次呢。'], { wander: 1.2 });
  N('kid', 19.6, 3.2, 'left', '女孩', ['大家老是巴宜、\n巴宜地叫。\n我可是一隻\n都沒看過喔。', '世界明明很和平嘛！'], { wander: 1.4 });
  N('elder', 27.4, 1.2, 'left', '老人', async a => { const s = t => say(a, '老人', t); if (!king()) return s('別怕什麼巴宜。\n就算卡莉蓮恩來了，\n也打不破\n這道城牆。'); await s('我們老是說，\n耶林保護人，\n所以耶林是善良的。'); await s('可是從巴宜那邊\n看過來……'); await s('法莉亞說不定\n才是善良的那個呢。'); });
  N('elder', -8.2, -7.4, 'down', '市民', async a => { const s = t => say(a, '市民', t); await s('你知道這道城牆\n是怎麼來的嗎？'); await s('打完卡莉蓮恩\n二十年以後，\n愛利思娜的弟子\n和二十四個大魔法師，\n一起在這裡布下結界。'); await s('聽說那天的光，\n漂亮得不得了。'); await s('三百年來，\n沒有一隻巴宜\n穿得過這道牆。\n住在耶林的人，\n真是有福氣啊。'); });
  N('man', -33.6, 5.4, 'right', '市民', ['反正誰當國王，\n都比「沒有國王」好。', '像我們這種人，\n還能期待什麼呢。']);
  N('jessica', -14.6, -7.9, 'right', '潔西卡', async a => {
    const s = t => say(a, '潔西卡', t); if (g.done.pw) return s('南邊那家店\n去過了嗎？\n東西很便宜吧！'); if (!g.done.jes) { await s('你們好，旅行者。\n可以拜託你們\n一件事嗎？'); await s('我有個師弟\n叫馬丁，就在\n教會裡面。'); await s('幫我問問他，\n這個禮拜\n要給我的錢，\n到底怎麼樣了？'); if (await g.ask(['「好啊。」', '「沒興趣。」'])) return s('這樣啊……\n打擾了。'); g.done.jes = 1; return s('太好了，\n那就拜託你們了。'); }
    if (g.done.jes === 1) return s('馬丁就在\n教會的紅地毯旁邊。\n拜託你們了。'); await s('馬丁怎麼說？'); if (await g.ask(['「他要我們把這些錢給妳。」（付 500 賽格）', '「他說下禮拜一定給。」'], { title: `身上有 ${g.party.money} 賽格`, cancel: false })) { await s('……這樣啊。\n我就知道。\n謝謝你們跑一趟。'); return; } if (!pay(g, 500)) return; await wait(.4); await s('…………'); await s('他……\n給了我這麼多錢？'); if (all()) { await D_('對。\n他說要妳好好用。'); await wait(.4); await s('……這不是\n他給的吧？'); await D_('嗯？', 'annoyed'); await s('他又不是大富翁，\n哪來這麼多錢。\n這是你們\n自己掏的，對吧。'); } await s('給一個\n不認識的人\n這麼多錢……\n你們真是好人。'); await s('我告訴你們\n一件好事。\n往南走到底，\n有一家為平民開的店。\n東西特別便宜。'); await s('要對暗號。\n聽到什麼動物的叫聲，\n就回答那個動物的\n名字。'); g.done.pw = 1; toast('知道黑市的暗號了', 3); sfx('item'); });
  N('guard', -35.0, .6, 'right', '守衛', async a => { await say(a, '守衛', king() ? '陛下有令，\n各位可以自由進出。\n路上小心。' : '這裡是西門。\n……咦？\n這位小姐，\n我是不是見過妳？'); if (!king() && all()) await C_('你、你認錯人了。', 'shock'); }, { fixed: true }); N('guard', -35.0, 4.2, 'right', '守衛', ['最近上頭\n換了好多人。\n我們只管\n守好這道門就是了。'], { fixed: true });
  N('wife', -20.6, 4.6, 'up', '市民', ['有城牆在，\n這裡絕對安全。\n所以外面的人\n都想盡辦法\n要搬進來呢。'], { wander: 1 });
  // 牌子前面：克蕾亞想進去聽聽騎士們在說什麼
  if (!g.spots.some(s => s.toy)) g.spots.push({ map: g.cap, toy: 1, x: 6.4, z: 12.4, r: 1.2, mark: true, y: 1.3, glint: true, get off() { return !!g.done.toy; }, async use() { if (g.done.toy) return; if (await g.ask(['拿下裝飾用的劍', '算了'], { title: '武器店門口的擺飾' })) return; g.mode = 'cut'; if (all()) await C_('應該……\n沒有人在看吧？', 'worry'); g.done.toy = 1; g.gift({ toy: 1 }); await wait(.7); if (all()) { await A_('公主，\n您拿那種東西\n要做什麼？', 'tense'); await C_('這個嘛……\n拿來做什麼好呢？', 'smile'); await A_('這是假的劍！\n而且……\n這是偷東西！', 'shout'); await C_('有什麼關係。\n更過分的事，\n我們都做過了呀。', 'smile'); g.emote(g.al, 'sweat'); await wait(.5); } g.resume(); } });
}
// 走到騎士聚會所的門前：四個人的意見
export async function clubTalk(g) { const { D_, P_, A_, C_ } = kit(g); g.done.club = 1; g.mode = 'cut'; await C_('裡面都是騎士……\n要不要進去看看？', 'calm'); await A_('您在說什麼啊！', 'shout'); await C_('阿路思、阿路思、\n阿路思。\n別老是像保姆一樣\n大驚小怪嘛。', 'smile'); await C_('我穿成這個樣子，\n沒有人認得出來的。', 'smile'); await A_('不行。\n要是公主有個\n什麼萬一……', 'tense'); await C_('多倫，你說呢？\n我想聽聽\n他們在聊什麼。', 'calm'); await D_('進去啊。', 'calm'); await A_('什麼？', 'shout'); await P_('那就走吧走吧！', 'grin'); g.resume(); }

// ── 旅館（白天）
export function pub(g) {
  if (rooms11(g, 'tavern')) return;
  const N = (w, x, z, d, n, t, o) => g.npc('tavern', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), { P_, C_, all } = kit(g);
  N('keeper', -3.4, -3.4, 'down', '旅館老闆', async a => { await say(a, '旅館老闆', '歡迎光臨！\n要休息一下嗎？'); if (await g.ask(['休息一下（40 賽格）', '不用了'], { title: `身上有 ${g.party.money} 賽格` })) return; if (!pay(g, 40)) return; await fade(1, .7); g.rest_(); sfx('heal'); await wait(1.0); await fade(0, .8); await say(a, '旅館老闆', '精神看起來\n好多了呢。\n慢走啊！'); });
  N('man', -6.6, 1.6, 'right', '市民', async a => { const s = t => say(a, '市民', t); await s('修米絲王子\n當上國王了……'); await s('我本來希望\n是公主的。'); if (all() && once(g, 'pubc')) { g.emote(g.cl, '…'); await wait(.6); } await s('為什麼奧本夏瑪的典禮，\n比國王的還熱鬧啊？\n……看來是\n沒什麼指望囉。'); });
  N('rosa', 1.0, -1.4, 'right', '羅詹尼', async a => { const s = t => say(a, '羅詹尼', t); await s('現在宮裡分成兩派。\n修米絲殿下一派，\n克蕾亞公主一派。'); await s('有腦袋的貴族，\n都想讓公主當王呢。\n……可惜。'); await s('公主她，\n到底怎麼了呢？'); if (all() && once(g, 'rosa7')) { await C_('…………', 'worry'); await P_('一定活得好好的啦！\n對不對！', 'grin'); await s('哎呀，\n小妹妹真可愛。'); } });
  N('elder', 3.8, .8, 'left', '市民', ['以前有一位\n提利安王子。\n又活潑，又勇敢，\n大家都說他\n會是個好國王。', '可是跟巴宜\n打仗的時候，\n他就不見了。']);
  N('girl', -.6, 3.0, 'up', '女侍', ['公主突然過世了……\n明明前幾天\n還好好的啊。', '一定是被人害死的。\n……噓，\n這話別說出去。']);
  N('man', 7.0, 2.9, 'left', '市民', ['我不相信國王，\n可是我相信城牆。', '只要在城裡，\n就不會死在\n巴宜手上。']);
}

// ── 屋子裡
export function indoors(g, k) {
  if (rooms11(g, k)) return;
  const { D_, P_, A_, C_, all } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), till = (w, x, z, n, hi, goods, title) => N(w, x, z, 'down', n, async a => { await say(a, n, hi); await g.shop(goods, title); });
  if (k === 'pday') { N('knight', -1.7, -5.4, 'down', '騎士', async a => say(a, '騎士', g.done.king ? '陛下正在休息。\n請改天再來。' : '站住。\n皇宮現在\n不對外開放。'), { fixed: true }); N('knight', 1.7, -5.4, 'down', '騎士', ['看什麼看。\n快走開。'], { fixed: true }); N('maid', 9.6, 6.4, 'left', '女僕', ['西邊的樹林裡啊，\n有一座石像\n自己動過了。', '草地上的痕跡\n還是新的呢……\n好可怕喔。'], { wander: .8 }); return; }
  if (k === 'arms') { const a = till('guard', 0, -2.4, '防具店主人', '喔！\n這位客人，\n眼光很高嘛。', ['platina', 'hhelm', 'holy', 'gmail', 'pmail', 'mcape', 'wcape', 'dcape', 'swift', 'wboots'], '防具店'), t = a.talk; a.talk = async q => { if (all() && once(g, 'arms7')) { await P_('這才叫做\n鎧甲嘛！\n……不過，\n太貴了啦，嗚嗚。', 'worry'); await P_('多倫～多倫～\n買那個給我嘛～', 'grin'); await D_('自己賺。', 'annoyed'); } await t(q); }; return; }
  if (k === 'blades') {
    till('smith', 1.2, -2.4, '武器店主人', '什麼都有！\n慢慢挑。', ['saber', 'flowerb', 'axe', 'broad', 'scepter'], '武器店');
    N('monk', -1.4, -.1, 'up', '史密斯', async a => { const s = t => say(a, '史密斯', t), o = g.blades.folk.find(q => q.npc === 'smith'); if (g.done.smithok) return s('掛在牆上，\n每天看都看不膩！'); if (g.party.bag.toy > 0) { await s('……喂，你們。\n背後那把\n閃閃發亮的劍，\n是什麼？'); if (await g.ask(['把裝飾用劍給他看', '沒什麼'])) return; await s('美！\n又華麗！\n又大把！\n就是這種劍！'); if (all()) await A_('（那是假的……）', 'tense'); await s('賣給我！\n一千五百賽格！'); g.party.bag.toy = 0; g.done.smithok = 1; g.gift({ money: 1500 }); await wait(.5); if (all()) { await C_('你看，\n派上用場了吧？', 'smile'); g.emote(g.al, 'sweat'); await wait(.4); } return; }
      if (once(g, 'smith7')) { await s('真是有夠爛。\n這也算是劍？'); await say(o, '武器店主人', '客人，\n這是剛進的新貨，\n非常堅固……'); await s('新貨？\n埋了一百年的劍\n都比它亮！'); await s('這種東西，\n你叫我怎麼\n帶出門？\n丟死人了。'); await s('我要更棒的劍！\n又美，又華麗，\n掛在牆上\n都好看的那種！'); if (all()) await C_('…………', 'calm'); return; } await s('有沒有更棒的劍？\n又美、又酷、\n又大把的！'); }, { fixed: true }); return; }
  if (k === 'black') return till('wife', 0, -2.4, '黑市的老闆娘', '來來來，\n想買什麼？\n問來路的，\n我可不賣喔。', ['heal', 'heal2', 'heal3', 'magic', 'magic2', 'magic3', 'revive', 'gilt', 'hide', 'swift', 'skull'], '黑市');
  if (k === 'magics') {
    N('witch', -2.6, .3, 'left', '莎拉', async a => { const s = t => say(a, '莎拉', t); await s('查思！查思！\n求求你動一動吧！'); await s('每天就知道躺著，\n你這個死豬頭！\n氣死我了！'); });
    N('mage', -3.3, -2.0, 'right', '查思', async a => { const s = t => say(a, '查思', t), T = [['flames', 'claire', 3000], ['aid', 'claire', 2000], ['aid', 'patia', 2000]], nm = { claire: C, patia: P }, S = { flames: '火焰攻擊', aid: '援隊術' }; await s('……嗯？是誰？\n要學魔法啊？\n自己挑。'); for (; ;) { const O = T.filter(([k, w]) => !g.who(w).skills.includes(k)), n = await g.ask([...O.map(([k, w, c]) => `教${nm[w]}【${S[k]}】　${c} 賽格`), '聊聊天', '走了'], { title: `身上有 ${g.party.money} 賽格` }); if (n === O.length) { await s('……好麻煩。\n聊什麼天啊。'); continue; } if (n < 0 || n > O.length) return s('……呼嚕。'); const [k2, w, c] = O[n]; if (!pay(g, c)) continue; g.who(w).skills.push(k2); await s('看好囉。\n我只做一次。'); sfx('charge'); await wait(.8); sfx('item'); toast(`${nm[w]}學會了特技【${S[k2]}】`, 3); await wait(.8); } }, { fixed: true }); return; }
  if (k === 'eri') {
    N('monk', 1.0, 1.2, 'right', '艾里波', async a => { const s = t => say(a, '艾里波', t); await s('你們對\n愛利思娜的預言\n有興趣嗎？'); if (await g.ask(['「說來聽聽。」', '「沒有。」'])) return s('……這樣啊。'); await s('我想它的意思，\n已經想了好多年。\n來，我念給你們聽。'); await g.verse('那個名字，給一人恐懼，給一人憤怒，給一人悲哀，給一人喜樂，給一人愛情。', '經過七個王，月亮失去光彩之時，幸福的賣藝人喚醒黑暗。光明失色，獅子失去頭顱。', '兩把刀一起啟程，相遇時成為四把。直到旅途的終點，永遠都是四把。', '看得見的路，看不見的地方。當恐懼的心決定愛情的命運，道路將隨愛利歐思展開。'); await s('第一首像是前言。\n第二首說的是\n獅子騎士團和\n卡莉蓮恩那一戰。'); await s('學者都說，\n現在正好是\n第三首的時候。\n「永遠都是四把」……'); await s('大家認為，\n有四個人\n會從卡莉蓮恩手中\n保護我們。'); await s('第四首……\n就不知道了。\n事情沒發生之前，\n誰也解不開吧。'); if (all() && once(g, 'eri7')) { await P_('四個人……', 'calm'); g.emote(g.pa, '…'); await wait(.6); } }, { fixed: true });
    N('man', 3.6, 1.2, 'left', '馬斯', ['預言的解釋啊，\n每個時代都不一樣。', '可是，\n希望它實現的心，\n大家都是一樣的。']); return; }
  if (k === 'duo') return void N('wife', .4, 1.7, 'up', '市民', ['有城牆在，\n誰進得來啊？\n我看根本不需要\n什麼騎士。'], { wander: .6 }).talk && (g[k].folk.at(-1).talk = async a => { await L('市民', '有城牆在，\n誰進得來啊？\n我看根本不需要\n什麼騎士。')(a); if (all() && once(g, 'duo7')) { await P_('你在說什麼啊！\n那住在外面的人，\n誰來保護？', 'shout'); await say(a, '市民', '外面的人？\n……那我就\n不知道了。\n就算是卡莉蓮恩，\n也進不來這裡的。'); await P_('……根本\n聽不進去嘛。', 'worry'); } });
  if (k === 'duo2') return void N('witch', 2.0, .2, 'down', '市民', ['你們怎麼\n隨便跑進\n別人的家裡！\n快出去！']);
  if (k === 'fran') { N('maid', .6, -1.6, 'down', '侍女', ['聽說他以前\n是獅子騎士團的人。', '跟卡莉蓮恩\n打仗的時候，\n受了很重的傷。\n……現在\n跟死人沒兩樣。'], { wander: 1 }); N('maid', 6.0, .2, 'left', '侍女', ['工作是很累啦，\n不過他一死，\n說不定\n分得到遺產呢。'], { wander: .8 }); N('maid', -4.6, -1.2, 'down', '侍女', ['不可以大聲說話，\n也不可以\n大聲走路。', '要探病的話，\n一次只能一個人。\n他需要安靜。']); return; }
  if (k === 'fran2') { const a = N('elder', 4.6, -2.3, 'down', '普蘭西斯', ['……呼……', '艾迪……\n明天，再來啊……'], { fixed: true, thin: true }); a.mesh.visible = a.shadow.visible = false; a.x = 4.6; bed(g); return; }
  if (k === 'chap') return church(g, N, { D_, P_, A_, C_, all });
  if (k === 'kclub') return club(g, N, { D_, P_, A_, C_, all });
}
function bed(g) { if (g.fran2.bedded) return; g.fran2.bedded = 1; g.oldBed(g.fran2, 4.6, -2.0); }

function church(g, N, { D_, P_, A_, C_, all }) {
  N('priest', .2, -3.6, 'down', '加里歐斯', async a => {
    const s = t => say(a, '加里歐斯', t); await s('尋求智慧的人，\n我隨時歡迎。\n你們想知道什麼呢？'); let at = 0;
    for (; ;) {
      const n = await g.ask(['愛利歐思', '耶林', '法莉亞', '巴宜', '愛利思娜', '封印', '四根柱子', '再見'], { title: '想問什麼？', at }); at = Math.max(0, n); if (n < 0 || n === 7) return s('想聽故事，\n隨時都可以\n來找我。');
      if (n === 0) { await s('不要問我\n祂是誰。\n祂就是這個世界，\n也就是你們。'); await s('祂到處都在，\n又到處都不在。\n給你們生命，\n也收回你們生命的，\n只有祂一位。'); }
      if (n === 1) { await s('離愛利歐思\n最近的神聖之人。\n跟法莉亞打完仗以後，\n力量變弱了，\n但一直守在\n我們身邊。'); await s('願你們得到\n移索德的祝福。'); if (all() && once(g, 'c1')) { await P_('為什麼是\n移索德的祝福呢？', 'calm'); await s('因為移索德\n是耶林的根基，\n跟混沌的卡莉蓮恩\n不相上下。\n這場戰爭，\n由祂站在最前面。'); } }
      if (n === 2) { await s('我們最後的敵人。\n從幼蟲開始長大，\n一代傳一代，\n永遠不會斷絕。'); await s('三百年前，\n卡莉蓮恩完全甦醒。\n那時候的紀錄，\n每一頁都是恐懼。'); await s('要不是大魔法師\n愛利思娜，\n我們早就\n不在這個世上了。'); }
      if (n === 3) { await s('耶林和法莉亞\n打仗的時候，\n動物和植物變了樣子，\n就成了巴宜。'); await s('跟牠們戰鬥，\n是耶林交給我們的\n神聖任務。'); }
      if (n === 4) { await s('封印了卡莉蓮恩的人。\n你們知道嗎？\n那個時候，\n她才十歲。'); await s('火、水、樹、鐵、土，\n所有的元素魔法，\n都是她創造的。\n大家都說，她是\n愛利歐思派來的使者。'); if (all() && once(g, 'c4')) { await C_('……您聽說過\n她有繼承者嗎？', 'calm'); await s('這個嘛……\n要是有，\n會讓巴宜這樣\n橫行霸道嗎？'); } }
      if (n === 5) { await s('愛利思娜用封印\n關住了卡莉蓮恩。\n那是唯一的辦法。'); await s('因為法莉亞\n是不會斷絕的。\n這一代死了，\n下一代\n就會被選出來。'); await s('可是，\n封印有一個缺點。'); if (all()) await A_('缺點？', 'tense'); await s('不管對方是死是活，\n都會永遠關在\n黑暗裡。\n就是因為太殘忍，\n才有了限制。'); await s('同一個人，\n對同一個對象，\n一輩子\n只能封印一次。'); await s('也就是說，\n封印過卡莉蓮恩的人，\n再也不能\n封印她第二次。'); if (all() && once(g, 'c5')) { await C_('…………', 'worry'); } }
      if (n === 6) { await s('撐住聖麗慈的\n四根柱子。\n水是湖，樹是森林，\n土是山。'); await s('至於火之柱……\n教團找過很久，\n北邊什麼標記\n都沒有。\n沒有人知道\n它在哪裡。'); await s('而鐵，\n就是我們耶林的城牆。\n它代替柱子，\n撐著這片天空。'); }
    }
  }, { fixed: true });
  N('monk', -1.7, 1.0, 'right', '馬丁', async a => { const s = t => say(a, '馬丁', t); if (g.done.pw) return s('師姊原諒我了嗎？\n……太好了。\n下禮拜一定要\n存夠錢才行。'); if (!g.done.jes) return s('願愛利歐思\n祝福你們。\n……唉，\n這個禮拜也沒錢。'); if (g.done.jes === 1) { g.done.jes = 2; await s('見過潔西卡了嗎？\n……啊……\n真對不起。'); await s('請轉告她，\n這個禮拜\n沒辦法給她錢。\n下個禮拜，\n一定會給她的。'); return; } await s('她還在等吧……\n拜託，\n快點轉告她。'); });
  N('priest', 1.7, 2.6, 'left', '聖職者', async a => { const s = t => say(a, '聖職者', t); await s('愛利思娜\n雖然不在世上了，\n卻一直在某個地方\n守護著我們。'); if (await g.ask(['捐獻 20 賽格', '「祝福你。」'], { title: '要捐獻嗎？' })) return s('啊……不要嗎？\n捐給愛利歐思的錢，\n下輩子\n會還給你的喔。'); if (pay(g, 20)) await s('謝謝。\n願愛利歐思\n祝福你們。'); });
  N('elicia', -3.0, -3.6, 'up', '祈禱的女子', ['移索德也在祈禱。\n祂一直保護著\n跟卡莉蓮恩\n戰鬥的我們。']);
  N('clerk', -6.6, .7, 'right', '斯特芬', async a => {
    const s = t => say(a, '斯特芬', t), info = async () => { await s('首先要找出來的，\n是他們的根據地。\n一定有。\n可是怎麼找\n都找不到。'); await s('肯定有人\n在替他們遮掩。'); }; if (!all() || g.done.stef) { if (await g.ask(['「有什麼情報？」', '「沒事。」'])) return; return info(); } g.done.stef = 1;
    await P_('你好！', 'smile'); await s('妳好啊，\n可愛的小姐。'); await P_('叔叔是\n做什麼的呀？', 'calm'); await s('我是\n教團的調查委員，\n正在追查\n法莉亞教團的下落。'); await D_('……是嗎。'); await s('跟他們對抗，\n是我們的使命。\n總不能全部\n推給騎士。'); await s('對了，\n你們聽說\n阿德修道院的事了嗎？'); await D_('……這個嘛。', 'calm'); await s('慘啊。\n一個晚上，\n所有的修道士\n都被殺了。'); await s('雖然是邪教，\n聽了心裡\n還是很難過。'); await P_('邪教……？', 'worry'); await D_('站在愛利歐思的\n立場來看，\n是這樣沒錯。'); await s('下手的是\n一群黑衣騎士。\n背後好像\n就是法莉亞教團。'); await s('有人說，\n他們是修曼特爵爺\n解散了的騎士。'); await s('就是很久以前，\n跟阿思達羅德一起\n解開卡莉蓮恩封印的\n那個家族。'); await s('帶頭的那個，\n聽說非常殘忍……'); await wait(.4); await D_('…………', 'stern'); turn(g.al, 'left'); await A_('……多倫？', 'tense'); await D_('他們為什麼\n要做這種事？', 'stern'); await s('誰知道呢。\n公主的下落\n也不明不白……'); await s('完全搞不懂\n他們要的\n到底是什麼。'); await D_('…………', 'worry'); });
}
function club(g, N, { D_, P_, A_, C_, all }) {
  const K = (x, z, d, n, t, o) => N('knight', x, z, d, n, t, { fixed: true, ...o });
  K(-15.6, .5, 'right', '騎士', ['騎士團裡，\n有平民，也有貴族。', '誰是平民、\n誰是貴族，\n只要一開口\n就聽得出來。']); K(-13.2, .5, 'left', '騎士', ['這次幫了\n他們的忙，\n應該不會\n虧待我們吧。', '當然啊！']);
  K(-10.9, .9, 'right', '羅宜曼', async a => { const s = t => say(a, '羅宜曼', t), o = g.kclub.folk.find(q => q.nm === 'lai'), r = t => say(o, '拉宜奧娜', t); await r('這次的事……\n我心裡\n總覺得不踏實。'); await s('是大家一起\n決定的，不是嗎？\n王位空了那麼久，\n早晚都會這樣。'); await r('修米絲殿下\n還那麼小……\n不是壞人，\n可也不懂事啊。'); await s('小孩子\n很快就長大了。\n擔心什麼。'); await r('應該讓\n克蕾亞公主\n留下來的。\n那麼好的人，\n我們卻把她……'); if (all() && once(g, 'lai')) { g.emote(g.cl, '…'); await wait(.8); } await s('喂！\n小心你的嘴！'); await s('怕什麼。\n三百年來，\n守著耶林的\n是城牆。\n天塌下來，\n城牆也不會倒！'); });
  K(-8.7, .9, 'left', '拉宜奧娜', async a => { const s = t => say(a, '拉宜奧娜', t); await s('……有什麼事嗎？'); const n = await g.ask(['「公主也許還活著。」', '「沒事。」']); if (n) return s('慢走。'); await s('…………'); await s('要是那樣，\n我寧願\n被她罵一輩子。'); if (all()) await C_('……她不會罵你的。', 'smile'); }).nm = 'lai';
  K(3.2, -.4, 'down', '騎士', ['這種亂世，\n聰明人\n才有好處可拿。', '總該有我\n一個位子吧！\n不能全讓\n奧本夏瑪吞掉。']);
  N('knight', -2.6, .6, 'right', '里歐斯', async a => {
    const s = t => say(a, '里歐斯', t); await s('奇怪……這位小姐，\n我好像\n在哪裡見過妳？'); if (!all()) return; if (!await g.ask(['「我也這麼覺得。」', '「你認錯人了。」'], { cancel: false })) { await C_('我也這麼覺得呢。', 'smile'); return s('是嗎？\n大概是因為，\n我長得比較親切吧。'); } await C_('你認錯人了。', 'calm'); await s('不對……怪怪的。\n我真的\n在哪裡見過妳。'); if (!await g.ask(['「就說你認錯人了。」', '「當然！你不記得我了嗎？」'], { cancel: false })) { await C_('就說\n你認錯人了。', 'calm'); return s('是嗎……？'); }
    await C_('當然見過！\n你不記得我了嗎？', 'stern'); await s('什麼叫\n當然見過？'); await C_('你在宮裡\n天天看到我！\n你這個混帳！', 'stern'); await wait(.4); await s('…………？？'); g.emote(a, '!'); await wait(.4); await s('是公主！\n是克蕾亞公主！'); await A_('公主！', 'shout'); g.sig = { riot: 1 }; });
  K(11.4, .3, 'right', '約翰', async a => { const s = t => say(a, '約翰', t), o = g.kclub.folk.find(q => q.nm === 'ju'), r = t => say(o, '巨畏宜', t); await r('現在啊，\n整個國家\n都是奧本夏瑪的了。'); await s('他也真可憐。\n以為自己\n在拯救聖麗慈，\n其實大家都在笑他。'); await s('聽說他每天\n都在練習\n就任典禮的演講呢。'); await r('沒想到連\n奧登巴克主教\n都有份。'); await s('我看，\n是他在背後\n操縱奧本夏瑪吧。\n聽說以後\n宮裡的魔法師，\n全部歸他管。'); }); K(13.8, 1.5, 'up', '巨畏宜', ['統治我們的\n不是修米絲殿下，\n是那個混帳。']).nm = 'ju';
  K(8.9, -1.7, 'down', '索雷', async a => { const s = t => say(a, '索雷', t); await s('廢物。\n全部都是廢物。'); if (!all() || !once(g, 'sore')) return; await C_('你說誰是廢物？', 'stern'); await s('這裡的騎士，\n有哪一個\n離開過首都？\n連一隻巴宜\n都沒抓過。'); await C_('你不也是騎士嗎？', 'calm'); await s('……對，真丟臉。\n獅子騎士團還在的時候，\n不是這個樣子的。'); await s('他們大可留在宮裡\n過好日子，\n卻自己跑到\n戰場上去流浪。'); await s('他們死掉的那一天，\n聖麗慈\n就已經完了。'); await D_('…………', 'worry'); });
}
