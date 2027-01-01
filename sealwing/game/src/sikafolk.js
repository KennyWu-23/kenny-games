// 西卡拉一帶的人：首都南門的守門人、牧場、樹精靈、村民、三個小孩、守塔的拉德和奧利波。照原作影片 13、15 的內容重寫
// g.done：dry 見過樹精靈、dryad 樹精靈自由了、trio 打過小孩的召喚獸、bambi 答應幫比利找小鹿、fawn 找到小鹿了、piggy 找到撲滿了。g.era：42～44 白天、52 塔燒掉以後的早上
import { say, toast, wait, fade, turn, look, walk, shake } from './director.js';
import { sfx } from './audio.js';
import { burst } from './fx.js';
import { kit, once, pay, lodge, school } from './sebfolk.js';
import { driver } from './moorfolk.js';
import { PENS, KIDS, TOWER, sikaForm } from './sikara.js';
const F = '菲奧林', L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
const K = g => { const k = kit(g); return { ...k, F_: (t, f = 'calm') => say(g.be, F, t, { face: f }), fi: () => g.era > 51 && g.be.mesh.visible }; };

// ── 首都南門
export function gatefolk(g) {
  g.npc('sgate', 'jel', -2.2, -1.2, 'down', async a => { const s = t => say(a, '捷萊特', t), { D_, all } = K(g); if (g.era > 51) { await s('南邊的天空\n紅了一整個晚上。\n……是你們吧？'); await s('巴克隊長\n一聽到消息，\n連鎧甲\n都沒扣好\n就衝出去了。'); return; } if (all() && once(g, 'jelgate')) { await s('我當了\n這麼多年的賊，\n真沒想到\n有一天\n會站在門口\n守城。'); await D_('很適合你啊。', 'grin'); await s('……哼。\n現在誰來守\n都一樣。\n能拿得動刀的，\n就得出一份力。'); await s('往南走\n要小心。\n那邊的村子，\n太平靜了。'); return; } await s('巴宜再來，\n我們也擋得住。\n你們放心去吧。'); }, { fixed: true });
  g.npc('sgate', 'mil', 2.2, -1.2, 'down', L('市民團員', '守西倫森林\n很重要。\n不過現在，\n守住這道門\n更重要。', '隊長不在，\n我們\n也不會偷懶的！'), { fixed: true });
}

