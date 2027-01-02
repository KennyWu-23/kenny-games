// 賽比斯村的人：站在哪裡、說什麼。照原作影片 8 的內容重寫。g.done 記住做過的事：simi 救回志米（救回來以前，村民都不理人）、fairy 見過妖精、begg 貝加路思加入了、glad 奶奶的眼鏡找到了
import { say, toast, wait, fade, turn, look, walk, shake } from './director.js';
import { sfx } from './audio.js'; import { driver } from './moorfolk.js'; import { dust, burst } from './fx.js';
import { Beast } from './actor.js';
const D = '多倫', P = '派蒂亞', A = '阿路思', C = '克蕾亞', B = '貝加路思';
const back = g => g.era > 53 && g.be.mesh.visible && !!g.who('begg').young;      // 菲奧林回來了（第五十四段以後）：村民都還記得他
const L = (n, ...t) => async a => { for (const s of t) await say(a, n, s); };
export const kit = g => ({ D_: (t, f = 'calm') => say(g.du, D, t, { face: f }), P_: (t, f = 'smile') => say(g.pa, P, t, { face: f }), A_: (t, f = 'calm') => say(g.al, A, t, { face: f }), C_: (t, f = 'calm') => say(g.cl, C, t, { face: f }), B_: (t, f = 'calm') => say(g.be, g.who('begg').name, t, { face: f }), all: () => [g.du, g.pa, g.cl, g.al].every(a => a.mesh.visible), five: () => g.be.mesh.visible && !g.who('begg').young });
export const once = (g, k) => !g.done[k] && (g.done[k] = 1);
export const pay = (g, n) => { if (g.party.money < n) { toast(`錢不夠（要 ${n} 賽格，身上有 ${g.party.money} 賽格）`); sfx('no'); return false; } g.party.money -= n; sfx('coin'); return true; };
// 教特技的攤子：T＝[[特技, 誰, 名稱, 價錢]…]
export async function school(g, a, n, hi, T, chat) {
  const s = t => say(a, n, t), nm = { claire: C, patia: P, begg: B }; await s(hi); for (; ;) { const O = T.filter(([k, w]) => g.party.list.some(d => d.id === w) && !g.who(w).skills.includes(k)), q = await g.ask([...O.map(([, w, t, c, l]) => `教${nm[w]}【${t}】　${c} 賽格${l > g.who(w).lv ? `（要 ${l} 級）` : ''}`), '聊聊天', '走了'], { title: `身上有 ${g.party.money} 賽格` }); if (q === O.length) { await chat(s); continue; } if (q < 0 || q > O.length) return; const [k, w, t, c, l] = O[q]; if (l > g.who(w).lv) { toast(`${nm[w]}的等級還不夠（要 ${l} 級）`); sfx('no'); continue; } if (!pay(g, c)) continue; g.who(w).skills.push(k); sfx('charge'); await wait(.8); sfx('item'); toast(`${nm[w]}學會了特技【${t}】`, 3); await wait(.8); }
}
// 住旅館
export async function lodge(g, a, n, cost, hi) { const s = t => say(a, n, t); await s(hi); if (await g.ask([`住一晚（${cost} 賽格）`, '再看看'], { title: `身上有 ${g.party.money} 賽格` })) return false; if (!pay(g, cost)) return false; await fade(1, .8); g.rest_(); await wait(.7); await fade(0, .8); toast('大家的體力都恢復了。', 2.4); await s('早啊。\n睡得還好嗎？'); return true; }

