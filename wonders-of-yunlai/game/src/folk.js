'use strict';
// 小鎮的日常：沒有任務的居民、小動物、小攤子（畫法在 npcs3.js）
// WHO：每個人說的話和頭上冒的短句；WALK：會沿路走動的人；KIDS：在一塊地方跑來跑去的小孩；CHAT：會互相聊天的人；PETS：小動物
// 走路的人碰到主角會停下來等，不會把人擠開；燈會、結局時全部停下來
// 破碗爺的「碗裡的夢」：重打一次打倒過的魔王（夢裡的事由 game.js 的 dream 處理，醒來一切照舊）
(function () {
  const T = G.T, S = () => G.st, F = () => S().flags, sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a);
  const K = {}; // game.js 給的工具（init 時放進來）
  const hero = (a, b) => S().p && S().p.hero === 1 ? b : a, beat = m => !!F()['boss_' + m], done = q => F()['s_' + q] === 2, over = () => !!F().cleared, name = () => hero('悟空', '小龍女');
  const pick = L => L[Math.floor(Math.random() * L.length)];
  // 現在是故事的哪一段：0 剛開始、1 日子好起來了、2 打倒最後的魔王之後
  const age = () => over() ? 2 : K.beat() >= 2 || done('lampHub') ? 1 : 0;

  // ───── 說的話 ─────
  // say(階段) 回傳好幾段話，每次找他講話輪流說一段；hi(階段) 是有人走近時頭上冒的短句
  const WHO = {
    sugarman: {
      hi: a => ['吹糖人喔——！', '要兔子還是老虎？', a ? '今天生意真好！' : '剛吹好的，還熱著！'],
      talk() {
        const a = age(), line = [['吹個什麼好呢？兔子？老虎？妖怪我可不吹，嚇到小孩。', '糖要趁熱吹，太急會破，太慢會硬。做人也差不多。'], ['現在最多人要的是你的糖人！你看，連武器都有。', '人一多，糖就不夠了。昨天我熬了三大鍋！'], ['我吹了一隻大魔王，結果一個小孩一口就把牠的頭咬掉了。', '天亮了，糖人在太陽底下閃閃的，多好看！']][a];
        snack('sugarman', line.map(s => [s]), ['糖人一支 5 兩，吃了補一顆心。要不要來一支？', '你精神好得很，先不用吃。肚子餓了、受傷了，再來找我。', '好，想吃再來。糖人不會跑掉的，大概吧。', '哎呀，銀兩不夠。沒關係，看我吹，不用錢。',
          () => `來，這支是${pick(['小兔子', '小老虎', '大鯉魚', '胖公雞', '翹鼻子的大象', hero('一隻猴子，像不像你？', '一條小龍，像不像你？')])}！小心黏牙。`, '（甜甜的，體力回復了一顆心！）'], ['來一支（5 兩）', '先不要']);
      }
    },
    waterboy: {
      hi: a => ['嘿咻、嘿咻……', a ? '今天第十桶！' : '這桶比昨天重。'],
      say: a => [[['借過借過！水潑出來我可不賠！'], ['池塘的水是甜的，煮茶最好。', '挑到客棧，老闆娘會多給我一碗飯。']], [['聽說暖泉村的水是熱的？那挑回來不就省了柴火！', '咦？走回來就涼了？你怎麼不早講！'], ['路上人變多了，我得一直喊借過，喉嚨比肩膀還累。']], [['天亮了，扁擔好像也變輕了。', '不對，是我忘了裝水。']]][a]
    },
    washmaid: {
      hi: () => ['搓一搓、搓一搓……', '這個怎麼洗不掉？'],
      say: a => [beat('palace') ? ['河邊總算能去了。衣服洗得乾淨，心裡也亮。', '不過我還是喜歡在這裡洗，有林嬸陪我說話。'] : ['南邊那條河最近老是有怪聲，我都不敢去洗衣服了。', '現在只好請阿牛挑水來，在這裡慢慢搓。'], a === 2 ? ['衣服曬出去，一下子就乾了！', '以前黑雲壓著，晾三天都還是濕的。'] : ['這件是彈弓屋老闆的。你看，袖子上全是洞。', '他說是老鼠咬的，我看是自己的彈丸打的。']]
    },
    beanaunt: {
      hi: () => ['來來來，我跟你說……', '你聽說了沒有？'],
      say: a => [done('letter') ? ['客棧老闆娘最近一直在哼歌。', '一封信而已，等了這麼多年。早知道，我就自己走去幫她送！'] : ['你知道嗎？客棧老闆娘每年都寫一封信，從來沒寄出去過。', '我怎麼知道的？我剝豆子剛好坐在窗戶下面嘛。'], F().bowl && F().bowl.all ? ['那個破碗爺啊，原來年輕的時候是點燈的！', '我就說嘛，他那雙手，不像是一輩子討飯的手。'] : ['雜貨鋪旁邊那個討飯的，每天晚上都對著碗說話。', '我偷看過一次，碗裡只有水。可是他笑得好開心。'], a === 2 ? ['我這把年紀，什麼沒看過？', '好吧，鎮上的人打贏大魔王，這個真的沒看過。'] : ['更夫一整個白天都在睡，晚上倒是精神好得很。', '敲鑼敲得比打雷還大聲，還說是怕我們睡不著！']]
    },
    fatkid: {
      hi: () => ['看我的彈珠！', '你抓不到我！'],
      say: a => [[['我的彈珠最多！可是都沒有大顆的。', '要是有一顆像拳頭那麼大的，我就是全鎮的老大！'], ['丫丫每次都說要打妖怪，然後就一直追我。', '我又不是妖怪！']], [['你也會打彈珠嗎？不會？', '那你會什麼？打妖怪？……喔。']], [['大家都說你是英雄。', '那你能不能叫丫丫不要再追我了？她只聽英雄的話。']]][a]
    },
    polegirl: {
      hi: () => ['嘿！哈！看招！', '妖怪別跑！'],
      say: a => [[['看招！你怎麼不倒下？你要倒下才對啊！'], [hero('你那根棍子借我耍一下好不好？一下下就好！', '你的劍好漂亮！借我看一下好不好？一下下就好！'), hero('＠不行不行，這根很重，會把你壓扁的。', '＠等你再長高一點，我就教你一招。')]], [['我長大也要去打魔王！還剩幾隻？', `還剩 ${Math.max(0, 10 - K.beat())} 隻？留一隻給我！`]], [['魔王都被你打完了，那我長大要打什麼？', '＠把這個鎮顧好，比打魔王還難喔。', '那我從現在開始練！']]][a]
    },
    watchman: {
      hi: () => [],
      say: a => [[['啊！三更了！咦，天還亮著。', '年紀大了，白天站著都能睡著。'], ['晚上沒有人敢出門，只有我和這面鑼。', '鏘的一聲敲下去，黑漆漆的也就沒那麼可怕了。']], [['啊！小心火燭！喔，是你啊。', done('lampHub') ? '以前夜裡黑漆漆的，現在廣場有燈，我走路都不用摸牆了。' : '最近晚上有人敢出來走路了，還會跟我打招呼。']], [['啊！我剛才夢到天亮了。', '咦？真的天亮了。那不是夢啊。']]][a]
    },
    courier: {
      hi: a => a ? ['信來囉——！', '這封是誰的？'] : ['路到底通了沒有？', '唉，又退回來了……'],
      say() {
        const n = ['lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'].filter(done).length, L = n ? [[`路通了！我這幾天跑了 ${n} 個地方，鞋底都磨平了。`, '你知道送信最棒的是什麼嗎？是開門的那個人，還沒看信就先笑了。']] : [['路都斷了，這袋信我背了三年，一封都送不出去。', '每天早上我都來這裡看一眼，說不定今天就通了。']];
        L.push(n === 5 ? ['袋子快空了。背了三年的信，差不多都送到了。', '其實還有一封，上面沒有寫名字。我再想想要送去哪裡。'] : ['你跑得快嗎？改天比一場！', hero('＠嘿嘿，我有筋斗雲，怕你輸得太難看。', '＠好呀，不過你得先把信放下。'), '那還是算了。信不能離開我的身上。']); return L;
      }
    },
    peddler: {
      hi: () => ['唉，再來一碗。', '這湯真好喝！'],
      say: a => [[['再這樣下去，我這批貨就要在客棧過年了。', '外面不是妖怪就是路斷了，我哪裡都去不了。'], ['你看這張地圖，畫圈的地方我全都要去。', '現在只去得了樓上的房間。']], [beat('palace') ? ['南邊通了，西邊也快了吧？我天天在這裡聽消息。', '託你的福，我的飯都比較香了。'] : ['聽說有人在收拾妖怪，是你嗎？', '拜託先收拾南邊那條河！我的貨要走水路！']], [['路全通了！我終於可以出發了！', '等我把這碗吃完。這裡的飯，我吃出感情來了。']]][a]
    }
  };
  const turn = (id, L) => { const n = tk[id] = (tk[id] == null ? -1 : tk[id]) + 1; return L[n % L.length]; }, tk = {};
  // 賣吃的：5 兩補一顆心。w：[問要不要買, 體力是滿的, 不買, 錢不夠, 拿到（函式）, 吃完]
  function snack(id, lines, w, opt) {
    const p = S().p, t = turn(id, lines); if (p.hp >= p.maxHp) return K.say(t.concat(w[1]));
    K.ask(t.concat(w[0]), y => { if (!y) return K.say([w[2]]); if (p.money < 5) { K.snd('no'); return K.say([w[3]]); } p.money -= 5; p.hp = Math.min(p.maxHp, p.hp + 2); K.snd('heal'); K.fx(p.x, p.y - 18, 'shimmer'); K.say([w[4](), w[5]]); }, opt);
  }

  // ───── 破碗爺：碗裡的夢 ─────
  // 第一次給 10 兩；每隻魔王第一次夢見也是 10 兩（已經給的那次算第一隻），之後免費。夢裡輸贏都不影響身上的東西。十隻都贏過，錢全部還回來
  const BOSS = ['cellar', 'palace', 'lavacave', 'icepalace', 'tomb', 'sandcity', 'tower', 'bogcave', 'gearworks', 'cloudpalace'];
  const bowl = () => F().bowl || (F().bowl = { paid: {}, best: {}, free: 0 }), won = () => BOSS.filter(m => bowl().best[m]).length, sec = t => t >= 60 ? `${Math.floor(t / 60)} 分 ${Math.floor(t % 60)} 秒` : `${t.toFixed(1)} 秒`;
  WHO.beggar = {
    hi: () => F().bowl ? ['碗裡有東西喔……', '睏了嗎？'] : ['行行好……', '好人有好報喔……'],
    talk() {
      const p = S().p;
      if (!F().bowl) return K.ask(['行行好，10 兩就好，我三天沒吃熱的了。'], y => {
        if (!y) return K.say(['沒關係，沒關係。肯停下來聽我說話的人，已經不多了。']); if (p.money < 10) { K.snd('no'); return K.say([`你也沒錢啊？……哈哈，那我們兩個一樣。`]); }
        p.money -= 10; K.snd('coin'); bowl().free = 1; K.say(['好人有好報。你等等，我這個碗，不只能討飯。', '（破碗爺往碗裡倒了一點水。水面晃了晃，慢慢地靜下來。）', '人這一輩子打過的架，都會留在心裡。看著碗裡的水睡著，就能再打一次。', '夢裡輸了不會痛，贏了也帶不走東西。只是，會知道自己變強了多少。'], () => dreamMenu());
      }, ['給 10 兩', '不好意思']);
      if (won() === 10 && !bowl().all) return story();
      dreamMenu();
    }
  };
  function dreamMenu() {
    const L = BOSS.filter(beat), p = S().p; if (!L.length) return K.say(['現在碗裡還是空的。', '等你打倒了一隻厲害的，再來看看吧。這個碗會等你。']);
    K.ask([bowl().all ? turn('bowl', ['今天想夢見誰？老朋友也好，老對手也好。', '碗還是那個碗，水還是那個水。變的是你。', '睏了就坐下來。這裡沒有人趕你。']) : turn('bowl', ['碗裡的水靜下來了。要睡一下嗎？', '每一隻你打倒過的，都還在碗裡等你。', '頭一次夢見誰，要給我 10 兩。做夢也是要吃飯的。'])], y => { if (!y) return K.say(['好，不睏就好。']);
      const list = BOSS.filter(beat); K.list({ title: '【碗裡的夢】想夢見誰？', sel: 0, bye: '不睏了？那改天再來。',
        rows: () => list.map(m => { const b = bowl().best[m], free = bowl().paid[m] || bowl().free > 0; return { label: K.boss(m), right: b ? `最快 ${sec(b)}` : free ? '還沒贏過' : '10 兩', desc: b ? '在夢裡贏過了。再打一次，看能不能更快。' : free ? '重新打一次。輸了會醒來，身上的東西都不會少。' : '頭一次夢見要 10 兩，之後都不用錢。', dim: !free && p.money < 10 }; }),
        pick: i => { const m = list[i], B = bowl(); if (!B.paid[m]) { if (B.free > 0) B.free = 0; else if (p.money < 10) { K.snd('no'); return K.toast('銀兩不夠。', 1.4); } else { p.money -= 10; K.snd('coin'); } B.paid[m] = 1; } K.list(null); K.say(['看著水面……慢慢地呼吸……', '（水面上，浮出了一個熟悉的影子。）'], () => K.dream(m, wake), { who: 'beggar' }); } });
    }, ['看著碗裡的水', '先不要']);
  }
  // 從夢裡醒來：贏了記下時間
  function wake(m, r) {
    const B = bowl(), n = K.boss(m), old = B.best[m], who = { who: 'beggar' };
    if (r.won) { const best = !old || r.t < old; if (best) B.best[m] = Math.max(0.1, Math.round(r.t * 10) / 10); K.snd('great');
      K.say([`醒啦？你在夢裡打贏了${n}，花了 ${sec(r.t)}。` + (old ? best ? '比上次還快！' : `最快的一次是 ${sec(old)}。` : ''), won() === 10 && !B.all ? '……十隻，都贏過了啊。' : old ? pick(['手腳俐落多了。', '你剛才睡著了還在笑。', '牠在夢裡，好像也挺高興再見到你。']) : `碗裡的夢，你贏過 ${won()} 隻了。`], won() === 10 && !B.all ? story : null, who); }
    else K.say([r.why === 'out' ? '醒啦？夢裡走太遠，就會自己醒過來。' : r.why === 'quit' ? '醒啦？不想打就不要打，夢是你的。' : pick(['醒啦？沒事，沒事，只是夢。', '哎喲，你剛才踢了我一腳。夢裡輸了？再睡一次就好。', '輸了也好，現在你知道牠哪一招最兇了。'])], null, who);
  }
  function story() {
    bowl().all = true; const p = S().p; K.say(['十隻都贏了。……那我也說個夢給你聽吧。', '以前有個點燈的人。每年秋天，他一個地方一個地方地走，替六座燈架點火。', '後來燈會不辦了，他不知道該去哪裡，就一直走、一直走。手上只剩下一個裝燈油的碗。', done('festival') ? '前幾天晚上，我坐在這裡，看到六盞燈一起亮起來。……這次，不是我點的。真好。' : '你看廣場上那六座燈架。等它們都亮起來的那天，記得來叫醒我。', '這些你拿回去。我本來就不缺錢，我缺的是有人陪我說說話。'], () => { p.money += 100; K.snd('get'); K.say(['（破碗爺把你給過的 100 兩，一塊不少地還給你了！）', '夢還是可以做，不用錢。什麼時候想來都行。'], null, { who: 'beggar' }); }, { who: 'beggar' });
  }

  // ───── 走動 ─────
  // map：在哪個鎮走（沒寫就是雲來鎮）；path：依序走過去再走回來；stop：走到兩頭停幾秒；v：每秒幾點
  const WALK = { waterboy: { path: [[27, 17], [27, 15], [11, 15]], stop: 4, v: 27, block: ['借過借過！', '小心，水要潑出來了！'] }, courier: { path: [[23, 22], [23, 23], [16, 23]], stop: 7, v: 40, block: ['讓一讓，送信的！'] } };
  const KIDS = { fatkid: { zone: [9, 8, 5, 5], v: 46 }, polegirl: { zone: [9, 8, 5, 5], v: 48, chase: 'fatkid' } };
  const CHAT = [
    { ids: ['washmaid', 'beanaunt'], sets: a => [[[0, '林嬸，你剝了幾斤了？'], [1, '說話又不用手，剝不完的！'], [0, '可是你剝三顆吃一顆！']], [[1, '我跟你說喔……'], [0, '又是客棧的事？'], [1, '你怎麼知道！']], a === 2 ? [[0, '今天太陽好大！'], [1, '曬得我都想把自己洗一洗。']] : [[0, '這朵黑雲，什麼時候才會散？'], [1, '快了快了，有人在忙著呢。']]] },
    { ids: ['fatkid', 'polegirl'], sets: () => [[[1, '站住！你是妖怪！'], [0, '為什麼每次都是我！']], [[0, '換你當妖怪啦！'], [1, '不要，我是大英雄！']], [[1, '看我的旋轉大竹竿！'], [0, '哇啊啊啊——！']]] }
  ];
  const near = (a, b, x, y) => Math.abs(a.x - b.x) < x && Math.abs(a.y - b.y) < (y == null ? x : y);
  let sayN = 0; const talk = (e, s, t) => { e.sayN = ++sayN; e.bo = null; e.ba = 1; e.sayP = [e.x, e.y]; e.sayM = 0; e.say = s; e.sayT = t || 1.3 + s.length * (G.lang === 'en' ? 0.055 : 0.11); };
  // 往 (x, y) 走一步；碰到主角、碰到東西就停。回傳 'go'、'hero'（主角擋著）、'wall'、'there'
  function stepTo(e, x, y, v, dt) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy), p = S().p; if (d < 1) return 'there'; const n = Math.min(d, v * dt), nx = e.x + dx / d * n, ny = e.y + dy / d * n, want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1;
    if (near({ x: nx, y: ny }, p, 14, 11) && Math.hypot(nx - p.x, ny - p.y) < Math.hypot(e.x - p.x, e.y - p.y)) return 'hero';
    if (!K.stand(e, nx, ny)) return 'wall'; e.x = nx; e.y = ny; e.face = e.want = want; e.mov = true; e.walkN = (e.walkN || 0) + n / 15; return 'go';
  }
  function walk(e, W, dt) {
    if (!e.pth) { e.pth = W.path.map(([x, y]) => [x * T + 8, y * T + 14]); e.k = 1; e.kd = 1; e.rest = 1 + Math.random() * 2; }
    if (e.rest > 0) { e.rest -= dt; return; }
    const q = e.pth[e.k], r = stepTo(e, q[0], q[1], W.v, dt); if (r === 'go') { e.wait = 0; return; }
    if (r === 'there') { const end = e.k + e.kd < 0 || e.k + e.kd >= e.pth.length; if (end) { e.kd = -e.kd; e.rest = W.stop; e.want = 0; } e.k += e.kd; return; }
    e.wait = (e.wait || 0) + dt; if (r === 'hero' && e.wait > 0.5 && !(e.sayT > 0) && !(e.cd > 0)) { talk(e, pick(W.block)); e.cd = 5; }
  }
  function play(e, W, dt) { // 小孩：跑到一個地方，停下來玩一下，再跑
    if (e.rest > 0) { e.rest -= dt; if (e.rest <= 0) { const [zx, zy, zw, zh] = W.zone, o = W.chase && (typeof W.chase === 'function' ? W.chase(e) : ent(W.chase)); let x = (zx + Math.random() * zw) * T, y = (zy + Math.random() * zh) * T + 10; if (o && Math.random() < 0.75) { const a = Math.random() * 6.283; x = o.x + cos(a) * 20; y = o.y + sin(a) * 14; } e.to = [Math.max(zx * T + 6, Math.min((zx + zw) * T - 6, x)), Math.max(zy * T + 12, Math.min((zy + zh) * T - 2, y))]; e.run = 2.6; } return; }
    if (!e.to) { e.rest = rnd(0.5, 2); return; } e.run -= dt; const r = stepTo(e, e.to[0], e.to[1], W.v, dt); if (r !== 'go' || e.run <= 0) { e.to = null; e.rest = rnd(0.8, 3.6); e.want = 0; if (r === 'hero') e.want = e.face; }
  }
  const ent = id => S().ents.find(e => e.type === 'npc' && e.id === id);

  // ───── 小動物 ─────
  // 不擋路；主角靠太近會自己讓開。黃狗看到人會轉過來搖尾巴；小雞一直跟著母雞
  // PETS：v 走多快、step 走幾點換一格、hi 看到人叫一聲（會轉過來坐著看你）、sit 休息時坐下、water 只在水裡游、shy 離多近就跑開、run 跑多快、roam 最多離家幾格
  const PETS = { dog: { v: 30, step: 1.7, hi: '汪！', sit: true, pat: ['汪！汪！', '（尾巴搖得更快了！）'] }, hen: { v: 20, step: 1.1 }, chick: { v: 20, step: 1.6 } }, STALLS = {}, TOY = {};
  // ASK：任務要找的東西，跟誰打聽（folk3.js）；HI：有任務的人平常冒的短句；ACT：每隔一陣子做的事；FLOAT：頭上飄的音符
  const ASK = {}, HI = {}, ACT = {}, FLOAT = {}, asked = id => (ASK[id] || []).find(q => !F()['a_' + q.k] && q.c());
  const wet = (x, y) => [-9, 9].every(q => K.tile(Math.floor((x + q) / T), Math.floor((y + 3) / T)) === '~' && K.tile(Math.floor((x + q) / T), Math.floor((y - 5) / T)) === '~');
  function pet(e, dt) {
    const p = S().p, P = PETS[e.k], lazy = P.hi ? rnd(3, 8) : rnd(1, 4); if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.face = 1; e.rest = rnd(1, 4); e.wn = 0; } e.mov = false; if (P.still) return; const d = Math.hypot(e.x - p.x, e.y - p.y);
    const go = (x, y, v) => { const dx = x - e.x, dy = y - e.y, L = Math.hypot(dx, dy); if (L < 1.5) return false; const n = Math.min(L, v * dt), nx = e.x + dx / L * n, ny = e.y + dy / L * n; if (Math.abs(dx) > 1) e.face = dx > 0 ? 1 : -1; if (P.water ? !wet(nx, ny) : !K.stand(e, nx, ny)) return false; if (P.roam && Math.hypot(nx - e.hx, ny - e.hy) > P.roam * T && Math.hypot(nx - e.hx, ny - e.hy) > Math.hypot(e.x - e.hx, e.y - e.hy)) return false; e.x = nx; e.y = ny; e.mov = true; e.wn += n; return true; };
    if (d < (P.shy || 13)) { const a = Math.atan2(e.y - p.y, e.x - p.x) || 0.7; e.to = null; e.rest = 0.4; if ([0, 0.8, -0.8, 1.5, -1.5].some(q => go(e.x + cos(a + q) * 12, e.y + sin(a + q) * 12, P.run || 66))) { if (e.k === 'hen' && !(e.cl > 0)) { e.cl = 2; e.flap = 0.5; } } return; }
    e.cl = Math.max(0, (e.cl || 0) - dt); e.flap = Math.max(0, (e.flap || 0) - dt);
    if (P.hi && d < 58) { e.happy = 1; e.face = p.x > e.x ? 1 : -1; e.to = null; e.rest = 1.5; if (!e.met) { e.met = 1; talk(e, P.hi, 1.2); } return; } if (P.hi) { e.happy = 0; if (d > 120) e.met = 0; }
    if (e.k === 'chick') { const m = S().ents.find(o => o.type === 'pet' && o.k === 'hen'); if (m) { const x = m.x - (m.face || 1) * (9 + e.i * 7) + sin(e.t * 0.9 + e.i * 2) * 4, y = m.y + 2 + cos(e.t * 0.7 + e.i * 2.4) * 4; if (Math.hypot(x - e.x, y - e.y) > 5 || e.mv2) { e.mv2 = (go(x, y, 34) || go(x, e.y, 34) || go(e.x, y, 34)) && Math.hypot(x - e.x, y - e.y) > 2; } } return; }
    if (e.rest > 0) { e.rest -= dt; if (e.rest <= 0) { const r = e.r || 1.6; e.to = [e.hx + rnd(-r, r) * T, e.hy + rnd(-r, r) * T * 0.6]; e.run = 3; } return; }
    if (!e.to) { e.rest = rnd(1, 3); return; } e.run -= dt; if (!go(e.to[0], e.to[1], P.v) || e.run <= 0) { e.to = null; e.rest = lazy; }
  }

  // ───── 每一格 ─────
  let chatT = 3, chat = null, last = null;
  function tick(dt) {
    const st = S(), p = st.p; if (st.fest || !p) return; if (last !== st.map) { last = st.map; chat = null; chatT = 2.5; }
    let busy = 0; for (const e of st.ents) if (e.sayT > 0) { e.sayT -= dt; busy++; }
    for (const e of st.ents) {
      if (e.type === 'pet') { e.heart = Math.max(0, (e.heart || 0) - dt); pet(e, dt); continue; } if (e.type === 'toy') { e.t += dt; TOY[e.k](e, dt); continue; } if (e.type !== 'npc') continue; if (ACT[e.id]) ACT[e.id](e, dt, p); const say = WHO[e.id] ? WHO[e.id].hi : HI[e.id]; if (!say) continue;
      e.cd = Math.max(0, (e.cd || 0) - dt); e.mov = false; if (e.up > 0 && (e.up -= dt) <= 0) e.spr = 'watchman';
      if (e.back > 0) { e.back -= dt; if (e.back <= 0) e.want = e.home || 0; continue; } // 剛講完話：站著等一下
      if (e.later && (e.later[0] -= dt) <= 0) { talk(e, e.later[1]); e.later = null; }
      const W0 = WALK[e.id], W = W0 && W0.at ? W0.at[st.map] : W0 && st.map === (W0.map || 'hub') ? W0 : null, Q = KIDS[e.id]; if (W) walk(e, W, dt); else if (Q) { play(e, Q, dt); if (Q.act) Q.act(e, dt, p); } else if (e.home) e.want = e.home;
      if (e.cd <= 0 && busy < 2 && !(e.sayT > 0) && near(e, p, 50, 40) && !(chat && chat.g.ids.includes(e.id))) { const q = asked(e.id), L = q ? [q.hi] : G.quests && G.quests.mark(e.id) ? [] : say(age()); if (L.length) { const s = L[((e.hn || 0) + 1) % L.length]; if (crowded([[e, s]])) { e.cd = rnd(1, 2); continue; } e.hn = (e.hn || 0) + 1; talk(e, s); busy++; } e.cd = rnd(13, 20); }
    }
    if (chat) { chat.t -= dt; if (chat.t <= 0) { const q = chat.L[chat.i++], e = q && ent(chat.g.ids[q[0]]); if (!e || !near(e, p, 130, 100)) { chat = null; chatT = rnd(9, 15); } else { talk(e, q[1]); chat.t = e.sayT + 0.35; } } }
    else if ((chatT -= dt) <= 0) { chatT = 1; const L = CHAT.filter(g => g.ids.every(id => { const e = ent(id); return e && near(e, p, 96, 74); })); if (L.length) { const g = pick(L), sets = g.sets(age()), n = (g.n == null ? -1 : g.n) + 1, Z = sets[n % sets.length]; if (crowded(Z.map(q => [ent(g.ids[q[0]]), q[1]]))) return; g.n = n; chat = { g, L: Z, i: 0, t: 0 }; for (const id of g.ids) ent(id).cd = 12; } }
  }

  // ───── 畫小動物和攤子（跟人物同一支畫筆：一格地 48 點）─────
  const { Pen, R, TAU, ik } = G.rig, C = G.npcKit.C, once = {}, memo = (k, f) => once[k] || (once[k] = f());
  const DOG = R('#6a3a18 #a0622a #d09448 #f0c078 #ffe6b4'), CRM = R('#a88860 #d8bc90 #f6e4c0 #fff6e0 #ffffff'), HEN = R('#5a2a18 #8e4a26 #bc7238 #e4a058 #ffd498'), CHK = R('#b8801c #e4b030 #fcd858 #ffee98 #fffbd8'), SUG = R('#8a4408 #c87414 #f4a828 #ffd468 #fff6c8');
  function dog(f, mode) { // mode：0 站著、1 走路、2 坐著搖尾巴
    const p = new Pen(), a = f / 8 * TAU, w = mode === 1 ? a : 0, wag = sin(a * 2) * (mode === 2 ? 1 : 0.35), up = mode === 1 ? Math.abs(sin(w)) * 0.8 : sin(a) * 0.4;
    if (mode === 2) {
      p.begin().chain([[-7, -5], [-11.4, -9], [-12 + wag * 2.4, -15]], 2.4, 1.5).fill(DOG, { r: 2.2, b: 0.06 }); p.begin().cap(4, -11, 2.2, 5.4, -1.6, 1.9).fill(DOG, { r: 2.2, b: -0.12 });
      p.begin().poly([[-8.4, 0], [-9, -6], [-4, -13], [2, -18], [6.4, -15], [6.6, -8], [3, -3], [1, 0]], true).fill(DOG, { r: 5 }); p.begin().ell(-3.6, -4.4, 4.4, 4.2).fill(DOG, { r: 4, b: 0.06 }); p.begin().ell(4.6, -10.6, 2.2, 4.6).fill(CRM, { r: 2.2, edge: 0 }); p.begin().cap(3, -11, 2.2, 3.8, -1.6, 2).fill(DOG, { r: 2.2, b: 0.04 }); for (const x of [-2.4, 4.8]) p.begin().ell(x, -1.2, 2.8, 1.5).fill(CRM, { r: 1.6 }); headD(6.6, -22 - up); return p.done(false);
    }
    p.begin().chain([[-10, -15], [-14.4, -18.6], [-13.4 + wag * 1.6, -23.4]], 2.3, 1.5).fill(DOG, { r: 2.2, b: 0.06 });
    const leg = (x, k, b) => { const t = mode === 1 ? cos(w + k) * 3.6 : 0, u = mode === 1 ? Math.max(0, -sin(w + k)) * 2 : 0; p.begin().cap(x, -10, 2.4, x + t, -2 - u, 1.7).fill(DOG, { r: 2.2, b }); p.begin().ell(x + t + 0.8, -1.2 - u, 2.4, 1.4).fill(CRM, { r: 1.5, b }); };
    leg(-6.4, Math.PI, -0.16); leg(7.4, 0, -0.16); p.begin().ell(0, -12.6 - up, 11, 5.6).fill(DOG, { r: 5 }); p.begin().ell(1.4, -9.4 - up, 7.4, 2.4).fill(CRM, { r: 2.4, edge: 0 }); leg(-8, 0, 0.04); leg(5.8, Math.PI, 0.04); headD(12, -20.4 - up); return p.done(false);
    function headD(x, y) { p.begin().poly([[x - 4.6, y - 3], [x - 4.4, y - 9.4], [x - 0.4, y - 5.4]], true).fill(DOG, { r: 1.8, b: -0.16 }); p.begin().ell(x, y, 6.4, 5.8).fill(DOG, { r: 5, b: 0.06 }); p.begin().ell(x + 5.2, y + 1.8, 4, 2.9).fill(CRM, { r: 2.6, b: 0.06, edge: 0.7 }); p.begin().poly([[x - 2, y - 4], [x + 0.4, y - 10.6], [x + 3.4, y - 4.6]], true).fill(DOG, { r: 2, b: 0.04 }); p.px(x + 0.8, y - 6.6, '#e8a088'); p.px(x + 0.8, y - 7.6, '#e8a088'); for (const [u, v] of [[8.4, 0.4], [9.2, 0.4], [8.8, 1.2]]) p.px(x + u, y + v, '#2a1620'); if (f === 5 && mode !== 1) for (const u of [2, 3, 4]) p.px(x + u, y - 0.6, '#2a1620'); else { for (const v of [-1.8, -0.8, 0.2]) { p.px(x + 2.8, y + v, '#2a1620'); p.px(x + 3.8, y + v, '#2a1620'); } p.px(x + 2.8, y - 1.8, '#ffffff'); } for (const u of [5, 6, 7]) p.px(x + u, y + 3.6, '#8a4a34'); if (mode === 2) { p.px(x + 6, y + 4.6, '#f07a78'); p.px(x + 7, y + 4.6, '#f07a78'); p.px(x + 6, y + 5.6, '#e05a60'); } }
  }
  function hen(f, mode) { // mode：0 站著、1 走路、2 低頭啄、3 拍翅膀
    const p = new Pen(), a = f / 8 * TAU, nod = mode === 1 ? cos(a) * 1.4 : 0, down = mode === 2 ? (f % 4 < 2 ? 1 : 0.86) : 0;
    for (const [x, k] of [[-1.4, 0], [1.8, Math.PI]]) { const t = mode === 1 ? cos(a + k) * 2.6 : 0, u = mode === 1 ? Math.max(0, -sin(a + k)) * 1.4 : 0; for (let v = 0; v < 5; v++) p.px(x + t * v / 4, -5 + v - (v > 2 ? u : 0), '#e89a30'); for (const q of [0, 1, 2]) p.px(x + t + q, -u, '#d8842a'); }
    for (const [u, v] of [[-12.6, -13], [-12, -16.4], [-9.6, -18.4]]) p.begin().chain([[-5, -9], [u, v]], 2.6, 1.1).fill(HEN, { r: 2, b: -0.1 }); p.begin().ell(-0.6, -9, 7.6, 5.6).fill(HEN, { r: 5 }); p.begin().ell(3.4, -8.2, 3.6, 4.2).fill(CRM, { r: 3.4, edge: 0, b: 0.02 });
    p.begin(); if (mode === 3) p.poly([[-4, -10], [-6 - (f % 2) * 2, -17 - (f % 2) * 2], [2, -12], [2, -8]], true).fill(HEN, { r: 2.6, b: 0.12 }); else p.ell(-2, -9, 4.6, 3.2, 0.2).fill(HEN, { r: 3, b: 0.12, edge: 0.7 });
    const hx = 5.8 + nod + down * 4.6, hy = -16.6 + down * 11; p.begin().cap(4, -10.6, 2.8, hx, hy + 1, 2.3).fill(CRM, { r: 2.6, b: 0.02 }); p.begin().ell(hx + 0.4, hy, 3.1, 3).fill(CRM, { r: 2.8, b: 0.06 }); p.begin().ell(hx - 1, hy - 3.2, 1.2, 1.5).ell(hx + 0.9, hy - 3.7, 1.2, 1.6).ell(hx + 2.4, hy - 2.8, 0.9, 1.2).fill(C.RED, { r: 1.4, b: 0.1 }); p.begin().poly([[hx + 3, hy - 0.8], [hx + 6, hy + 0.5], [hx + 3, hy + 1.4]]).fill(C.GOLD, { r: 1.2, b: 0.06 }); p.px(hx + 1.4, hy - 0.8, '#2a1620'); p.px(hx + 1.4, hy + 0.2, '#2a1620'); p.px(hx + 2.6, hy + 2.2, '#d8402c'); p.px(hx + 2.6, hy + 3.2, '#d8402c'); return p.done(false);
  }
  function chick(f, mode) { const p = new Pen(), u = mode === 1 ? f % 2 : 0, d = mode === 2 && f % 4 < 2 ? 1 : 0; for (const [x, k] of [[-1, 0], [1.2, 1]]) { p.px(x, -1 - (k === u && mode === 1 ? 1 : 0), '#e08a28'); p.px(x + 1, -(k === u && mode === 1 ? 1 : 0), '#d07a20'); } p.begin().ell(0, -4.2 - u * 0.6, 3.6, 3).fill(CHK, { r: 3 }); p.begin().ell(2 + d, -7.6 - u * 0.6 + d * 2.4, 2.6, 2.5).fill(CHK, { r: 2.4, b: 0.08 }); p.px(3 + d, -8.2 - u * 0.6 + d * 2.4, '#2a1620'); p.px(4.8 + d, -7.4 - u * 0.6 + d * 2.4, '#e8842a'); p.px(5.8 + d, -7.4 - u * 0.6 + d * 2.4, '#e8842a'); p.px(-1.4, -4.6, CHK[1]); p.px(-0.4, -4, CHK[1]); return p.done(false); }
  // 菜攤：紅白布棚，斜擺的三籃菜；糖人攤：小爐子上一鍋糖、草把上插滿糖人
  function vegStall() {
    const p = new Pen(), L = C.WOOD; for (const x of [-20, 20]) p.begin().cap(x, 0, 1.4, x, -52, 1.4).fill(L, { r: 1.5, b: 0.06 }); p.begin().poly([[-22, -16], [22, -16], [20, -2], [-20, -2]]).fill(L, { r: 3, b: -0.06, paint: (x, y) => Math.floor(y + 60) % 5 === 0 ? L[1] : null });
    p.begin().poly([[-20, -27], [20, -27], [23, -15], [-23, -15]]).fill(L, { r: 2, b: 0.1 }); const basket = (x, y, col, dots) => { p.begin().ell(x, y, 7.2, 4.4).fill(C.STRAW, { r: 2, b: -0.04, paint: (u, v) => (Math.floor(u) + Math.floor(v) * 2) % 4 === 0 ? C.STRAW[1] : null }); for (const [u, v, r] of dots) p.begin().ell(x + u, y + v, r, r * 0.9).fill(col, { r, b: 0.08 }); };
    basket(-13.6, -20, C.LEAF, [[-3, -1.6, 3], [2.8, -2, 3.2], [0, 0.6, 3]]); for (const [x, y] of [[-17, -22], [-11, -22.6], [-13.4, -19.6]]) { p.px(x, y, '#e8f8c0'); p.px(x + 1, y, '#e8f8c0'); } basket(0.4, -20, C.RED, [[-3.4, -1.4, 2.6], [0.4, -2.4, 2.7], [3.8, -1.2, 2.5], [-1.4, 0.8, 2.6], [2.2, 0.9, 2.5]]); for (const [x, y] of [[-3, -23.4], [0.8, -24.6], [4.2, -23.2]]) p.px(x, y, C.GREEN[3]);
    p.begin().ell(14, -20, 7.2, 4.4).fill(C.STRAW, { r: 2, b: -0.04 }); for (const [x, k] of [[10.4, -0.2], [13, 0], [15.6, 0.1], [18, 0.3]]) { p.begin().cap(x, -23, 1.8, x + k * 6, -17.4, 0.7).fill(C.GOURD, { r: 1.7, b: 0.04 }); for (const q of [-1, 0, 1]) p.px(x + q, -25.4 - (q ? 0 : 1), C.GREEN[3]); }
    const top = x => -58 + Math.abs(x) * 0.1, bot = x => -45 + Math.abs(sin((x + 24) / 8 * Math.PI)) * 3, Z = [[-19, -59], [19, -59]]; for (let x = 24; x >= -24; x -= 1) Z.push([x, bot(x)]); void top; p.begin().poly(Z).fill(C.CREAM, { r: 4, b: 0.02, paint: (x, y) => { const k = Math.floor((x * (19 + (y + 59) * 0.36) ** -1 * 19 + 24) / 8); return k % 2 === 0 ? (y < -54 ? C.RED[3] : y > bot(x) - 3 ? C.RED[1] : C.RED[2]) : null; } }); return p.done(false);
  }
  function sugarStall(f) {
    const p = new Pen(), L = C.WOOD, a = f / 8 * TAU; p.begin().cap(13, 0, 1.4, 13, -34, 1.4).fill(L, { r: 1.5 }); p.begin().cap(13, -33, 5, 13, -47, 5).fill(C.STRAW, { r: 4.4, paint: (x, y) => (Math.floor(x * 2) + Math.floor(y)) % 5 === 0 ? C.STRAW[1] : null }); for (const y of [-34, -46]) p.begin().chain([[8.4, y], [17.6, y]], 1, 1).fill(C.RED, { r: 1.1, b: 0.1 });
    const fig = (x, y, u, v, col, kind) => { p.begin().cap(x, y, 0.6, u, v, 0.6).fill(C.STRAW, { r: 0.8 }); p.begin().ell(u, v, 3.2, 2.9); if (kind === 0) p.ell(u - 1.4, v - 4, 1, 2.2).ell(u + 1.4, v - 4, 1, 2.2); else if (kind === 1) p.ell(u + 3.4, v + 0.6, 2, 1.4).ell(u - 3.4, v - 1.4, 1.6, 2); else p.ell(u, v - 3.6, 2.2, 2); p.fill(col, { r: 2.6, b: 0.14 }); p.px(u - 1, v - 1.4, '#ffffff'); }; fig(9, -36, 2.6, -41, SUG, 0); fig(17, -36, 22.6, -40, C.RED, 1); fig(9.6, -44, 4, -51.6, C.GREEN, 2); fig(16.6, -45, 21.4, -52, SUG, 1); fig(13, -47, 12.8, -57, C.PINK, 0);
    p.begin().poly([[-18, -17], [7, -17], [6, 0], [-17, 0]]).fill(L, { r: 3.4, paint: (x, y) => Math.floor(x + 60) % 6 === 0 ? L[1] : null }); p.begin().poly([[-10, -11], [-1, -11], [-1, -2.4], [-10, -2.4]]).fill(C.HBK, { r: 1.6, b: -0.2 }); for (const [x, h] of [[-7.6, 3 + sin(a)], [-5, 4.6 + sin(a + 2)], [-2.8, 3 + sin(a + 4)]]) { p.begin().ell(x, -3 - h * 0.5, 1.5, h * 0.6).fill(C.GOURD, { r: 1.4, b: 0.2, edge: 0 }); p.px(x, -3.4, '#fff2a0'); }
    p.begin().poly([[-20, -19.6], [9, -19.6], [8, -16.4], [-19, -16.4]]).fill(L, { r: 1.6, b: 0.14 }); p.begin().poly([[-14, -25], [2, -25], [0.4, -19], [-12.4, -19]]).fill(C.GOLD, { r: 3, b: -0.16 }); p.begin().ell(-6, -25, 8, 2.3).fill(SUG, { r: 2, b: 0.1 }); const b = (f * 1.7) % 9 - 10; p.px(b, -25.4, '#fff6c8'); p.px(b + 1, -25.4, '#fff6c8'); for (let k = 0; k < 4; k++) { const h = (k * 4 + f * 2) % 16; p.px(-6 + sin(h * 0.5 + k) * 3, -28 - h, h < 9 ? '#ffffff' : '#e4e0f0'); } return p.done(false);
  }
  function drawEnt(c, st, e, x, y) {
    let F0; const f = Math.floor((e.t || 0) * 8 + (e.i || 0) * 3) % 8;
    if (e.type === 'toy') return G.folk.TOYDRAW(c, e, x, y);
    if (e.type === 'stall' && STALLS[e.k]) F0 = memo(e.k + f, () => STALLS[e.k].paint(f)); else if (e.type === 'stall') F0 = e.k === 'veg' ? memo('veg', vegStall) : memo('sugar' + f, () => sugarStall(f));
    else { const P = PETS[e.k], w = Math.floor((e.wn || 0) / P.step) % 8, pk = !e.mov && (e.t * 0.35 + (e.i || 0) * 0.3) % 1 < 0.45, m = e.mov ? 1 : P.sit ? (e.happy || e.rest > 2 ? 2 : 0) : e.k === 'hen' && e.flap > 0 ? 3 : pk ? 2 : 0, q = m === 1 ? w : f, fn = P.paint || { dog, hen, chick }[e.k]; F0 = memo(e.k + (P.paint ? e.i || 0 : '') + m + '_' + q, () => fn(q, m, e.i || 0)); if (e.k === 'dog' && m === 2 && !e.happy) F0 = memo('dog2_' + (f === 5 ? 5 : 0), () => dog(f === 5 ? 5 : 0, 2)); }
    if (e.face === -1) { c.save(); c.scale(-1, 1); c.drawImage(F0.im, -x - F0.at[0], y - F0.at[1]); c.restore(); } else c.drawImage(F0.im, x - F0.at[0], y - F0.at[1]);
  }

  // ───── 頭上的泡泡、打瞌睡的 z、夢裡的計時 ─────
  const headH = e => e.type === 'pet' ? 20 : (e.hh || (e.hh = G.npc(e.spr, 0, 0).at[1] / G.K)) + 1;
  function overlay(b, U) {
    const st = S(); if (st.dream) dreamDraw(b, U); if (st.fest || st.dialog || st.pause || st.list || st.slide || st.hold || st.fishing) return;
    for (const e of st.ents) {
      const x = e.x - st.cam.x, y = e.y - st.cam.y; if (x < -20 || x > 340 || y < 0 || y > 240) continue;
      if (e.type === 'npc' && e.spr === 'watchman') for (let k = 0; k < 2; k++) { const u = (st.t * 0.4 + k * 0.5) % 1; U.text('z', x + 9 + u * 7 + sin(u * 6) * 1.4, y - headH(e) - u * 12, { size: 6 + u * 3, color: '#dfe8ff', a: Math.min(1, (1 - u) * 2.4) }); }
      if (e.type === 'npc' && FLOAT[e.id] && !(e.sayT > 0)) FLOAT[e.id]().forEach((s, k, L) => { for (let j = 0; j < 2; j++) { const u = (st.t * 0.32 + j * 0.5 + k * 0.23) % 1; U.text(s, x + 8 + k * 5 - L.length * 2 + sin(u * 7 + k) * 3, y - headH(e) + 6 - u * 20, { size: 7 + k, color: k ? '#ffe8a0' : '#ffffff', a: Math.min(1, (1 - u) * 2.2) }); } });
      if (e.type === 'pet' && PETS[e.k].zzz && !(e.sayT > 0)) { const u = (st.t * 0.35) % 1; U.text('z', x - 3 + u * 6, y - 12 - u * 10, { size: 5.5 + u * 2.5, color: '#dfe8ff', a: Math.min(1, (1 - u) * 2.4) }); }
      if (e.heart > 0) { const u = 1 - e.heart / 1.4; U.text('♥', x, y - headH(e) - 4 - u * 12, { size: 9, align: 'center', color: '#ff7a90', a: Math.min(1, (1 - u) * 2) }); }
    }
    for (const o of layout(st.t).reverse()) bubble(b, U, o);
  }
  // 太長的話分成兩行：先找靠近中間的標點，標點不放在行首
  function halve(s) {
    if (G.lang === 'en') { if (G.tw(s) <= 11) return [s]; const W = s.split(' '); let b = [s]; W.forEach((_, i) => { if (!i) return; const q = [W.slice(0, i).join(' '), W.slice(i).join(' ')], m = Math.max(...q.map(G.tw)); if (b.length < 2 || m < Math.max(...b.map(G.tw))) b = q; }); return b; } // 英文：在空格斷成一樣長的兩行
    if (s.length <= 11) return [s]; const m = s.length / 2; let k = 0; for (let i = 1; i < s.length; i++) if ('，。！？、…～'.includes(s[i - 1]) && !'，。！？、…～'.includes(s[i]) && Math.abs(i - m) < Math.abs(k - m)) k = i;
    if (Math.abs(k - m) > 3) { k = Math.ceil(m); while (k < s.length - 1 && '，。！？、…～'.includes(s[k])) k++; } return [s.slice(0, k), s.slice(k)];
  }
  const BZ = G.lang === 'en' ? 5 : 5.5, BH = BZ * 4 / 3; // 泡泡裡字的大小、行高
  // 泡泡的大小和原本的位置（螢幕座標；x、y 是頭頂）
  function box0(e, s) {
    const st = S(), L = halve(s), w = Math.max(...L.map(q => G.lang === 'en' ? G.tw(q) : [...q].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.6 : 1), 0))) * BZ + 9, h = L.length * BH + 5, x = e.x - st.cam.x, y = e.y - st.cam.y - headH(e) - 2;
    return { e, L, w, h, x, y, x0: Math.max(4, Math.min(316 - w, x - w / 2)), y0: y - h - 4 };
  }
  const lap = (a, b, g) => a.x0 < b.x0 + b.w + g && b.x0 < a.x0 + a.w + g && a.y0 < b.y0 + b.h + g && b.y0 < a.y0 + a.h + g;
  // 這幾句話（[人, 話]）現在說出來，會不會疊到別人正在說的話、或正在聊天的人等一下要說的話：會的話先等一下
  function crowded(P) {
    const B = []; for (const o of S().ents) if (o.sayT > 0) B.push(box0(o, o.say)); if (chat) for (const q of chat.L) { const o = ent(chat.g.ids[q[0]]); if (o) B.push(box0(o, q[1])); }
    return P.some(([e, s]) => { const a = box0(e, s); return B.some(o => o.e !== e && lap(a, o, 5)); });
  }
  // 排位置：站著的人、先開口的留在原位；走動的、後開口的疊到了就往上、往旁邊讓（挑移動最少的）；真的沒有空位就先不顯示。滑過去，不要用跳的
  let layT = 0;
  function layout(t) {
    const k = Math.min(1, Math.max(0, t - layT) * 12); layT = t; const A = [];
    const T = S().ents.filter(o => o.sayT > 0); for (const e of T) if (e.sayP && Math.abs(e.x - e.sayP[0]) + Math.abs(e.y - e.sayP[1]) > 2) e.sayM = 1; // 講話的時候走動過
    for (const e of T.sort((a, b) => (a.sayM || 0) - (b.sayM || 0) || (a.sayN || 0) - (b.sayN || 0))) {
      const o = box0(e, e.say); if (o.x < -20 || o.x > 340 || o.y0 < 25 || o.y > 240) continue; const X = o.x0, Y = o.y0, ok = (x, y) => y >= 25 && x >= 4 && x + o.w <= 316 && o.x > x - 30 && o.x < x + o.w + 30 && !A.some(q => lap({ x0: x, y0: y, w: o.w, h: o.h }, q, 2.5)); let best = null;
      if (!A.some(q => lap(o, q, 2.5))) best = [X, Y]; else { const xs = [X], ys = [Y]; for (const q of A) { xs.push(q.x0 - o.w - 3, q.x0 + q.w + 3); ys.push(q.y0 - o.h - 3); } let m = 1e9; for (const x of xs) for (const y of ys) { const d = Math.abs(x - X) + Math.abs(y - Y) * 1.2; if (y <= Y && d < m && ok(x, y)) { m = d; best = [x, y]; } } }
      if (!best) { e.bo = null; continue; } const g = [best[0] - X, best[1] - Y]; e.bo = e.bo ? [e.bo[0] + (g[0] - e.bo[0]) * k, e.bo[1] + (g[1] - e.bo[1]) * k] : g; o.x0 = best[0]; o.y0 = best[1]; o.dx = X + e.bo[0]; o.dy = Y + e.bo[1]; // dx、dy：滑到一半的位置
      const hit = () => A.some(q => q.a > 0 && lap({ x0: o.dx, y0: o.dy, w: o.w, h: o.h }, { x0: q.dx, y0: q.dy, w: q.w, h: q.h }, 1.5)); // 滑過去的路上會壓到別人：不滑了，直接到定位再淡入
      o.a = e.ba = Math.min(1, (e.ba == null ? 1 : e.ba) + k * 0.7); if (hit()) { e.bo = g; o.dx = best[0]; o.dy = best[1]; o.a = e.ba = hit() ? 0 : 0.01; } A.push(o);
    }
    return A;
  }
  function bubble(b, U, { L, w, h, x, y, a, dx: x0, dy: y0 }) {
    if (a < 0.02) return; b.globalAlpha = a;
    const box = (g, c) => { b.fillStyle = c; b.beginPath(); b.roundRect(x0 - g, y0 - g, w + g * 2, h + g * 2, 4); b.fill(); const u = Math.max(x0 + 6, Math.min(x0 + w - 6, x)); b.beginPath(); b.moveTo(u - 3 - g, y0 + h - 0.5); b.lineTo(u + 3 + g, y0 + h - 0.5); b.lineTo(u + (x - u) * 0.75, y + g * 1.4); b.fill(); };
    box(0.9, '#3a2440'); box(0, '#fffaf0'); L.forEach((q, i) => U.text(q, x0 + w / 2, y0 + 3 + i * BH, { size: BZ, align: 'center', color: '#3a2440', outline: false, a })); b.globalAlpha = 1;
  }
  let dv = null;
  function dreamDraw(b, U) { // 夢裡：四周一圈淡淡的紫霧，右上角記時間
    if (!dv) { dv = b.createRadialGradient(160, 104, 78, 160, 100, 200); dv.addColorStop(0, 'rgba(150,120,230,0)'); dv.addColorStop(1, 'rgba(150,120,230,0.42)'); }
    const st = S(), D = st.dream; b.fillStyle = dv; b.fillRect(0, 0, 320, 200); b.fillStyle = '#e6dcff'; for (let k = 0; k < 7; k++) { const u = (st.t * 0.05 + k * 0.143) % 1, x = (k * 53 + sin(st.t * 0.4 + k) * 12) % 320, a = sin(u * Math.PI) * 0.5; b.globalAlpha = a; b.beginPath(); b.arc(x, 200 - u * 190, 1 + (k % 3) * 0.5, 0, 7); b.fill(); } b.globalAlpha = 1; if (!st.pause && !st.dialog) U.text(`夢中　${sec(D.t)}`, 312, 6, { size: 9, align: 'right', color: '#e6dcff' });
  }

  G.folk = {
    init(k) { Object.assign(K, k); }, ASK, HI, ACT, FLOAT, WHO, WALK, KIDS, CHAT, PETS, STALLS, TOY, BOSS, layout, box0, lap, kit: { K, hero, beat, done, over, pick, near, talk, snack, ent, rnd }, tick, drawEnt, overlay, dreamMenu, wake, ent,
    // 摸摸小動物：面前有願意給摸的（狗、貓、毛驢）就摸一下。貓要摸三次才肯理人
    pat(fx, fy) {
      const e = S().ents.find(o => o.type === 'pet' && PETS[o.k].pat && Math.abs(o.x - fx) < 13 && Math.abs(o.y - 4 - fy) < 12); if (!e || e.heart > 0.7) return !!e; const P = PETS[e.k], f = F(), id = 'pat_' + e.k + (e.i || 0), n = f[id] = (f[id] || 0) + 1; e.happy = 1; e.rest = 3; e.to = null; K.snd('heart', P.still ? 0.7 : 1.1, 0.5);
      if (P.coy && n < 3) talk(e, P.coy[n - 1], 1.4); else { e.heart = 1.4; if (n % 3 === 0 || P.still) talk(e, P.pat[Math.floor(n / 3) % P.pat.length], 1.6); } return true;
    },
    talk(id) {
      const q = asked(id); if (q) { F()['a_' + q.k] = 1; const e = ent(id); if (e) { e.sayT = 0; e.cd = 14; } K.snd('solve', 1, 0.5); K.say(q.say); return true; }
      const w = WHO[id]; if (!w) return false; const e = ent(id); if (e) { e.sayT = 0; e.cd = 14; if (id === 'watchman') { e.spr = 'watchmanup'; e.up = 3; K.snd('clang', 0.8, 0.8); } }
      if (w.talk) w.talk(); else K.say(turn(id, w.say(age())), w.after); return true;
    }
  };
})();