// ── 牧場的動物：站著，慢慢低頭吃草再抬起來，偶爾換個方向。腿不會動，所以不走路
export function graze(g, m, name, x, z, o) { const q = g.critter(m, name, x, z, { n: 3, ...o }); q.npc = name; q.face = d => { q.mesh.scale.x = Math.abs(q.mesh.scale.x) * (d < 0 ? 1 : -1); }; q.face(o.to || -1); let c = 2 + Math.random() * 5, low = Math.random() * 20 | 0; const t = setInterval(() => { if (!q.mesh.parent) return clearInterval(t); low = (low + 1) % 24; q.cell(low < 12 ? 0 : low === 12 || low === 23 ? 1 : low % 6 === 2 ? 1 : 2, 0); if (g.mode === 'play' && (c -= .3) < 0 && low < 12) { c = 3 + Math.random() * 6; if (!q.hold) q.face(Math.random() < .5 ? -1 : 1); } }, 300); return q; }
const PIG = { tall: 1.0, sw: 1.0 }, COW = { tall: 1.55, sw: 1.7 }, DEER = { tall: 1.0, sw: .8 };
export function ranchfolk(g, m) {
  const { D_, P_, A_, C_, all } = K(g); for (const q of m.beasts || []) { q.mesh.removeFromParent(); q.shadow.removeFromParent(); } const [px, pz] = PENS.pig, [cx, cz] = PENS.cow, [dx, dz] = PENS.deer, H = m.beasts = []; const pigs = [[-3.6, -1.2], [1.4, -2.2], [-.4, .6], [2.6, 1.0], [-5.0, 1.6], [-1.4, 2.8]].map(([x, z], i) => graze(g, m, 'opig', px + x, pz + z + .6, { ...PIG, to: i & 1 ? 1 : -1 })); H.push(...pigs, graze(g, m, 'ocow', cx - 1.2, cz + 1.4, COW), graze(g, m, 'ocow', cx + 2.6, cz - .8, { ...COW, to: 1 })); const fawn = !g.done.fawn && graze(g, m, 'odeer', dx + 1.2, dz + 1.2, DEER); if (fawn) H.push(fawn);
  for (const q of H) g.stills.splice(g.stills.indexOf(q), 1);      // 換場景時不要跟著收起來：牠們一直住在這裡
  const spot = (x, z, r, use, off) => g.spots.push({ map: m, x, z, r, get off() { return off?.(); }, use });
  if (!m.penned) { m.penned = 1;
    pigs.forEach((q, i) => spot(q.x, q.z + .3, 1.0, async () => { if (i === 3 && !g.done.piggy) { g.mode = 'cut'; g.halt(); sfx('coin'); q.mesh.rotation.z = .1; await wait(.12); q.mesh.rotation.z = 0; g.done.piggy = 1; if (all()) { g.emote(g.pa, '!'); await P_('這隻豬……\n叮叮噹噹的！', 'shock'); await P_('哇，\n是撲滿！\n是錢耶！', 'grin'); } g.gift({ money: 3000 }); await wait(.5); if (all()) await D_('……牠自己\n知道嗎？', 'calm'); g.resume(); return; } if (i === 3) return toast('是豬撲滿。肚子已經空了，牠看起來鬆了一口氣。', 3); sfx('grind'); toast(['豬瞪了你一眼。', '噗嚕噗嚕。牠在吃東西，不想理人。', '這隻豬沒有響。', '', '摸起來很暖。是真的豬。', '牠把鼻子湊過來聞了聞，又走開了。'][i], 2.4); }));
    spot(cx - 1.2, cz + 2.0, 1.3, () => toast('乳牛慢慢嚼著草，尾巴甩來甩去。', 2.6)); spot(dx + 1.2, dz + 1.6, 1.5, async () => { if (!g.done.bambi || !all()) return toast('一隻小鹿。腳上綁著紅色的蝴蝶結。', 3); g.mode = 'cut'; g.halt(); await P_('腳上有蝴蝶結！\n就是牠！', 'smile'); await C_('比利說的\n小鹿，\n找到了。', 'smile'); g.emote(g.al, 'note'); await A_('走吧，\n我們帶你\n回家。', 'smile'); await fade(1, .5); g.done.fawn = 1; fawn.mesh.visible = fawn.shadow.visible = false; await wait(.3); await fade(0, .5); toast('小鹿跟在後面走。帶牠回馬達里找比利吧。', 3.2); g.resume(); }, () => !!g.done.fawn); }
  g.npc('ranch', 'buck', .4, -3.8, 'down', async a => { const s = t => say(a, '牧場主人', t); if (once(g, 'rancher')) { await s('喔，\n有客人？'); await s('巴宜來鬧過\n好幾次了。\n可是啊，\n只要那群豬\n一起衝出去，\n連加高宜\n都會逃走。'); if (all()) await D_('……豬？', 'shock'); } await s('你問那隻小鹿？\n前陣子\n自己跑來的。\n腳上綁著蝴蝶結，\n一定是誰家養的。'); }, { wander: 1.2 });
}