// ── 村子裡
export function street8(g) {
  const { D_, P_, A_, C_, B_, all, five } = kit(g), N = (w, x, z, d, n, t, o) => g.npc('sebis', w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), ok = !!g.done.simi, late = !!g.done.begg, two = (n, a, b) => async q => { for (const s of ok ? b : a) await say(q, n, s); };
  driver(g, 'sebis');
  N('maris', -21.6, .6, 'right', '旅行者', ['真是個\n無聊的村子。', '這裡的人啊，\n絕對不跟\n外地人說話。', '你知道嗎？\n他們拜的不是神，\n是妖精。\n知道的也只有妖精。'], { wander: .8 });
  // 賽琳家門口的三個小孩
  N('boy', -8.6, -2.6, 'down', '本嘉民', async a => { const s = t => say(a, '本嘉民', t); if (!ok) { await s('……你是誰啊？'); if (all() && once(g, 'ben')) await P_('我是派蒂亞！\n你呢？', 'smile'), await s('…………'), await P_('……不理我。', 'worry'); return; } await s('妖精最喜歡\n捉弄人了！'); await s('有時候\n牠們會送禮物喔。\n是人類世界裡\n找不到的東西。'); await s('可是只有\n被選上的人\n才拿得到。'); });
  N('tail', -7.2, -1.7, 'left', '尼娜', async a => { const s = t => say(a, '尼娜', t); if (!ok) { await s('你們不是\n村子裡的人。\n……是巴宜！'); await s('因為\n沒有人能活著\n走過那片森林！'); if (all() && once(g, 'nina')) { g.emote(g.du, '…'); await wait(.6); await D_('我看起來\n像巴宜？', 'annoyed'); await P_('有一點像。', 'grin'); } return; } await s('從這裡往東南走，\n有一塊地方，\n泥土全是紅色的。'); await s('本來是草地喔。\n獅子騎士團\n全部死掉的\n那場仗以後，\n就什麼都不長了。'); await s('大人說，\n是因為妖精\n全都搬走了。'); if (all() && once(g, 'lion')) await C_('獅子騎士團……\n父王跟我說過\n那場仗。', 'worry'); });
  const m = N('tail', -9.6, -1.5, 'right', '馬麗', two('馬麗', ['…………'], ['羅德索移那邊，\n會有幽靈喔。', '走過去的時候，\n會聽到她在哭。\n「卡莉蓮恩……\n卡莉蓮恩……」', '那裡有一座墳墓。\n樹屬性的人\n從旁邊走過，\n墳上就會出現\n可怕的騎士的臉！'])); m.mesh.material.color.set(0xffc8b8);
  // 空地上的村民
  N('elder', 3.4, 5.0, 'down', '村民', async a => { if (back(g) && once(g, 'hi54')) { g.emote(a, '!'); await say(a, '村民', '啊，\n菲奧林！\n好久不見，\n你都好嗎？'); await B_('託你的福。'); await D_('……大家\n都認識他啊。', 'calm'); return; } return two('村民', ['…………'], ['妖精到處都有。\n只是不容易\n看得到。', '牠們跟幫人的耶林\n不一樣，\n跟害人的法莉亞\n也不一樣。', '牠們只是\n跟我們一起\n過日子而已。'])(a); }, { wander: .9 });
  N('und2', -4.6, 9.4, 'up', '少年', two('少年', ['…………'], ['那邊那一家，\n住著一個叫賽琳的人。\n……她好漂亮喔。', '啊，\n不要跟她說\n是我說的！']), { wander: 1.2 });
  N('wife', 24.0, 9.0, 'down', '少女', two('少女', ['……對不起，\n我現在沒空。'], ['從石板路往西走，\n再往北邊\n一直往上，\n有一座很漂亮的泉水。', '我們叫它\n「吳利特泉」。', '有調皮的妖精\n住在那裡。\n去的話，\n要小心喔。']), { wander: 1.0 });
  // 魔法店東邊的空地：志米一家
  if (!ok && g.era < 28) {                                          // 志米還沒有走失：一家人都在，只是不跟外地人說話
    N('sina', 18.6, 2.0, 'down', '軍萊特', ['…………']); N('man', 20.2, 1.4, 'left', '哥里思', ['……外地人。\n別靠近我弟弟。'], { wander: .7 }); N('simi', 19.4, 3.4, 'down', '志米', ['爸爸說，\n不可以跟\n外面的人講話。', '……你們的劍，\n是真的嗎？'], { wander: .9 });
  } else if (!ok) {
    N('frans', 15.0, .9, 'right', '村民', ['是不是應該\n去外面找一找？'], { fixed: true }); N('elder', 14.2, -.4, 'right', '村民', ['天快黑了。\n不小心的話，\n連我們也會\n回不來……'], { fixed: true });
    N('sina', 18.6, 2.0, 'down', '軍萊特', async a => { g.sig = { ask: 1 }; }, { fixed: true }); N('ding', 20.6, 2.5, 'left', '丁', async a => { const s = t => say(a, '丁', t); await s('天快黑了！\n別說那種傻話！'); await s('晚上的森林裡，\n到處都是巴宜！\n……他等一下\n就會自己回來的。'); }, { fixed: true }); N('man', 20.2, .8, 'left', '哥里思', async a => { const s = t => say(a, '哥里思', t); await s('我想去找他。\n可是爸爸不肯……'); await s('志米會怎麼樣，\n難道他都\n不在乎嗎！'); }, { fixed: true });
  } else {
    N('frans', 14.6, .6, 'down', '村民', ['聽說最近，\n常常有一個\n白頭髮的女人\n在附近出現。', '跑江湖賣藝的\n都說她是魔女。', '其實啊，\n他們連卡莉蓮恩、\n魔女跟巴宜\n都分不清楚。\n……不過她很奇怪，\n倒是真的。'], { wander: .8 }); (back(g) && !g.done.pupil) || N('man', 20.2, 1.4, 'left', '哥里思', g.done.pupil ? ['志米\n每天一早\n就起來練習。', '……下次\n不要隔這麼久\n才回來喔。'] : ['志米現在\n一步都不敢\n離開家裡。', '……以前我也是\n一個人偷跑出去，\n才見到那位\n魔法師的。'], { wander: .7 });
  }
  // 擋在石階上的石頭怪：貝加路思來了，用枴杖敲一下就睡著了（怎麼過去是自己編的，原作影片沒演）
  if (!g.done.garg) { const [x, z] = [22.4, -13.1], b = g.sebis.stone ||= new Beast(g.sebis.scene, g.pics.mgarg, x, z, .60, { size: 1.7, tall: 1.65, wide: .9, ground: g.sebis.height }); b.flip = true; b.end('fall'); b.sync(); const a = { x, z, tall: 1.7, mesh: b.mesh, shadow: b.shadow, npc: 'garg', dir: 'down', dir0: 'down', fixed: true, home: [x, z], far: .5, idle() { }, sync() { }, face() { }, quit() { b.mesh.visible = b.shadow.visible = false; }, map: g.sebis, talk: async () => { if (!five()) { await wait(.2); toast('一動也不動的石頭怪趴在石階上，推也推不開。', 3); return; } await B_('喔，\n是石頭啊。\n這個我有辦法。', 'smile'); const s0 = g.be.x; await walk(g.be, [x + .1, z + 2.6], 2.6); turn(g.be, 'up'); await B_('……起床囉。\n擋到路了。', 'calm'); await wait(.4); sfx('charge'); await wait(.6); sfx('quake'); shake(.5); b.play('rise', true); await wait(1.2); for (let i = 0; i < 6; i++) dust(g.sebis.air, x + (i - 3) * .3, z + .2); await fade(1, .4); g.done.garg = 1; b.mesh.visible = b.shadow.visible = false; g.leaveNpc(a); await fade(0, .6); await P_('牠自己走掉了耶！', 'shock'); await D_('……你剛剛\n做了什麼？', 'calm'); await B_('敲牠一下而已啊。', 'smile'); await C_('用一下\n就讓石頭怪聽話……', 'worry'); } }; b.mesh.visible = b.shadow.visible = true; (g.sebis.folk ||= []).push(a); }
}
// 往西的石板路
export function yard8(g) { g.npc('swest', 'und2', 19.6, 1.0, 'down', L('養馬的人', '馬都借光了。\n要騎馬的話，\n下次請早。', '往北走到底\n就是首都了。\n往西是埃思德倫，\n那邊很遠喔。', '西邊的路口\n往南轉，\n可以走到\n吉普賽人的營地。\n不用爬山，\n就是遠了一點。'), { wander: .7 }); }

