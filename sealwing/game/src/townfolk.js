// 馬達里的居民：每個人站在哪裡、說什麼。g.era＝演到第幾段（16 第一次來、17 回市民團前後、19 修道院出事之後）；g.done 記住做過的事
import { say, walk, wait, look, fade, toast, turn } from './director.js';
import { sfx } from './audio.js'; import { driver, night9 } from './moorfolk.js'; import { voices } from './maxfolk.js'; import { graze } from './sikafolk.js';
const D = '多倫', P = '派蒂亞';
const kit = g => ({ D_: (t, f = 'calm') => say(g.du, D, t, { face: f }), P_: (t, f = 'smile') => say(g.pa, P, t, { face: f }), late: g.era >= 19 });
const lines = (name, ...L) => async a => { for (const t of L) await say(a, name, t); };
const pay = (g, n) => { if (g.party.money < n) { toast(`錢不夠（要 ${n} 賽格，身上有 ${g.party.money} 賽格）`); sfx('no'); return false; } g.party.money -= n; sfx('coin'); return true; };

// ── 街上
export function people(g) {
  const { D_, P_, late } = kit(g), T = 'town', N = (who, x, z, d, name, L, o = {}) => g.npc(T, who, x, z, d, typeof L === 'function' ? L : lines(name, ...L), o);
  driver(g, 'town'); billy(g);
  N('man', -4.6, 8.4, 'right', '村民', ['像我們這種人啊，\n是進不了首都的。', '說是會發通行證……\n那麼貴的東西，\n誰買得起啊。']);
  N('wife', 12.6, 3.0, 'left', '村民', ['聽說以前在皇宮裡\n當秘書的人，\n就住在這個鎮上呢。'], { wander: 1.2 });
  N('elder', -13.2, 5.6, 'right', '村民', ['首都耶林的地底下，\n本來沒有那麼大的。', '為了抓從地下水道\n逃走的人，挖了又挖，\n才變成現在那樣。', '唉，錢都花到\n什麼地方去了。']);
  N('man', 21.0, 3.2, 'left', '村民', ['犯過罪的、來路不明的，\n都辦不了通行證。', '只有「乾淨」的人\n才可以進首都？\n哼，裡面才亂呢。'], { wander: 1.4 });
  N('elder', 1.5, -13.8, 'left', '村民', ['馬達里北邊的林子裡，\n住著一個怪老頭。', '聽說他養了些\n叫得出來的東西，\n路過的旅人\n常常被他追著打。'], { wander: 1 });
  N('wife', -8.4, -8.6, 'right', '村民', ['鎮上有誰病了，\n馬克斯都會去看。\n我也受過他照顧。', '可是他不愛跟人打交道。\n想見他，還得拜託\n守門的士兵呢。', '人是好人啦，\n就是難相處。']);
  N('priest', -5.0, -.6, 'down', '聖職者', ['兩種屬性撞在一起，\n會發揮很大的力量。', '要是五種力量\n全部聚在一起……\n會變成什麼樣子呢？']);
  N('maris', -14.4, -1.0, 'down', '馬里斯', async a => {
    const s = t => say(a, '馬里斯', t); if (!late || !g.done.refuse) return s('通行證就在這裡辦。\n嘿嘿，帶夠錢了嗎？');
    if (g.done.hint) return s('那位貴族小姐\n就住在旅館的二樓。\n嘴巴甜一點啊，嘿嘿。'); g.done.hint = 1; await s('嘿嘿，兩位。\n看你們走出來的臉色，\n就知道沒拿到，對吧？'); await D_('少管閒事。', 'annoyed'); await s('通行證哪有那麼好拿。\n與其找那個胖子，不如去找\n從首都來的人。'); await P_('從首都來的人……？', 'calm'); await s('對他們拍拍馬屁，\n機會還大一點。'); await s('旅館的二樓，\n正好住著一位貴族小姐。\n不去看看嗎？');
  });
  N('lida', 3.6, 1.0, 'down', '利達', async a => {
    const s = t => say(a, '利達', t); if (g.era >= 59) {
      const F_ = t => say(g.be, '菲奧林', t, { face: 'calm' }); if (g.be.mesh.visible && !g.done.herb) { g.done.herb = 1; await s('這位\n好帥的魔法師，\n要不要\n買我的花？'); await F_('聽到妳\n說我帥，\n不買不行\n了呢。'); g.emote(g.be, '?'); await wait(.7); await F_('……嗯？\n這朵花……'); await F_('小妹妹，\n這種花\n妳還有沒有？'); if (g.cl.mesh.visible) await say(g.cl, '克蕾亞', '怎麼了，\n菲奧林？', { face: 'calm' }); await F_('長得\n不太一樣，\n可是跟吳利特泉的\n甦生草\n是同一種。\n這是藥草喔。'); await F_('沒想到\n在這裡\n能找到。'); await F_('這麼漂亮、\n這麼香的花，\n可不可以\n一直\n賣給我們？'); await s('嗯……\n可是一個人\n只能買一朵，\n這是我的\n原則……'); await F_('我付\n十倍的錢。'); g.emote(a, '!'); await wait(.5); await s('……\n既然你都\n這麼說了，\n那就\n沒辦法囉！'); }
      if (!g.done.herb) return s('一個人一朵\n就夠了。\n你說對不對？'); await s('甦生草，\n一朵\n1000 賽格喔！'); return g.shop(['herb'], '利達的花'); }
    if (g.done.flower) { if (g.be.mesh.visible && !g.done.flowerb) { g.done.flowerb = 1; await say(g.be, '貝加路思', '嗯……\n這朵花……\n好像……\n在哪裡看過……？', { face: 'calm' }); g.emote(g.be, '?'); await wait(.9); await say(g.be, '貝加路思', '……想不起來。\n算了。', { face: 'smile' }); } await s('啊，你買過我的花了吧？\n我對每個人都只賣一朵。'); await s('一個人一朵就夠了。\n你說對不對？'); return D_('這個嘛……？', 'annoyed'); }
    await s('兩位看起來好親密喔。\n要不要買一朵花？'); await s('只要 100 賽格！'); if (await g.ask(['買一朵', '不用了'], { title: `身上有 ${g.party.money} 賽格` })) return s('這樣啊……\n改變主意的話，再來找我喔。'); if (!pay(g, 100)) return; g.done.flower = 1; g.gift({ flower: 1 }); await s('謝謝你！'); if (g.mateNow()) { await D_('這種東西\n到底有什麼用啊。', 'annoyed'); await P_('怎麼樣？嗯？\n很好看吧！', 'grin'); await D_('……女人的想法，\n真搞不懂。', 'annoyed'); }
  });
  N('boy', -3.2, 1.2, 'down', '捷恩', async a => {
    const s = t => say(a, '捷恩', t), bag = g.party.bag, map = async () => { for (; ;) { const n = await g.ask(['克萊曼慈礦山', '首都耶林', '賽比斯', '不問了'], { title: '想知道哪裡？' }); if (n === 0) await s('從加里德村\n一直往北邊走，\n就會看到礦山囉！'); else if (n === 1) await s('從馬達里往東走！\n先到的是西門，\n再往南走就是南門。'); else if (n === 2) await s('在首都的南邊。\n要走很久很久喔！'); else return s('隨時都可以來問我！'); } };
    if (g.done.candy) return map(); await s('我知道聖麗慈\n每一座城堡在哪裡喔！'); await D_('啊……是嗎。', 'annoyed'); await s('咦，你不相信？\n這是真的！'); await D_('那你說說看。', 'calm'); await s('請我吃東西，\n我就告～訴你。'); if (!(bag.candy > 0)) { await D_('……其實你根本\n不知道吧？', 'annoyed'); await s('哼！\n是你沒有錢吧！'); return; }
    if (await g.ask(['把糖果給他', '不給'])) return D_('…………', 'annoyed'); bag.candy = 0; g.done.candy = 1; sfx('item'); await s('哇！是糖果！\n看起來好好吃！'); await s('真好吃，謝謝你！\n好吧，我知道的\n全部告訴你！'); await map();
  }, { wander: .7 });
  if (late && !g.done.rumor) { N('man', 1.6, -5.6, 'left', '村民', ['……嚇死人了。']).gossip = 1; N('elder', -.2, -5.4, 'right', '村民', ['……你是不是看錯了？']).gossip = 2; }
  else if (late) N('man', 1.6, -5.6, 'left', '村民', g.era > 51 ? ['聽說\n法莉亞教徒的\n總本山\n被毀掉了！', '那些混蛋，\n總算遭到\n報應了。', '這樣一來，\n這個國家\n會不會\n太平一點？'] : ['一直往南、往西走，\n會看到一片藍色，\n我們都叫它「海」。', '那裡是沒有盡頭的懸崖。\n有一股奇怪的力量，\n從虛空開始守著這塊地。']);
  else N('man', 2.4, -5.6, 'down', '村民', ['首都好像\n出了什麼事的樣子。', '可是城門關得緊緊的，\n我們在外面，\n什麼都不知道啊。'], { wander: .8 });
}