// ── 樹精靈德萊伊恩：首都南邊直路旁的老樹
export const TREE = [11.6, 4.5];
export function treefolk(g) {
  if (g.era < 31) return; const { D_, P_, A_, C_, all } = K(g), m = g.sroad;
  g.npc('sroad', 'dryad', ...TREE, 'down', async a => {
    const s = t => say(a, '德萊伊恩', t); if (!all()) return s('你好。\n天氣真好呢。');
    if (g.done.dryad) { if (once(g, 'dryad2')) { await P_('咦，\n你還在這裡啊？\n不是已經\n可以走了嗎？', 'calm'); await s('身體\n已經自由了。\n可是……\n我還不想\n離開這裡。'); await s('在這棵樹旁邊，\n好像\n還聽得到\n媽媽的聲音。'); await D_('那我那把刀\n不就白費了。', 'annoyed'); g.emote(g.pa, '…'); await P_('多倫！', 'shout'); } else await s('風一吹，\n葉子就會\n跟我說話喔。'); return; }
    if (once(g, 'dry')) { await s('你好。\n天氣真好呢。'); await P_('你好！\n你在這裡\n做什麼呀？', 'smile'); await s('咦？\n……沒什麼，\n沒做什麼啊。'); await P_('一直站在路邊，\n會被加高宜\n吃掉的喔。', 'worry'); await s('也對。\n可是我\n離不開這棵樹。'); await s('這棵樹\n是我的母親。\n我是從樹上\n生出來的。'); await s('我的身體\n還沒長好，\n母親\n就先過世了。'); await P_('……是樹\n枯掉了？', 'worry'); await s('嗯。\n所以我的下半身\n還是樹枝，\n動不了。'); await D_('要不要我幫你\n把樹枝砍掉？', 'calm'); g.emote(a, 'sweat'); await s('……那個……\n不、不用了。'); await P_('多倫！', 'shout'); await D_('開玩笑的。', 'grin'); }
    await s('有一把刀，\n叫做尼普。\n它傷不了\n植物的心。'); await s('用它來剪，\n我就不會痛，\n可以\n離開這棵樹。'); const have = g.party.gear.includes('nip') || g.party.list.some(d => d.eq?.weapon === 'nip'); if (!have) { await s('聽說\n在波移富士山上。\n如果你們找到了，\n可以來\n救救我嗎？'); await D_('……我會\n考慮看看。', 'calm'); await s('我會報答的。\n你們裡面\n有一位\n是樹屬性的人吧？\n我可以分給他\n一點力量。'); return; }
    if (await g.ask(['用尼普刀幫他剪開', '等一下再說'], { title: '刀會留在樹上，拿不回來' })) return s('沒關係。\n我會在這裡等。\n反正\n我也去不了\n別的地方。');
    const i = g.party.gear.indexOf('nip'); if (i >= 0) g.party.gear.splice(i, 1); else { const d = g.party.list.find(d => d.eq?.weapon === 'nip'), q = g.party.gear.findIndex(x => ['saber', 'broad', 'scimitar', 'long'].includes(x)); d.eq.weapon = q >= 0 ? g.party.gear.splice(q, 1)[0] : 'long'; } g.done.dryad = 1; await walk(g.al, [a.x - .9, a.z + .7], 2.4); turn(g.al, 'right'); await A_('不要動喔。\n一下子就好。', 'calm'); sfx('slash'); await wait(.3); sfx('snap'); for (let n = 0; n < 24; n++) burst(m.air, a.x + Math.cos(n) * .6, .3 + n * .05, a.z + .2, { n: 2, v: .5, up: 1.1, g: .5, size: .08, life: 1.2, color: [0xa8e070, 0xe8ffb0], glow: 2 }); await wait(.8); await s('啊……！\n動了，\n我的腳動了！\n我自由了！'); await P_('太好了耶！', 'smile'); await s('謝謝你。\n這是\n媽媽留給我的力量。\n請你\n好好用它。'); sfx('charge'); for (let n = 0; n < 26; n++) { const q = n * .6; burst(m.air, g.al.x + Math.cos(q) * .6, .1 + n * .06, g.al.z + Math.sin(q) * .3, { n: 2, v: .1, up: .9, g: -.4, size: .08, life: .9, color: [0xa8f080, 0xffffff], glow: 2.8 }); await wait(.03); } sfx('item'); g.who('alus').skills.push('leaf'); toast('阿路思學會了特技【樹靈斬】', 3); await wait(1.2); await A_('手心\n暖暖的……\n謝謝你。', 'smile'); await s('祝你們\n一路平安。'); }, { fixed: true, tall: 1.9 });
}