// 菲奧林教志米魔法（第五十四段以後，照影片 16）
const lesson = g => async () => {
  const { D_, C_, B_ } = kit(g), F = g.sding.folk, k = F.find(a => a.npc === 'simi'), m = F.find(a => a.npc === 'man'), kS = t => say(k, '志米', t), mS = t => say(m, '哥里思', t), be = g.be; if (g.done.pupil) return; g.done.pupil = 1;
  await mS('魔法師先生！\n你還\n記得我嗎？\n小時候，\n你教過我\n恢復術。'); await B_('當然記得。\n哥里思，\n你現在\n還會嗎？'); await wait(.3); for (let i = 0; i < 10; i++) { burst(g.sding.air, m.x + Math.sin(i * 1.9) * .3, .3 + i * .1, m.z + .2, { n: 3, v: .3, up: .6, g: 0, size: .07, life: .7, color: [0xffffff, 0xa0ffc0], glow: 3 }); await wait(.04); } sfx('heal'); await wait(.4); await B_('喔，\n好厲害。\n我自己\n都忘光了。'); g.emote(g.cl, '…'); await mS('為什麼\n這麼久\n沒有回來？\n大家\n都在等你。'); await B_('……有很多\n事情。'); await wait(.3);
  turn(be, be.x < k.x ? 'right' : 'left'); await B_('這孩子\n很有希望呢。\n小朋友，\n要不要\n學魔法？'); g.emote(k, '!'); await kS('…………'); await mS('志米，\n人家\n在問你喔。\n要有禮貌。'); await kS('……要！\n我要學！'); await B_('你有\n泥土的祝福。\n泥土是\n這世上\n最基本的\n東西。'); await B_('閉上眼睛。\n聽聽看，\n你心裡\n有什麼聲音。'); await wait(.5); sfx('aura'); for (let i = 0; i < 22; i++) { const a = i * .8; burst(g.sding.air, k.x + Math.cos(a) * .5, .1 + i * .05, k.z + .1 + Math.sin(a) * .3, { n: 3, v: .2, up: .7, g: 0, size: .08, life: .9, color: [0xe0b060, 0xffe0a0], glow: 3 }); await wait(.05); } await B_('怎麼樣？'); await kS('好像……\n有一種力量。\n以前\n都不知道\n它在那裡。'); await B_('不要忘記\n那種感覺。'); await g.exp(200); await kS('我以後，\n也要當\n像菲奧林一樣的\n魔法師！'); await B_('哈哈。\n我等著。');
};
const five5 = g => g.be.mesh.visible && !!g.who('begg').young;