// ── 比利和小鹿瑞咪（第四十段以後）：答應他 → 去西卡拉路上的牧場找 → 帶回來。原作沒拍到謝禮，金額和東西是暫定
function billy(g) {
  const m = g.town, pet = () => { const q = graze(g, m, 'odeer', 9.0, 5.2, { tall: 1.0, sw: .8 }); g.stills.splice(g.stills.indexOf(q), 1); m.rem = q; }; if (g.era < 40) return; if (m.rem) { m.rem.mesh.removeFromParent(); m.rem.shadow.removeFromParent(); m.rem = null; } if (g.done.billy) pet();
  g.npc('town', 'kid', 10.3, 5.3, 'down', async a => {
    const { dS, pS, cS, all } = voices(g), s = t => say(a, '比利', t);
    if (g.done.billy) { await s('瑞咪晚上\n都跟我一起睡！'); await s('爸爸說，\n再也不會\n把牠賣掉了。'); return; }
    if (g.done.fawn && all()) {
      g.done.billy = 1; await pS('比利！\n你看誰回來了？', 'smile'); await fade(1, .4); pet(); await wait(.3); await fade(0, .4); g.emote(a, '!'); await s('瑞咪……！\n是瑞咪！'); await s('腳上的蝴蝶結\n也還在！'); await cS('這次\n要好好\n照顧牠喔。', 'smile'); await s('嗯！\n謝謝你們！\n這個給你們。\n是我存了\n很久的！'); g.gift({ money: 1500, heal2: 3 }); await wait(.5); await pS('多倫，\n你在笑耶。', 'grin'); await dS('……沒有。', 'annoyed'); return;
    }
    if (g.done.bambi) { await s('瑞咪\n在賽比斯那邊的\n鹿場。'); await s('腳上綁著\n蝴蝶結，\n一眼就看得出來！'); return; }
    await s('嗚……\n嗚嗚……\n瑞咪……'); if (!all()) return;
    await pS('怎麼了？\n為什麼在哭？', 'worry'); await s('爸爸把瑞咪……\n賣到賽比斯的\n鹿場去了……'); await cS('瑞咪\n是誰？', 'calm'); await s('是我的小鹿。\n從牠出生\n就跟我在一起。'); await s('在馬車停的\n那個地方。\n牠的腳上\n綁著蝴蝶結，\n一眼就看得出來！'); await dS('……我們\n可不是\n找小鹿的。', 'annoyed'); await pS('沒問題！\n我們幫你找！', 'smile'); await dS('喂。', 'annoyed'); await s('真的嗎？\n謝謝姊姊！'); g.done.bambi = 1;
  });
}