// ── 果樹園：躲在樹下的三個小孩
export function orchfolk(g) {
  g.npc('orch', 'elder', 8.6, -2.2, 'down', L('果農', ...(g.era > 51 ? ['橘子還在長。\n塔燒掉了，\n橘子\n還是會長。', '……我種了\n一輩子的橘子，\n只看過\n這件事\n沒有騙我。'] : ['今年的橘子\n特別甜。\n因為這裡\n是受到祝福的\n地方嘛。', '要吃自己摘。\n反正\n每年都\n吃不完。'])), { wander: 1.0 });
}

// ── 塔門：白天有人守著，晚上才溜得進去
export async function TOWERDOOR(g) {
  if (g.era > 51) { toast('門燒得只剩下鐵框，裡面塌下來了，進不去。', 3); await wait(.2); return; } if (sikaForm(g) === 1) return true;
  const a = (g.sika.folk || []).find(a => a.npc === 'rad'); if (!a) return; if (!K(g).all()) { await say(a, '拉德', '對不起，\n外人\n不能進去。'); return; } await rad(g)(a);
}
const rad = g => async a => { const s = t => say(a, '拉德', t), { D_, P_, all } = K(g); if (all() && once(g, 'rad')) { await s('這裡是\n神聖的地方，\n請不要\n隨便靠近。'); await P_('嗯……\n這座塔\n好漂亮喔。\n要不要進去\n看看？', 'smile'); await s('你們\n要去哪裡？'); await P_('這個……', 'worry'); await D_('進去\n看一看而已。', 'calm'); await s('對不起，\n外人不能進去。'); await D_('為什麼？', 'annoyed'); } await s('這裡是我們的\n聖殿。\n不讓外人進去，\n是這個村子\n小小的規矩。'); if (await g.ask(['好吧', '不要'], { title: '希望你們尊重這裡的規矩' })) { await s('…………'); await s('……請不要\n讓我為難。'); } else await s('謝謝你們\n的體諒。'); };