// ── 屋子裡
export function indoors8(g, k) {
  const { D_, P_, A_, C_, B_, all, five } = kit(g), N = (w, x, z, d, n, t, o) => g.npc(k, w, x, z, d, typeof t === 'function' ? t : L(n, ...t), o), ok = !!g.done.simi, late = !!g.done.begg;
  if (k === 'sarms') return N('keeper', 0, -2.4, 'down', '西旦', async a => { await say(a, '西旦', '歡迎光臨。\n……新做好的武器，\n拿去洞穴裡\n砍巴宜試試\n最清楚了。'); if (all() && once(g, 'sidan')) { await P_('你看你看！\n這把劍好～長～喔！\n要這麼長\n才像把劍嘛！', 'smile'); await D_('妳又拿不動。', 'calm'); } await g.shop(['long', 'scimitar', 'broad', 'axe', 'saber', 'holy', 'swift'], '武器店'); });
  if (k === 'smag') return N('evan', 0, -2.4, 'down', '魔法師', a => school(g, a, '魔法師', '歡迎光臨。\n要學魔法嗎？', [['flames', 'claire', '火焰攻擊', 3000], ['hell', 'claire', '地獄火球', 6000], ['aid', 'claire', '援隊術', 2000], ['aid', 'patia', '援隊術', 2000], ['cure', 'begg', '恢復術', 500]], async s => { await s('那個石頭怪啊，\n我還小的時候\n就趴在那裡了。'); await s('聽說只有\n懂得大地的魔法師\n叫得動牠。'); if (await g.ask(['看看魔法手杖', '算了'])) return; await g.shop(['staff', 'rod', 'scepter', 'magic', 'magic2'], '魔法店'); }));
  if (k === 'sserin') return N('serin', .2, -2.0, 'down', '賽琳', async a => { const s = (t, f = 'calm') => say(a, '賽琳', t, { face: f }); if (late && five() && once(g, 'serinb')) { await s('你好……'); g.emote(a, '…'); await wait(.7); await s('……那位爺爺。\n我好像\n很久以前\n就認識您了。'); await B_('我？\n這個嘛……\n老頭子\n什麼都不記得囉。', 'smile'); await s('奇怪……\n明明想不起來，\n心裡卻\n覺得好懷念。'); await s('我以前，\n一定很喜歡\n這位爺爺。', 'smile'); await B_('…………'); return; }
    if (all() && once(g, 'serin')) { await s('好久沒有看到\n外地來的人了。\n我叫賽琳。', 'smile'); await D_('我也好久\n沒看到\n會說話的人了。', 'annoyed'); await P_('真的耶！', 'smile'); await s('呵呵……\n看來你們\n吃了不少苦頭。', 'smile'); await s('請不要怪他們。\n住在這麼偏僻的\n地方，\n會慢慢忘記\n怎麼跟人打招呼。'); await s('我剛搬來的時候，\n也很辛苦。\n要花一點時間的。'); await s('可是，\n他們一旦願意\n跟你說話，\n就會幫你很多忙。\n都是很好的人喔。', 'smile'); if (!ok && g.era > 27) await s('……對了。\n魔法店旁邊\n那一家人，\n好像出了什麼事。'); return; }
    if (g.done.serin59 && five5(g)) { await s('希望愛利歐思\n祝福你，\n菲奧林。', 'smile'); await B_('我也\n這麼希望。'); return; }
    if (ok && once(g, 'serin2')) { await s('大家都在說\n你們的事呢。\n謝謝你們\n找到那個孩子。', 'smile'); return; } await s(ok || g.era < 28 ? '有空的話，\n隨時過來坐坐。' : '……那孩子\n不知道\n有沒有事。', ok || g.era < 28 ? 'smile' : 'calm'); }, { fixed: true });
  if (k === 'sgran') return N('granny', 1.9, .3, 'down', '西斯塔娜', async a => {
    const s = t => say(a, '西斯塔娜', t); if (g.done.glad && back(g) && once(g, 'gran54')) { await s('哎呀，\n你回來啦。\n這次\n跑到哪裡去了？'); await B_('很遠的地方。\n……奶奶\n看得見我啊？'); await s('那當然！\n我現在\n有眼鏡了。'); return; } if (g.done.glad) return s('眼鏡戴著，\n連天上的雲\n都看得一清二楚。\n真好啊。');
    if (g.party.bag.specs > 0) { g.party.bag.specs = 0; g.done.glad = 1; await s('哎呀，找到啦！\n謝謝你啊，\n小朋友。'); await wait(.5); g.emote(a, '!'); await s('……咦？\n你們是誰啊？'); await P_('什麼嘛！\n剛剛是奶奶\n叫我找眼鏡的耶！', 'shock'); await s('天哪，\n原來是外地來的\n旅行者。'); await s('我還以為是\n村子裡的孩子。\n真是失禮了。'); await P_('沒關係啦！', 'smile'); await P_('奶奶，\n不要整天\n待在家裡喔。\n有力氣的時候，\n要出去走一走。', 'smile'); await s('好，好。\n……你這孩子\n真會說話。'); g.exp(200); return; }
    await s('哎唷，\n我的眼鏡\n跑到哪裡去了？'); await s('小朋友，\n幫奶奶找一找\n好不好？\n應該就在\n這間屋子裡。'); g.done.specask = 1; if (all() && once(g, 'gran')) await P_('小朋友……\n是在叫我嗎？', 'worry'); });
  if (k === 'sding') { if (!ok && g.era < 28) return N('ding', 3.4, 1.7, 'down', '丁', ['…………', '……請你們出去。']); if (!ok) return toast('屋子裡沒有人。桌上擺著一碗沒動過的湯。', 3); N('ding', 3.4, 1.7, 'down', '丁', back(g) ? ['謝謝你們\n救了\n我的兒子。', '這裡\n一直都\n很平靜。\n有時候我會想，\n是不是\n有誰在\n保護這個村子。'] : ['我不會忘記\n你們的恩情。', '往南邊下山腳，\n有路可以上\n波移富士山。\n……不過，\n要小心啊。'], { fixed: true }); back(g) && !g.done.pupil && N('man', -6.9, 2.9, 'right', '哥里思', lesson(g), { fixed: true }); N('sina', -4.2, 1.6, 'left', '軍萊特', back(g) ? async a => { if (!once(g, 'june54')) return say(a, '軍萊特', '志米說，\n他長大\n要當\n魔法師。'); await say(a, '軍萊特', '魔法師先生！\n……你還\n記得我嗎？'); await B_('當然。\n妳長大了。\n第一次見面\n的時候，\n妳才這麼小。'); await say(a, '軍萊特', '你倒是\n一點都\n沒有變。'); await B_('帥哥\n是不會變的。'); await D_('……嗯嗯。', 'annoyed'); } : ['志米，\n不可以再\n一個人跑出去了喔。', '……真的，\n謝謝你們。']); N('simi', -5.6, 2.0, 'right', '志米', back(g) ? (g.done.pupil ? ['我以後\n也要當\n像菲奧林一樣的\n魔法師！'] : lesson(g)) : ['我知道喔！\n南邊有一座\n小小的泉水。\n把「水之原石」\n放進去，', '水面上\n就會出現\n以前的事情！\n可是只有\n水屬性的人\n看得到。']); return; }
  if (k === 'spub') {
    N('keeper', -5.4, -3.2, 'down', '旅館老闆', async a => { if (!ok) { await say(a, '旅館老闆', '…………'); if (all() && once(g, 'inn8')) { await A_('請問……\n有房間嗎？', 'calm'); await say(a, '旅館老闆', '……一百。'); await P_('他說話了！', 'shock'); } } const hi = ok ? '哎唷！\n是救了志米的\n恩人啊！\n今天算你們便宜！' : '……要住就住。', n = await g.ask(['住宿', '買東西', '走了']); if (n === 0) await lodge(g, a, '旅館老闆', ok ? 50 : 100, hi); else if (n === 1) await g.shop(['heal', 'heal2', 'magic', 'magic2', 'revive'], '旅館'); });
    N('und1', -6.6, 1.3, 'down', '村民', ok ? ['來，坐啊！\n這一杯算我的！'] : ['…………'], { fixed: true }); if (ok && !late) N('old', 1.6, 2.4, 'left', '老人', ['山上那個魔法師啊，\n每年都會下來\n跟我買酒。', '……十年囉。\n再也沒來過。']); return; }
  if (k === 'spub2') return;
}