// ── 屋子裡
export function inside(g, k) {
  const { D_, P_, late } = kit(g), N = (who, x, z, d, name, L, o = {}) => g.npc(k, who, x, z, d, typeof L === 'function' ? L : lines(name, ...L), o), bag = g.party.bag, both = () => !!g.mateNow();
  const till = (who, x, z, name, hi, goods, title) => N(who, x, z, 'down', name, async a => { await say(a, name, hi); await g.shop(goods, title); });
  if (k === 'mart') return void [till('keeper', 0, -2.3, '店主', '需要點什麼嗎？', ['heal', 'heal2', 'magic', 'revive'], '道具店'), N('girl', 3.0, .8, 'left', '諾里思', ['歡迎光臨。', '出遠門的話，\n【甦生藥】至少\n要帶一個在身上喔。'])];
  if (k === 'forge') return void [N('smith', -2.8, -2.2, 'down', '武器店主人', async a => { const s = t => say(a, '武器店主人', t), n = bag.ore || 0; if (n) { await s('等、等一下！\n你那顆石頭，\n是鐵之原石吧！'); await s(`一顆 1500 賽格，\n賣給我好不好？\n拜託啦！`); if (!await g.ask([`賣給他（${n} 顆）`, '先留著'], { title: `身上有 ${g.party.money} 賽格` })) { bag.ore = 0; g.party.money += 1500 * n; sfx('coin'); toast(`賣掉鐵之原石，得到 ${1500 * n} 賽格`, 2.6); return s('太好了！\n這下可以\n打出好東西了！'); } } if (bag.ice) { await s('……！\n這、這是\n冰石！\n我這輩子\n第一次摸到！'); await s('放在太陽下\n都不會化喔！\n讓我打成刀吧！\n工錢只要\n3000 賽格！'); if (g.party.money < 3000) await s('錢不夠啊？\n沒關係，\n等你籌到\n再來！'); else if (!await g.ask(['請他打成刀', '先留著'], { title: `身上有 ${g.party.money} 賽格` })) { bag.ice = 0; g.party.money -= 3000; (g.party.gear ||= []).push('icesw'); await fade(1, .5); sfx('hit'); await wait(.5); sfx('hit'); await wait(.7); await fade(0, .5); sfx('item'); toast('得到【冰之刀】', 2.6); return s('小心拿！\n刀身會\n冒白霜，\n可是握起來\n一點都不冰！'); } } await s('挑挑看啊～\n每一把都是好貨。'); await g.shop(['long', 'scimitar', 'broad', 'staff', 'rod'], '武器店'); }), till('keeper', .8, -2.2, '防具店主人', '武器再好，\n命只有一條喔。', ['helm', 'gilt', 'mail', 'mystic', 'cloak', 'hide', 'robe', 'boots', 'swift', 'skull', ...(g.era > 27 ? ['platina'] : [])], '防具店')];
  if (k === 'office') return void N('clerk', 0, -2.2, 'down', '管理官', async a => {
    const s = t => say(a, '管理官', t); if (g.done.refuse) return s('像你們這種人，\n就算拿幾千賽格來，\n也別想拿到通行證。\n聽懂了沒？');
    if (!late) { await s('有什麼事？'); if (!both()) return D_('……沒事。'); await D_('我要申請通行證。'); await s('一張 1000 賽格。'); await P_('怎麼這麼貴！\n誰會帶那麼多錢啊！', 'shout'); await s('你們怎麼籌錢，\n不關我的事。\n嫌貴，就別去首都。'); await P_('你說什麼！', 'shout'); await s('嘖……最近怎麼\n老是這些窮鬼來煩我。'); await s('說什麼城裡的人躲著，\n不看看外面的世界……\n還有個黃頭髮的男人說，\n城牆塌了反而比較好。'); await P_('…………', 'worry'); await D_('黃頭髮的男人……？\n難道是迪斯伯特？', 'stern'); return s('兩個人，2000 賽格。\n籌到錢再來吧。'); }
    if (!both()) return; await P_('我們帶錢來了！\n快點，給我通行證！', 'grin'); await D_('……你哪來這麼多錢？', 'annoyed'); await P_('嘿嘿，祕密！', 'grin'); await s('等一等。\n從小朋友開始。\n叫什麼名字？'); await P_('派蒂亞。', 'calm'); await s('住在哪裡？'); await P_('沒有。', 'calm'); await s('做什麼的？'); await P_('你到底想幹嘛？\n錢都拿來了，\n給我通行證不就好了！', 'shout'); await s('身分不明。\n不合格！'); await P_('你說什麼——！', 'shout'); await s('那邊那個白頭髮的。\n你叫什麼名字？'); await D_('…………', 'stern'); await s('我在問你的名字！'); await D_('你不需要知道。', 'stern'); await s('……什麼？'); await D_('算了。\n派蒂亞，我們走。', 'stern'); await P_('嗯……', 'worry'); await s('身分不明的人，\n休想踏進首都一步！\n聽清楚了沒有！'); await wait(.5); await D_('……你。\n過來一下。', 'calm'); await s('你算什麼東西——'); await walk(g.du, [0, -.55], 3); turn(g.du, 'up'); sfx('hit'); a.kneel(1); await wait(.7); await P_('哇！\n打得好，多倫！', 'grin'); await P_('……可是，\n我們的通行證怎麼辦？', 'worry'); await D_('總會有辦法的。', 'calm'); await fade(1, .4); a.kneel(0); await wait(.3); await fade(0, .4); g.done.refuse = 1;
  });
  if (k === 'atelier') return void N('painter', 1.2, -.4, 'down', '阿菲德', async a => {
    const s = t => say(a, '阿菲德', t), go = async () => { await s('正本帶來了嗎？\n……好，你等一下。\n馬上就畫給你。'); if (await g.ask(['付 300 賽格', '先等等'], { title: `身上有 ${g.party.money} 賽格` })) return; if (!pay(g, 300)) return s('沒錢的話，\n我也沒辦法呀。'); await fade(1, .6); await wait(.9); sfx('rattle'); await fade(0, .6); bag.pass0 = 0; g.done.pass = 1; g.gift({ pass: 1 }); await s('拿去吧。'); if (both()) await P_('哇！\n一模一樣耶！', 'shock'); await D_('……謝了。'); await s('該道謝的是我。\n好久沒賺過\n這麼輕鬆的錢了。'); };
    if (g.done.pass) return s('首都去過了嗎？\n聽說那裡的晚上很漂亮。'); if (bag.pass0 > 0) { if (g.done.copy) return go(); g.done.copy = 1; await D_('你說過，什麼東西都能\n畫得一模一樣，對吧？'); await s('當然。\n再難的畫，都拿來給我看看。'); await D_('通行證也可以嗎？'); await s('什麼？\n通行證？'); await D_('不行嗎？'); await s('……我從來沒想過耶，\n畫那種東西。'); await s('不過，可以試試看。\n算你 300 賽格就好。'); return go(); }
    await s('歡迎光臨。'); if (both()) await P_('哇……好厲害！\n這些都是叔叔畫的嗎？', 'shock'); await s('都是看著別人的畫\n畫出來的。'); await s('不管什麼，我都能\n畫得一模一樣。\n可是，我自己的畫……\n一張也沒畫過。'); await s('最近沒什麼生意。\n有賺錢的機會，\n記得告訴我啊。');
  });
  if (k === 'sinah' && g.era > 39) {
    const { dS, pS, cS, all } = voices(g); N('wife', 1.0, -.6, 'left', '哈宜', ['聽說三個妖精\n休息的地方，\n就在耶林附近。', '那裡開的花，\n連死去的人\n都救得回來……', '那朵花，\n能不能\n救救我的孩子呢？']); N('kid', -2.0, .8, 'left', '納丹', ['姊姊\n一直在生病。', '希望她\n早點好起來。']);
    N('sina', -3.2, -2.0, 'down', '西娜', async a => {
      const s = t => say(a, '西娜', t, { face: 'calm' }); await s('大地守護的地方……\n是不是\n在南邊？'); if (all()) await dS('南邊？', 'calm');
      await s('守護聖麗慈的，\n是愛利歐思的\n四根柱子。'); await s('東邊有湖，\n西邊有森林，\n南邊有山。'); await s('湖是水\n守護的地方，\n森林是樹\n守護的地方……'); await s('……北邊，\n還沒有\n傳來消息。'); if (all()) await cS('大地……\n是南邊的山。', 'calm');
      if (!g.done.coco) { await s('幻蟲\n還在樹林裡。\n牠睡著的時候，\n肚子\n也一直在叫。'); return; }
      await s('那隻很會吃的幻蟲\n不見了。\n好像有好心人\n幫我們除掉了。\n心情好多了。'); if (!all() || g.done.sina40) return; g.done.sina40 = 1;
      await dS('妳怎麼知道的？', 'calm'); await s('愛密莉亞姊姊\n告訴我的。'); await s('她說，\n每次來的客人\n都奇奇怪怪的，\n不過這次來的人\n看起來還不錯。'); await pS('多倫\n還不錯？\n到底是\n什麼樣的人啊？', 'grin'); await dS('妳現在\n是在惹我嗎？', 'annoyed');
      await s('馬克斯先生\n每個禮拜\n都會來看我。\n下次\n我會跟他說的。');
    }, { fixed: true }); return;
  }
  if (k === 'sinah') { N('wife', 1.0, -.6, 'left', '哈宜', ['這孩子到底怎麼了……', '一直說羅宜優克森林裡，\n有一隻叫阿米馬伊特的\n幻蟲正在長大……\n是不是燒糊塗了呢。', '要是馬克斯肯來\n看看她就好了……']); N('kid', -2.0, .8, 'left', '納丹', ['姊姊一直在生病。', '姊姊，\n你要快點好起來喔。']); N('sina', -3.2, -2.0, 'down', '西娜', async a => { const s = t => say(a, '西娜', t, { face: 'calm' }); if (!g.done.sinawin) { await s('可以幫我\n把窗戶打開嗎？'); await wait(.3); sfx('lid'); await wait(.6); g.done.sinawin = 1; await s('謝謝你。\n你們都是好人。'); } await s('幻蟲阿米馬伊特，\n正在羅宜優克西邊的盡頭\n慢慢長大。'); await s('牠看到什麼，\n就吃掉什麼……\n等牠醒過來，\n第一個會來的就是這裡。'); await s('在那之前，\n一定要有人阻止牠……'); if (both()) await P_('…………\n多倫，她說的是真的嗎？', 'worry'); }, { fixed: true }); return; }
  if (k === 'lucih') { N('wife', -2.4, -1.0, 'down', '露西阿', g.era > 39 ? ['聽說法莉亞教團的本部，\n在南邊的某個地方。', '要不是我走不開，\n我現在就去看看\n是不是真的！'] : ['在這個家裡出生的孩子，\n天生就有勇士的本質。', '我的兒子也不例外！']); N('boy', 1.6, .8, 'left', '艾林', async a => { const s = t => say(a, '艾林', t); await s('你們好！\n你們是冒險家嗎？'); await s('走遍全世界，\n一定很好玩吧！\n對不對？'); if (!both()) return D_('……沒那麼好玩。'); await P_('才不會呢。又累，\n又餓，睡也睡不好……', 'worry'); await P_('要是旁邊有個帥哥，\n那就開心多了！', 'grin'); await D_('……什麼意思？', 'annoyed'); await s('等我長大，\n也要去流浪！'); await s('我會好好練劍，\n照愛利歐思的意思，\n幫助有困難的人！'); await P_('好可愛的孩子喔。\n對不對，多倫？', 'smile'); await D_('……嗯。'); }); return; }
  if (k === 'sageh') {
    N('evan', -1.4, -.4, 'right', '宜凡', async a => { const s = t => say(a, '宜凡', t); if (!g.done.quarrel) { g.done.quarrel = 1; const b = g.sageh.folk.find(q => q.npc === 'smith'), r = t => say(b, '羅安', t); await s('真是個講不通的\n老頭子！'); await r('你才是\n瘋老頭子！'); if (both()) await D_('……怎麼了？'); await s('他叫我去找\n五種元素的原石！\n那種東西，\n要上哪裡去找！'); await r('路上要是撿到了，\n就賣給我吧。\n我會出個好價錢。'); } await s('這個世界，\n是由五種元素構成的。\n聽好了，背起來\n對你會很有幫助。'); await s('火燒成土，土裡生金，\n金化為水，水養樹木，\n樹木生火——這是相生。'); await s('火熔金，金砍木，\n木破土，土擋水，\n水滅火——這是相剋。'); await s('無論什麼時候，\n都不能忘記啊。'); });
    N('smith', 1.6, -.2, 'left', '羅安', ['只要有五種原石，\n我就煉得出黃金！', '……宜凡那傢伙\n懂什麼。\n找到了就賣給我吧。']); return;
  }
  if (k === 'cabin') {
    N('maid', -.6, -.8, 'down', '拉蒂兒', async a => { const s = t => say(a, '拉蒂兒', t); if (g.done.karen) return s('從拉林往北走，再沿著\n東邊的路一直走，\n就是我們以前的家。\n哉倫的事，拜託你們了。'); await s('我們以前住在\n離這裡很遠的山上。\n三個姊弟……很幸福。'); await D_('……講重點。', 'annoyed'); if (both()) await P_('多倫！', 'shout'); await s('有一天晚上，\n巴宜衝進了家裡。\n弟弟哉倫為了保護我們，\n一個人留在後面。'); await s('他只說了一句\n「我馬上就跟上」……'); await s('我們就在這裡等他。\n等了好幾年，\n他還是沒有來。'); await D_('…………'); await s('如果你們旅行的時候\n會經過那裡……\n能不能幫我們看一看？'); await D_('都過這麼久了，\n怎麼可能還……'); await s('求求你。\n就算只是確定\n他不在那裡了，也好。'); if (both()) await P_('你們家在哪裡？', 'calm'); await s('從拉林往北走，再沿著\n東邊的路一直走就到了。\n那裡很危險，\n千萬不要勉強。'); g.done.karen = 1; });
    N('girl', -2.0, -.4, 'down', '羅麗愛', ['哉倫……\n一定還活著。\n我是這樣相信的。']);
    N('kid', 2.8, 1.2, 'left', '小男孩', async a => { const s = t => say(a, '小男孩', t); if (g.done.candy) return s('那個糖果……\n捷恩說很好吃。\n嗚……'); if (bag.candy > 0) { await s('嗚……我的糖果……'); if (await g.ask(['還給他', '不還'])) return; bag.candy = 0; sfx('item'); if (both()) await P_('來，乖喔。\n還給你，不要哭了。', 'smile'); return s('壞叔叔……\n嗚……'); } await s('嗯……嘛……\n（正在吃糖果）'); if (await g.ask(['搶走糖果', '算了'])) return; g.gift({ candy: 1 }); await s('哎呀！\n幹嘛啦！\n嗚哇哇哇——！'); if (both()) await P_('多倫果然是流氓……', 'worry'); await D_('……不要這樣看我。\n我也不想啊。', 'annoyed'); }); return;
  }
  if (k === 'church') {
    N('suesa', 0, -2.6, 'down', '修絲', async a => {
      const s = t => say(a, '修絲', t); if (!(bag.letter > 0)) { if (!g.done.letter) return s('歡迎。\n是來接受愛利歐思的\n祝福嗎？'); await s('您聽過阿思達羅德\n這個人嗎？'); await s('傳說他躲在教團背後\n操縱一切。法莉亞教團\n能夠復活，就是靠他\n驚人的魔法。'); return s('五種屬性的魔法，他都會。\n很多人說……\n他也許不是人。'); }
      await s('歡迎。\n兩位是來接受\n愛利歐思的祝福嗎？'); await D_('我從阿德修道院來，\n送一封信。'); await s('阿德修道院……？\n是什麼事呢？'); bag.letter = 0; sfx('item'); await wait(.8); await s('嗯…………\n這件事，可不好辦呢。'); await s('請等一下。\n奧登巴克主教\n剛好來了這裡，\n我直接去問他比較好。'); await D_('奧登巴克主教……？', 'stern'); a.fixed = true; await walk(a, [[2.2, -2.4], [7.2, -2.2], [10.2, -.9]], 3.4); await wait(1.4); await walk(a, [[7.2, -2.2], [2.2, -2.4], [.2, -2.5]], 3.4); a.moving = false; a.dir = 'down'; a.sync(0); await s('奇怪……\n剛才明明還在的。'); await s('可能暫時出去了吧。\n不管怎麼樣，這封信\n我會交給他的。'); await D_('…………', 'stern'); await s('我一定會交到\n他的手上，\n請您放心。'); await D_('…………', 'calm'); g.done.letter = 1; toast('把【院長的信】交給了修絲');
    });
    N('priest', -5.0, 2.4, 'right', '聖職者', ['阿思達羅德，\n聽說是個邪惡的魔法師。\n可是沒有人見過\n他的真面目。', '還有人說，\n只要看到他的臉，\n就會變成石頭呢。']); N('elder', 2.6, 4.2, 'up', '村民', ['願愛利歐思\n保佑我們……']); return;
  }
  if (k === 'inn') {
    N('keeper', 3.4, -3.0, 'down', '旅館老闆', async a => { const s = t => say(a, '旅館老闆', t); if (late && g.done.water === 1) { await D_('……給我一杯水。', 'annoyed'); await s('水？\n啊，是二樓那位小姐吧。\n辛苦你了。'); g.done.water = 2; toast('拿到了一杯水'); sfx('item'); return; } const cost = g.era > 27 ? 50 : 20; await s(cost > 20 ? '歡迎光臨，客人。\n要住一晚嗎？\n這麼多人，\n算你們 50 賽格。' : '歡迎光臨，客人。\n要住一晚嗎？\n兩個人 20 賽格。'); if (await g.ask(['住一晚', '不用了'], { title: `身上有 ${g.party.money} 賽格` })) return; if (!pay(g, cost)) return; await fade(1, .7); g.rest_(); await wait(1); await night9(g); sfx('heal'); await fade(0, .7); await s('睡得還好嗎？\n路上小心啊。'); toast('HP 和 AP 都恢復了！'); });
    N('girl', 1.0, 1.0, 'right', '店員', ['二樓住了一位\n從首都來的貴族小姐，\n難伺候得不得了。', '雖然會給賞錢，\n可是我寧可\n不要那些錢……\n累死我了。'], { wander: 1 });
    N('maid', -3.4, .6, 'left', '愛瑞斯', ['你們好。\n你們也是旅行者嗎？', '我在找吳利特泉。\n聽說那裡長的藥草，\n連死去的人\n都能救活呢。']);
    N('man', -5.8, 1.0, 'right', '酒客', ['隔壁桌那個人，\n好像走過很多地方。\n聽說在找什麼藥……', '嗝……\n酒真好喝。']);
    N('elder', 1.0, 3.0, 'left', '賽伊門', async a => { const s = t => say(a, '賽伊門', t); await s('喂，旅行者。\n聽過這個故事嗎？'); await D_('……隱藏的預言？'); await s('愛利思娜的五首預言，\n還不完整。'); await s('要加上那首\n被藏起來的預言，\n才算是真正完成。'); await s('能把預言\n連接起來的人，\n就是實現預言的人。\n怎麼樣，有興趣嗎？'); if (both()) await P_('好像很好玩耶！', 'grin'); await D_('沒興趣。', 'annoyed'); if (both()) await P_('多倫！\n你這個人怎麼這樣啊！', 'shout'); });
    N('witch', 7.0, 2.6, 'left', '魔法師', async a => { const s = t => say(a, '魔法師', t); await s('為了不讓巴宜靠近村子，\n我好不容易學會了\n「發現」的魔法。'); await s('想找什麼，\n就能看見什麼喔。\n……結果白忙一場。'); if (both()) await P_('為什麼呢？', 'calm'); await s('人類的眼睛，\n只看得到人類。\n別的種族，\n一個都看不見。'); if (both()) await P_('那真是太可惜了……', 'worry'); });
    N('smith', 5.0, 2.6, 'right', '藥劑師', async a => {
      const s = t => say(a, '藥劑師', t), d = g.party.list[1]; if (g.done.bet) return s('說好了，只有一次。\n想兩種都吃？\n那可不行。'); await s('喂，朋友。\n要不要跟我賭一把？'); await D_('賭？'); await s('很簡單。我手上有\n白色和黑色兩顆藥，\n你選一顆吃下去。'); await s('白色的，一定有幫助。\n雖然只有一點點。'); await s('黑色的嘛……\n撐得住的人會變強。\n撐不住的人……哈哈。\n放心，死不了。'); await s('賭金 500 賽格。\n只有一次機會喔。'); const n = await g.ask(['吃白色的藥', '吃黑色的藥', '不賭'], { title: `身上有 ${g.party.money} 賽格` }); if (n < 0 || n > 1) return s('想賭的時候，\n隨時來找我。'); if (!pay(g, 500)) return; g.done.bet = 1; await wait(.6);
      if (n === 0) { d.hpMax += 5; d.hp += 5; sfx('heal'); toast('多倫的最大 HP 增加了 5 點'); await s('怎麼樣？\n我可沒騙你。'); } else if (d.lv >= 10) { d.atk += 4; sfx('heal'); toast('多倫的攻擊增加了 4 點！'); await s('喔喔……撐過來了！\n了不起，了不起！'); } else { d.hp = 1; sfx('hit'); g.du.flash.value = 1; await wait(.16); g.du.flash.value = 0; toast('多倫的 HP 只剩下 1 點……'); await D_('呃……！', 'annoyed'); await s('哎呀，太早了一點。\n等級 10 的人\n應該撐得住的說。\n哈哈！'); }
    });
    if (!late) { const al = g.npc('inn', 'alus', -1.6, 3.2, 'up', async a => { const s = (t, f = 'calm') => say(a, '阿路思', t, { face: f }); if (g.done.metalus) return s('…………'); g.done.metalus = 1; await s('咦！', 'tense'); await D_('…………'); await s('…………'); if (both()) await P_('（多倫，那個人……\n是不是在哪裡見過？）', 'worry'); await D_('……走吧。'); }); al.dir = 'up'; al.sync(0); } return;
  }
  if (k === 'innup') return void N('elicia', 5.2, -1.6, 'down', '愛利西阿', async a => {
    const s = t => say(a, '愛利西阿', t); if (!late || !g.done.hint) { if (g.done.elicia) return s('對我有興趣嗎？\n幹嘛一直找我說話？'); g.done.elicia = 1; await s('真是個\n讓人受不了的村子……'); return s('你是什麼人？\n對我有興趣嗎？'); }
    if (g.done.pass || bag.pass0 > 0) return s('幹嘛一直找我說話？\n真是不懂禮貌。'); if (bag.neck > 0) { await s('找到啦……\n辛苦你了。'); bag.neck = 0; await s('我也沒什麼東西\n可以給你……\n這張通行證，拿去吧。\n哈哈哈！'); g.gift({ pass0: 1 }); await wait(.8); if (both()) await P_('只有一張……\n我們有兩個人耶。', 'worry'); return D_('……我記得鎮上\n有個什麼都能畫的傢伙。'); }
    if (!g.done.water) { g.done.water = 1; await s('喂，\n可以拿杯水給我嗎？'); await D_('我不是你的僕人。', 'annoyed'); await s('我知道啊。\n我又沒說你是。\n我只是叫你拿水而已，\n不是嗎？'); await D_('…………', 'annoyed'); return s('快點拿來呀。'); } if (g.done.water === 1) return s('水呢？\n跟樓下的老闆要\n不就好了。');
    if (!g.done.askneck) { g.done.askneck = 1; g.done.water = 3; await s('辛苦了。\n你還滿聽話的嘛。'); await D_('…………', 'annoyed'); await s('對了。\n我從耶林來這裡的路上，\n弄丟了一條項鍊。'); return s('可以幫我\n找回來嗎？'); } return s('項鍊還沒找到嗎？\n從馬達里往東，\n就是我來的那條路。');
  });
}
