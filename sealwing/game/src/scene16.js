// 第一章第七段：馬達里。情節照原作（docs/story.md 第 24 段）：兩個人穿過西倫平原，到馬達里的教會送信；修絲說奧登巴克主教剛好也在，進去卻找不到人。他們離開之後，奧登巴克和一個魔法師在密室裡說話，看到信上的名字才變了臉色
import { say, wait, walk, turn, look, fade, tween, close } from './director.js';
import { playMusic, sfx } from './audio.js';
const D = '多倫', P = '派蒂亞', O = '奧登巴克', M = '魔法師', X = '修絲';

export async function scene16(g) {
  const { du, pa, oden } = g, all = (...a) => Promise.all(a), dS = (t, face) => say(du, D, t, { face }), pS = (t, face) => say(pa, P, t, { face }), oS = (t, face) => say(oden, O, t, { face });
  const set = (a, x, z, d) => { a.x = x; a.z = z; a.moving = false; a.show(true); turn(a, d); }; g.mode = 'cut'; g.tremor = 0; g.wash(0); g.focus(3.2); close(1); g.allOff(); g.wakeAll(); await fade(1, 0); await g.need('vale'); const { vale } = g; du.plain = pa.plain = false;
  // ── 平原
  g.enter(vale); playMusic('forest', 1.2, true); set(du, -31.4, -1.1, 'right'); set(pa, -32.4, -.6, 'right'); look(-27, -.8); g.snap(); fade(0, 1.4); g.title('西倫平原'); await all(walk(du, [-27.6, -1.0], 1.9), walk(pa, [-28.8, -.5], 1.9)); await wait(.6); await pS('哇，好寬喔！\n馬達里在哪一邊？', 'smile'); await dS('走到岔路口，\n再往南。', 'calm'); await dS('……離路遠一點的地方，\n怪物比較兇。\n別亂跑。', 'calm'); await pS('知道啦！', 'grin');
  // ── 自由走動：把信送到教會，再離開鎮上
  let at = 'vale', met = false; for (; ;) {
    const q = await g.roamer({ hero: du, mate: pa, at, tip: g.done.letter ? '信送到了　　往北走，離開馬達里' : '把院長的信送到馬達里的教會', stop: (h, m) => m === 'town' && (!met ? 'hi' : g.done.letter && h.z < -19.6 && 'out') }); at = q.at; if (q.hit === 'out') break; met = true;
    await pS('到了到了！\n好漂亮的地方喔！', 'grin'); await dS('先去教會。\n……你別到處亂摸。', 'annoyed'); await pS('我才不會呢！\n……大概。', 'smile');
  }
  g.leave = null; await fade(1, .8); g.allOff();
  // ── 教會後面的房間：奧登巴克和魔法師
  await g.need('church'); const { church } = g; g.clearFolk('church'); church.night?.(1); g.wash(-.12); g.enter(church); playMusic('omen', 1); oden.enter(church); oden.pose = 10; oden.at(11.3, -.7); oden.mesh.scale.x = 1; oden.show(true); const mg = g.npc('church', 'mage', 9.3, -.5, 'right'); look(10.3, -.9); close(1.14); g.snap(); await fade(0, 1); await wait(.7); const mS = t => say(mg, M, t);
  await oS('已經除掉兩個了。', 'calm'); await mS('那麼，只剩下一個。'); await oS('對。回到首都，\n把那個女的除掉就行了。', 'sly'); await mS('可是，我們也失去了\n四個兄弟。'); await oS('跟將來的危險比起來，\n沒什麼好可惜的。', 'calm'); await oS('他們是殉教者，\n會永遠活在我們心裡。', 'sly'); await wait(.4); await oS('只是我想不通……\n那個人，是怎麼從\n洞穴裡活著出來的？', 'calm'); await oS('難道有誰\n在背後幫他？', 'calm'); await mS('我的水晶裡，\n只出現了三個人。'); await oS('是嗎……\n真奇怪。', 'calm'); await wait(.3);
  await mS('他們是預言所指的人。\n說不定，會毀了我們。'); await mS('奇怪的是，\n有一顆星星……'); await mS('看起來是凶星，\n可是有那麼一瞬間，\n卻像看到了\n強烈的希望……'); await mS('我也說不清楚\n那是什麼。'); await oS('與其弄清楚\n說不準的東西，\n不如先把危險除掉。', 'calm'); await oS('計畫，照常進行。', 'sly'); await fade(1, .8);
  // ── 回到聖堂
  g.leaveNpc(mg); church.night?.(0); g.wash(0); close(1); const su = g.npc('church', 'suesa', .9, -1.6, 'right'); oden.at(5.4, -2.2); playMusic('chapel', .8); look(2.4, -1.4); g.snap(); await fade(0, .8); await tween(1.8, k => { oden.at(5.4 - 2.6 * k, -2.2 + .5 * k); oden.hop = Math.abs(Math.sin(k * 9)) * .05; oden.place(); }); oden.hop = 0; oden.place(); const sS = t => say(su, X, t);
  await sS('啊，主教。\n您剛才去哪裡了？'); await oS('沒什麼。\n今天也願愛利歐思\n祝福你。', 'calm'); await sS('也願主教充滿\n愛利歐思的祝福。'); await sS('對了，剛剛阿德修道院\n派人送信來。'); await sS('是那位有名的治療魔法師，\n克蕾米歐院長寫的。'); await oS('喔，我聽過這個名字。\n以前待過獅子騎士團……', 'calm'); await oS('讓我看看。', 'calm'); await walk(su, [1.7, -1.6], 1.6); sfx('item'); await wait(1.4); playMusic(null, .6); await wait(.5); close(1.2, .5); await oS('…………！', 'sly'); await wait(1.0); await fade(1, 1.2); close(1); oden.show(false); oden.enter(g.study); g.clearFolk('church'); church.filled = 0; await wait(.5);
}