// ── 村子裡
export function people(g, m) {
  const F0 = sikaForm(g), N = (w, x, z, d, n, t, o) => g.npc('sika', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), { D_, P_, A_, C_, B_, F_, all, fi } = K(g), [tx] = TOWER;
  if (F0 === 1 || F0 === 2) return; driver(g, 'sika');
  if (F0 === 3) return morning(g, N);
  const spy = g.era > 43;                                                // 已經知道村子的秘密了：同樣的笑臉，聽起來不一樣
  N('rad', tx - 1.5, -13.5, 'down', '拉德', rad(g), { fixed: true });
  N('olive', tx + 1.7, -13.3, 'down', '奧利波', ['我是打掃\n這座塔的人。', '除了我，\n還有好多人\n在裡面打掃。\n塔很高嘛。', ...(spy ? ['……你問\n都在掃什麼？\n灰塵啊。\n還會有什麼？'] : ['那麼，\n再見囉。'])], { fixed: true });
  N('man', -19.6, 8.8, 'right', '村民', spy ? ['還沒走啊？', '……啊，\n我是說，\n歡迎你們\n多住幾天。'] : ['你有沒有聽過\n阿思達羅德的故事？', '每個人說的\n都不一樣。\n全部是猜的，\n沒有一個\n是對的。'], { wander: 1.0 });
  N('wife', -3.4, 11.6, 'right', '村民', ['這裡\n什麼都不缺，\n也沒有\n巴宜來搗亂。', '大家每天\n都過得很幸福。\n世界上\n哪裡找得到\n這麼好的樂園呢？', ...(spy ? ['……你說\n是不是？\n你說\n是不是啊？'] : [])], { wander: .8 });
  N('old', 9.2, 9.8, 'down', '老人', ['耶林的貴族，\n應該也不會\n過得比我們\n更幸福。', '我很喜歡\n這個村子。\n死也要\n死在這裡。'], { wander: .7 });
  N('und2', 16.8, 9.2, 'left', '少年', async a => { const s = t => say(a, '少年', t); await s('東邊的城堡裡，\n有一把劍，\n劍裡面\n住著精靈。\n你聽過嗎？'); await s('那把劍\n會自己選主人。\n只有\n打贏精靈的人，\n才拿得走。'); await s('有人去挑戰，\n受了很重的傷。\n也有人\n沒有回來。'); if (all() && once(g, 'swordtale')) { await D_('一把劍，\n架子\n也太大了吧。', 'annoyed'); await s('……可以\n這樣講嗎？'); } await s('一定要去的話，\n往北走到\n羅德索移，\n再往東。\n看到往南的路，\n一直走\n就是了。'); }, { wander: .9 });
  N('girl', -21.6, -7.0, 'down', '阿潔', ['前幾天晚上，\n北邊的森林裡\n有一棵樹\n被閃電打中了。', '亮得像白天，\n我都嚇醒了。', '樹上好像\n有什麼東西。\n加高宜\n在那附近\n走來走去，\n我不敢靠近。', '……我好像\n聽到\n有人在罵人。'], { wander: .8 });
  N('lida', -4.6, -8.6, 'down', '村民', ['這座塔\n是我們的驕傲。', '對我們來說，\n它就是聖殿。'], { wander: .8 });
  N('frans', 20.6, -7.0, 'left', '村民', async a => { const s = t => say(a, '村民', t); await s('聖麗慈\n東北邊的城堡裡，\n藏著愛利思娜的\n寶物。'); if (all() && once(g, 'treasure')) { g.emote(g.pa, '!'); await P_('真的嗎？\n多倫，\n是寶物耶！\n愛利思娜的寶物！', 'grin'); await D_('別一聽到寶物\n就跳起來。', 'annoyed'); } }, { wander: .8 });
  N('anni', 23.6, 9.0, 'left', '村民', ['聽說\n這個世界的盡頭\n是一片懸崖。\n你知道嗎？', '掉下去的話，\n會掉到\n哪裡去呢？'], { wander: .8 });
}
// 塔燒掉以後的早上
function morning(g, N) {
  const { D_, P_, A_, C_, F_, all, fi } = K(g), gang = () => all() && fi();
  N('man', -19.6, 8.8, 'right', '村民', ['是你們！\n是你們\n毀了我們的聖殿！', '走！\n快點\n離開這裡！'], { fixed: true }); N('wife', -2.6, 12.6, 'up', '村民', ['卡莉蓮恩……\n請您\n回到我們身邊……'], { fixed: true }); N('old', 9.2, 9.8, 'down', '老人', ['我們的樂園\n沒有了。', '從今天開始，\n巴宜\n也會來這裡了。'], { fixed: true }); N('frans', 20.6, -7.0, 'left', '村民', ['聖麗慈\n這下完了！\n會掉進\n沒有底的\n洞裡去！', '卡莉蓮恩\n一定會\n替我們報仇的！'], { fixed: true }); N('lida', -4.6, -8.6, 'up', '村民', ['整個世界\n都要毀掉了……', '祂在\n詛咒我們……'], { fixed: true }); N('anni', 23.6, 9.0, 'left', '村民', ['聽說\n這個世界的盡頭\n是一片懸崖。', '……我們現在，\n是不是\n就站在上面？'], { wander: .8 });
  N('girl', -21.6, -7.0, 'down', '阿潔', ['北邊森林裡\n那棵被閃電\n打中的樹，\n加高宜\n還圍在那裡。', '聲音\n我也還聽得到。\n……好像\n越罵越兇了。'], { wander: .8 }); N('und2', 16.8, 9.2, 'left', '少年', ['東邊城堡裡\n那把有精靈的劍，\n你們還想去嗎？', '最好不要。\n……可是，\n如果是你們，\n說不定\n打得贏。'], { wander: .9 });
  N('rad', 2.4, -12.6, 'up', '拉德', async a => { const s = t => say(a, '拉德', t); await s('是你們……\n把卡莉蓮恩\n趕走的吧。'); await s('滾！\n快點給我\n滾開！'); if (gang() && once(g, 'rad52')) { await D_('你這混——', 'stern'); await C_('多倫！\n……算了。\n走吧。', 'worry'); } }, { fixed: true });
  N('olive', 7.0, -11.8, 'down', '奧利波', async a => { const s = t => say(a, '奧利波', t); if (!gang() || g.done.olive) { await s('加油囉。\n你們\n還有希望的。'); return; } g.done.olive = 1; await s('騎士從城裡來，\n把我工作的地方\n弄成\n這個樣子。'); await D_('工作的地方？\n妳以為\n那裡是什麼地方？', 'annoyed'); await s('法莉亞教團啊，\n我知道。\n可是對我來說，\n就是\n餬口的地方。'); await A_('……真的\n很對不起。', 'worry'); await s('不用。\n我早就知道\n會有這一天。'); await s('大家都活在\n和平的夢裡。\n夢醒了，\n如此而已。'); await D_('妳看過\n卡莉蓮恩嗎？', 'calm'); await s('怎麼可能。\n她是這裡的神。\n你看得到\n神嗎？'); await s('聽說一開始\n長得像一顆蛋，\n後來\n慢慢長大。'); await s('她從來\n不肯露臉。\n一定是長得\n又醜又可怕，\n你不覺得嗎？'); g.emote(g.al, 'sweat'); await A_('……啊……\n這、這個嘛……', 'tense'); await F_('很合理的推論。'); await D_('有可能。', 'calm'); await C_('說不定呢。', 'calm'); await P_('一定是！', 'smile'); await A_('…………', 'worry'); await s('現在想起來，\n塔裡有一個女人，\n老是\n一個人走來走去。'); await s('她應該是\n卡莉蓮恩的\n分身吧。\n看起來\n沒什麼力氣，\n好像輕輕一碰\n就會不見。'); await s('她一定\n還沒站穩。\n……加油。\n你們\n還有希望的。'); });
}

