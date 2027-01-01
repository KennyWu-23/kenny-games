// 第一章第十七段：白天的首都。情節照原作（影片 7 的前半）：四個人從地下水道回到首都，在城裡打聽消息。騎士聚會所、教會、普蘭西斯的家、黑市都是可以去也可以不去；要往下演，就從皇宮前庭西邊樹林裡的地洞進去
import { say, wait, walk, turn, look, fade, close, toast } from './director.js';
import { playMusic, sfx } from './audio.js';
import { HATCH2 } from './capital.js';
import { clubTalk } from './capfolk.js';
import { HOLE } from './palace.js';
const D = '多倫', P = '派蒂亞', L = '阿路思', C = '克蕾亞';

export async function scene26(g) {
  const { du, pa, al, cl } = g, all = (...a) => Promise.all(a), T = (a, n) => (t, face, o) => say(a, n, t, { face, ...o }), dS = T(du, D), pS = T(pa, P), lS = T(al, L), cS = T(cl, C);
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.hop = 0; a.moving = false; a.show(true); turn(a, d); }; g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); g.allOff(); g.wakeAll(); await fade(1, 0); await g.need('cap'); g.done.claire = 1; g.done.jel = 1; g.team('alus', 'doulun', 'claire', 'patia'); g.level(Math.max(17, g.who('alus').lv), 'alus', 'claire'); g.rest_(); const crew = [du, cl, pa], { cap } = g; let at = 'cap';
  if (g.part < 2) {
  // ── 從鐵柵欄底下鑽出來
  const [hx, hz] = HATCH2; g.enter(cap); g.fill('cap'); playMusic('yelin', 1); look(hx + 1.2, hz - 1.0); g.snap(); sfx('creak'); await wait(.5); await fade(0, 1.0); g.title('首都耶林'); const go = [[al, hx + 1.4, hz - 1.2, 'left'], [cl, hx + 2.6, hz - .2, 'left'], [du, hx + .6, hz + .7 + .4, 'right'], [pa, hx + 1.8, hz + .8, 'up']]; for (const [a, x, z, d] of go) { set(a, hx + .2, hz, 'right'); sfx('land'); walk(a, [x, z], 2.6).then(() => turn(a, d)); await wait(.55); } await wait(.9); sfx('lid');
  await pS('哇……！\n白天的首都，\n原來長這樣啊！', 'grin'); await pS('有噴泉！\n有好多店！', 'grin'); await dS('不要大聲嚷嚷。\n我們是偷跑進來的。', 'annoyed'); await lS('多倫說得對。\n公主，\n請您走在我後面。', 'tense'); await wait(.3); await cS('大家……\n離開首都以前，\n我有一個請求。', 'worry'); await cS('我想再見\n修米絲一面。', 'calm'); await lS('公主！\n那太危險了！', 'shout'); await cS('有些話，\n我一定要\n當面跟他說。', 'stern'); await wait(.4); await dS('……皇宮前庭，\n西邊的樹林裡，\n有一個地洞。', 'calm'); await dS('那天晚上\n我們就是從那裡\n出來的。\n現在應該還開著。', 'calm'); await cS('多倫……\n謝謝你。', 'smile'); await dS('我只是\n懶得聽妳們吵。', 'annoyed'); await pS('那進去之前，\n先逛一逛嘛！\n好不好？', 'grin'); await dS('…………', 'annoyed'); await cS('也好。\n我也想聽聽，\n大家是怎麼看\n現在的耶林的。', 'smile');
  } else { g.enter(cap); set(al, 2, 6.6, 'up'); set(du, 1.2, 7.4, 'up'); set(cl, 2.8, 7.4, 'up'); set(pa, 2, 8.2, 'up'); look(2, 5); g.snap(); playMusic('yelin', 1); await fade(0, .5); }
  // ── 自由走動
  const tip = '從皇宮前庭西邊的地洞，去見修米絲　　城裡可以隨意走走'; for (; ;) {
    const q = await g.roamer({ hero: al, mate: crew, at, tip, stop: (h, m) => m === 'cap' && !g.done.club && h.z < -6.4 && Math.abs(h.x + 20) < 4.4 && 'club' }); at = q.at; g.sig = null; g.leave = null; if (q.hit === 'club') { look(al.x, al.z - .6); await clubTalk(g); continue; }
    if (q.hit.riot) { await riot(); at = 'cap'; continue; }
    if (q.hit.hole) { g.mode = 'cut'; g.halt(); await fade(1, .35); set(al, HOLE[0] - .3, HOLE[1] + 1.7, 'right'); set(du, HOLE[0] + 1.6, HOLE[1] + .1, 'left'); set(cl, HOLE[0] + 1.9, HOLE[1] + 1.5, 'left'); set(pa, HOLE[0] + 1.0, HOLE[1] + 2.6, 'up'); look(HOLE[0] + .8, HOLE[1] + .9); g.snap(); await fade(0, .5); await pS('就是這個洞吧？\n黑漆漆的……', 'worry'); if (await g.ask(['鑽進去', '再準備一下'], { title: '石像底下的地洞' })) { continue; } break; }
  }
  await lS('大家，\n腳步放輕一點。', 'tense'); await dS('不用擔心我。\n擔心你自己吧。', 'calm'); await wait(.3); turn(al, 'right'); await lS('……你真的\n要一直\n用這種態度嗎？', 'tense'); await dS('不然呢？', 'annoyed'); await cS('好了，你們兩個。\n別吵了。', 'stern'); g.emote(pa, 'sweat'); await wait(.5); sfx('land'); for (const a of [al, cl, pa, du]) { await walk(a, [HOLE[0], HOLE[1] + .3], 2.6); a.show(false); sfx('land'); await wait(.15); } playMusic(null, 1); await fade(1, 1.1); g.allOff(); close(1);

  // ── 在騎士聚會所被認出來
  async function riot() {
    g.mode = 'cut'; g.halt(); const { kclub } = g, li = kclub.folk.find(q => q.wander || q.npc === 'knight' && Math.abs(q.x + 2.6) < 1.6); playMusic('omen', .3); for (const q of kclub.folk) { q.fixed = true; q.goal = null; q.dir = q.x < al.x ? 'right' : 'left'; q.sync(0); if (q !== li) g.emote(q, '!'); } await wait(.8); await say({ x: al.x + 3, z: al.z - 1, tall: 1.7, mesh: { position: { y: 0 }, visible: true } }, '騎士', '她還活著！\n抓住她！'); await dS('……哈。\n又來了。', 'annoyed'); await g.fight({ foes: ['knight', 'knight', 'knight', 'knight'], place: 'parlor', canFlee: false }); g.done.riot = 1; await fade(1, .1);
    kclub.filled = -1; g.enter(cap); set(cl, -.9, 5.6 - .6, 'down'); set(al, .5, 5.9, 'left'); set(pa, 1.9, 6.4, 'left'); set(du, -2.4, 6.0, 'right'); for (const q of cap.folk) if (Math.hypot(q.x, q.z - 5) < 2.6 && ['kid', 'simi', 'boy', 'lina'].includes(q.npc)) q.mesh.visible = q.shadow.visible = false; look(-.2, 5.2); g.snap(); playMusic('yelin', 1); await fade(0, .8); g.emote(pa, 'sweat'); await pS('呼……呼……\n好不容易\n逃出來了……', 'worry'); await dS('妳到底\n在幹什麼？', 'annoyed'); turn(al, 'left'); await lS('你對公主\n是什麼態度！', 'shout'); await cS('……對不起。\n看他一臉無辜的\n樣子，\n我就忍不住……', 'worry'); await pS('不過妳罵得\n好痛快喔！', 'grin'); await cS('呵呵……\n是嗎？', 'smile'); await dS('……唉。', 'annoyed'); await fade(1, .3); g.fill('cap', true); await fade(0, .3); toast('騎士聚會所暫時不能進去了', 2.6);
  }
}