// ── 屋子裡
export function inside(g, k) {
  const { D_, P_, A_, C_, B_, F_, all, five, fi } = K(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), late = g.era > 51, hate = '……買完\n就快點走。';
  if (k === 'kgoods') return N('clerk', 0, -2.2, 'down', '道具店', async a => { await say(a, '道具店', late ? hate : '歡迎光臨！\n我們村子裡\n很少有人受傷，\n藥\n都放到積灰塵了。'); await g.shop(['heal2', 'heal3', 'magic2', 'magic3', 'revive'], '道具店'); });
  if (k === 'karms') return N('keeper', 0, -2.2, 'down', '裝備店', async a => { await say(a, '裝備店', late ? hate : '歡迎光臨。\n劍和鎧甲啊……\n老實說，\n在這裡\n沒有人會買。'); if (!late && all() && once(g, 'karms')) await D_('那你靠什麼\n吃飯？', 'calm'), await say(a, '裝備店', '…………\n塔裡的人\n會來拿。'); await g.shop(['flowerb', 'saber', 'scepter', 'gmail', 'pmail', 'hhelm', 'dcape', 'wcape', 'wboots'], '武器和防具'); });
  if (k === 'kmagic') {
    N('tomas', -1.6, -2.3, 'down', '托馬斯', a => school(g, a, '托馬斯', late ? '…………\n要學什麼？' : '對魔法\n有興趣嗎？', [['hell', 'claire', '地獄火球', 6000], ['aid', 'claire', '援隊術', 2000], ['aid', 'patia', '援隊術', 2000], ['cure', 'begg', '恢復術', 500]], async s => { if (late) return s('……我還是\n想見他\n一面。\n以魔法師的\n身分。'); if (!all() || g.done.tomas) { await s('阿思達羅德……\n以一個\n魔法師來說，\n我很想\n見他一面。'); return; } g.done.tomas = 1; await s('你們對\n阿思達羅德\n有什麼看法？'); await C_('你是說，\n跟修曼特爵爺\n一起讓卡莉蓮恩\n復活的\n那個魔法師？', 'stern'); await s('是。\n不過，\n妳有沒有\n這樣想過？'); await s('從古到今，\n沒有人\n比得上愛利思娜。\n只有他，\n算得上\n是她的對手。'); await C_('愛利思娜\n救了聖麗慈。\n他是害了\n聖麗慈的人。\n哪裡\n算得上對手！', 'shout'); await s('……說得對。\n可是只看魔法，\n那樣的力量，\n難道\n不值得尊敬嗎？'); await C_('只會追求力量的，\n不是真正的\n魔法師。', 'stern'); await s('……等妳\n再往前走幾步，\n想法自然\n會改變的。\n我們\n好像談不來。\n真可惜。'); }), { fixed: true });
    return N('leiyin', 3.0, 2.1, 'left', '雷尹', late ? leiyin52(g) : ['我不覺得\n阿思達羅德\n有那麼厲害。', '……老實說，\n我對這個村子\n也有一點\n不滿意的地方……', '啊，\n不要跟別人說。']); }
  if (k === 'kmayor') return N('mayor', .6, -1.9, 'down', '村長', async a => { const s = t => say(a, '村長', t); if (late) return mayor52(g, a, s); await s('歡迎歡迎，\n遠來的客人！\n歡迎來到\n西卡拉。'); if (!all() || g.done.kmayor) { await s('這裡是\n被祝福的地方。\n請好好\n休息。'); return; } g.done.kmayor = 1; await C_('請問，\n您聽過\n封印加工者嗎？', 'calm'); await s('封印……\n什麼？\n沒有，\n不知道，\n沒聽過。'); await D_('那座塔，\n可以進去\n看看嗎？', 'calm'); await s('不行。'); await s('每個村子\n都有自己的規矩。\n外地人\n也許不懂，\n還是希望\n你們尊重。'); await D_('…………', 'calm'); await C_('這裡\n好像沒有受到\n巴宜的威脅。', 'calm'); await s('是啊。\n巴宜\n從來不靠近\n這個村子。'); await C_('真好。\n一定是\n得到了\n愛利歐思的\n祝福。', 'smile'); await wait(.4); await s('…………'); await s('可不是嘛……'); });
  if (k === 'khome') return N('wife', 1.6, .2, 'down', '喬安的媽媽', late ? ['喬安……\n那孩子\n沒有回來。', '他說\n不會再\n回來了。\n……這樣\n也好。\n這樣也好。'] : ['我們家喬安\n跟喬森，\n整天\n不知道在\n忙什麼。', '……如果\n看到他們，\n叫他們\n不要做\n危險的事。\n拜託你們了。']);
  if (k === 'kinn') { N('frans', -4.6, -2.9, 'down', '馬克', async a => { if (!late) return lodge(g, a, '馬克', 100, '歡迎光臨！\n這裡晚上很安靜，\n包你\n一覺到天亮。'); const s = t => say(a, '馬克', t); if (gang5(g) && once(g, 'mark52')) { await s('喬安那小子，\n竟敢\n背叛卡莉蓮恩……'); await s('再讓我看到他，\n我就\n打斷他的\n兩條腿。'); await A_('…………', 'worry'); await D_('那我就\n打斷你的\n兩條腿。', 'stern'); await s('…………'); } await lodge(g, a, '馬克', 100, '……要睡不睡，\n隨便你們。'); });
    if (late) { N('raya', -6.0, 2.3, 'up', '蕾宜卡', async a => { const s = t => say(a, '蕾宜卡', t); if (!gang5(g) || g.done.raika) { await s('卡莉蓮恩\n會詛咒我們的。\n……你們\n也一樣。'); return; } g.done.raika = 1; await s('我們本來\n可以得救的……\n是你們\n弄成這樣的。'); await P_('不是的！\n你們一直\n被那個教團\n騙了！\n卡莉蓮恩\n不會救人的！', 'shout'); await s('那麼……\n你們\n會救我們嗎？'); await wait(.5); g.emote(g.du, '…'); await wait(.8); await D_('…………', 'calm'); await s('……你看。\n你也\n說不出口。'); }); N('aino', 5.6, .7, 'left', '艾諾', async a => { const s = t => say(a, '艾諾', t); await s('喬安說，\n他不會再\n回這個家了。'); await s('他也知道，\n一回來\n就完了。'); if (gang5(g) && once(g, 'aino52')) { await C_('……你呢？\n要不要\n跟他一起\n去首都？', 'worry'); await s('我走了，\n誰來記得\n我爸爸媽媽\n埋在哪裡？'); await s('……不過，\n你們這次\n真的來了。\n只有這個，\n我承認。'); } }); } }
}
const leiyin52 = g => async a => { const s = t => say(a, '雷尹', t), { D_, C_, F_, P_ } = K(g); if (!gang5(g) || !once(g, 'leiyin52')) return s('阿思達羅德\n到底去了\n哪裡呢……'); await s('你們就是\n破壞教團的人\n吧？'); await D_('…………', 'calm'); await s('噓，小聲一點。\n……其實，\n我很感謝\n你們。'); await s('就算怕法莉亞，\n躲一輩子\n才是\n最笨的。'); await s('可是……\n你們有沒有\n找到\n阿思達羅德？'); await C_('沒有。\n我最不甘心的\n就是這個。', 'worry'); await s('我還是覺得，\n他沒有\n大家說的\n那麼厲害。'); await s('那麼多信徒，\n那麼大的塔。\n燒掉的時候，\n他什麼\n都沒做。'); await s('說不定，\n他就只是\n一個\n會解封印的\n魔法師。'); await D_('嗯……', 'calm'); await F_('不能小看他。\n那道封印，\n本來\n沒有人\n解得開的。'); await P_('嗯……', 'calm'); await D_('不要學我。', 'annoyed'); };
const gang5 = g => { const k = K(g); return k.all() && k.fi(); };
async function mayor52(g, a, s) {
  const { D_, C_, F_ } = K(g); if (!gang5(g) || g.done.mayor52) { await s('……請你們\n離開吧。\n再待下去，\n我怕村民\n會做出什麼事。'); return; } g.done.mayor52 = 1; await C_('我有一件事\n要問你。\n村子裡的人\n跟法莉亞教團……\n是真的嗎？', 'stern'); await s('……是。'); await C_('怎麼可以這樣！\n你不覺得\n羞恥嗎！', 'shout'); await s('沒有人\n會來保護我們。'); await s('你們很強，\n可以打。\n我們不行。\n當初不答應他們，\n這個村子\n早就沒了。'); await s('妳以為\n我們也有\n耶林的城牆嗎？'); g.emote(g.cl, '!'); await C_('……！', 'shock'); await wait(.4); await D_('那些以後再說。\n阿思達羅德\n是誰？\n住在哪裡？', 'stern'); await s('阿思達羅德\n大人……'); await D_('大人？', 'annoyed'); await C_('多倫，\n別這樣！', 'worry'); await s('……沒有人\n見過他。\n事情都是\n奧登巴克主教\n代他說的。'); await s('只聽說\n他住在聖殿\n很深很深的\n地方。'); await D_('連影子\n都沒露過，\n就能指揮\n這麼大一個教團？', 'calm'); await F_('我可以\n插一句話嗎？'); await F_('他會不會……\n早就\n不在這裡了？'); await F_('沒有人看過他，\n也沒有人\n聽過他說話。\n那些命令，\n說不定\n都是主教\n自己下的。'); await C_('那，\n阿思達羅德\n是假的？', 'calm'); await F_('不，\n我想他\n真的存在。\n奧登巴克\n沒有本事\n解開那道封印。'); await D_('……有人解開了\n卡莉蓮恩的封印，\n把她丟給教團，\n然後就\n不見了。', 'stern'); await F_('是。\n我就是\n這樣想的。'); await D_('為什麼？', 'calm'); await F_('你問我，\n我問誰？', 'smile'); g.emote(g.du, '…'); await wait(.8); await s('……對不起。\n請你們\n快點離開吧。\n再待下去，\n我怕村民\n會鬧起來。'); }
