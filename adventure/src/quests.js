'use strict';
// 支線「六鄉燈會」：六個鎮的居民、任務、花燈、驛站、小遊戲，還有任務頁和野外地圖。
//   進度記在 flags：s_代號 1＝進行中、2＝做完；撿到的東西 g_代號；三個小寶物 tmap（尋寶圖）、tbell（聚寶鈴）、tforge（淬火）。
//   全部可以不做，不影響破關。獎勵只給錢、方便的東西和故事，不送心、不送葫蘆瓶。
(function () {
  const TOWN = ['雲來鎮', '蘆灣村', '聽雷村', '暖泉村', '胡楊驛', '銅鈴坊'], LAMP = ['雲燈', '魚燈', '鼓燈', '梅燈', '駝鈴燈', '走馬燈'], LQ = ['lampHub', 'lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'];
  const TMAP = [['hub', 20, 20], ['reedbay', 13, 9], ['drumvil', 17, 34], ['hotspring', 29, 6], ['poplar', 20, 16], ['bellwork', 32, 13]]; // 驛站停車的位置
  let K = null; // game.js 給的工具
  const S = () => G.st, F = () => S().flags, T = 16, R = G.R || 2, sin = Math.sin, cos = Math.cos;
  const n = f => K.beat(), s = id => id === 'catfish' && F().kidFish ? 2 : F()['s_' + id] || 0, set = (id, v) => { F()['s_' + id] = v; };
  const got = (p, k) => { let c = 0; for (let i = 0; i < k; i++) if (F()[p + i]) c++; return c; }, lamps = () => LQ.filter(q => s(q) === 2).length, beat = b => !!F()['boss_' + b], hero = (a, b) => K.byHero(a, b);
  const pay = v => { S().p.money += v; };
  // 拿到東西：舉過頭頂，說完再接下一段
  const hold = (icon, pages, cb) => { S().hold = icon; K.say(pages, () => { S().hold = null; if (cb) cb(); }, { who: null }); };

  // ───────────── 任務頁上寫的東西 ─────────────
  // list：要收集的東西 [名字, 有幾個, 要幾個]；tip：下一步去哪裡找誰
  const QUEST = [
    { id: 'lampHub', t: 0, lamp: 0, name: '廣場上的空燈架', who: '土地公', list: f => [['發光的青竹', got('g_bam', 3), 3], ['燈紙', f.paper ? 1 : 0, 1]], tip: f => got('g_bam', 3) < 3 ? '迷霧竹林裡有三根會發光的青竹，用武器砍下來。' : !f.paper ? '到雲來鎮的雜貨鋪，跟掌櫃買一疊燈紙（30 兩）。' : '材料都齊了，回雲來鎮的廣場找土地公。', pay: '雲燈、驛站' },
    { id: 'letter', t: 0, name: '給姊姊的信', who: '客棧老闆娘', tip: f => f.reply ? '把灣嬸的回信帶回雲來鎮的客棧。' : '把信送到蘆灣村的魚湯鋪，交給灣嬸。（赤沙河一路往南）', pay: '客棧以後免費' },
    { id: 'oldpal', t: 0, name: '老搭檔', who: '碗攤老闆', tip: () => '把半塊舊招牌，帶回雲來鎮的彈弓屋。', pay: '40 兩' },
    { id: 'lampReed', t: 1, lamp: 1, name: '新船下水', who: '船匠', list: () => [['漂走的船板', got('g_plank', 3), 3]], tip: f => got('g_plank', 3) < 3 ? '船板漂在赤沙河的河中間。站在岸上，用伸縮棍勾回來。' : '船板都找回來了，回蘆灣村找船匠。', pay: '魚燈、驛站' },
    { id: 'catfish', t: 1, name: '想看大鯰魚', who: '小漁童', list: () => [['大鯰魚', S().p.basket.catfish ? 1 : 0, 1]], tip: () => S().p.basket.catfish ? '魚簍裡有大鯰魚了，拿去給小漁童。' : '在赤沙河或蘆灣村的碼頭，釣一尾大鯰魚。', pay: '40 兩' },
    { id: 'ginger', t: 1, name: '湯裡少一味', who: '灣嬸', tip: f => f.gingerGot ? '把老薑帶回蘆灣村給灣嬸。' : '到聽雷村的藥鋪找藥婆。（鳴雷山的山口往東，不用走過狂風）', pay: '魚湯以後免費' },
    { id: 'wager', t: 1, name: '三十年的賭約', who: '老漁翁和阿爺', tip: () => '到蘆灣村的碼頭找阿爺，比賽釣魚。一炷香的時間，比誰釣的魚加起來長。', pay: '60 兩' },
    { id: 'lampThunder', t: 2, lamp: 2, name: '山頂的大鼓', who: '石匠', list: () => [['大鼓', beat('tower') ? 1 : 0, 1], ['鼓釘', got('g_peg', 3), 3]], tip: () => !beat('tower') ? '大鼓被雷音塔頂的雷鼓獸搶走了，打倒牠。' : got('g_peg', 3) < 3 ? '鼓釘掉在鳴雷山：西北的山洞、東北的雷神祠、西南角那圈石頭。' : '大鼓和鼓釘都齊了，回聽雷村找石匠。', pay: '鼓燈、驛站' },
    { id: 'drum', t: 2, name: '跟著打鼓', who: '小鼓', tip: () => '在聽雷村的廣場，跟小鼓學打鼓。記住他打的順序，照著打一遍。', pay: '30 兩' },
    { id: 'herbs', t: 2, name: '三味藥', who: '藥婆', list: f => [['雪蓮（寒霜嶺）', f.g_lotus ? 1 : 0, 1], ['沙棗（胡楊驛）', f.g_date ? 1 : 0, 1], ['毒菇（幽影沼澤）', f.g_shroom ? 1 : 0, 1]], tip: f => !f.g_lotus ? '雪蓮長在寒霜嶺北邊的山崖上，往冰晶宮的那一帶。' : !f.g_date ? '沙棗掉在胡楊驛湖邊的樹下。' : !f.g_shroom ? '毒菇長在幽影沼澤，兩道毒沼中間的島上。' : '三味藥都齊了，回聽雷村的藥鋪找藥婆。', pay: '泉水變便宜' },
    { id: 'lampSpring', t: 3, lamp: 3, name: '結冰的泉眼', who: '泉娘', list: () => [['融開的泉眼', got('g_ice', 3), 3]], tip: () => got('g_ice', 3) < 3 ? '寒霜嶺上有三口結冰的泉眼，用火葫蘆的火融開。' : '泉眼都融開了，回暖泉村的澡堂找泉娘。', pay: '梅燈、澡堂開張、驛站' },
    { id: 'snowman', t: 3, name: '雪人的行頭', who: '雪妞', list: f => [['舊斗笠（老漁翁）', f.g_hat ? 1 : 0, 1], ['紅蘿蔔（菜嬸）', f.g_carrot ? 1 : 0, 1], ['圍巾（客棧老闆娘）', f.g_scarf ? 1 : 0, 1]], tip: f => f.g_hat && f.g_carrot && f.g_scarf ? '都借到了，拿去暖泉村給雪妞。' : '到雲來鎮跟老漁翁、菜嬸、客棧老闆娘借東西。', pay: '30 兩' },
    { id: 'wolf', t: 3, name: '落單的狼崽', who: '獵戶', tip: f => f.pup ? '小狼跟著你呢，帶牠回暖泉村找獵戶。' : beat('icepalace') ? '寒霜嶺往南的路旁邊，有一隻落單的小狼。' : '山上的狼怕的是冰晶宮裡的霜狼，先打倒牠。', pay: '聚寶鈴' },
    { id: 'lampPoplar', t: 4, lamp: 4, name: '迷路的駝隊', who: '駝隊長', list: () => [['找回來的駱駝', got('g_camel', 3), 3]], tip: () => got('g_camel', 3) < 3 ? '三隻駱駝躲在蜃氣沙漠裡：北邊那圈石頭、西南的流沙中間、東北的小廟。' : '駱駝都自己跑回去了，回胡楊驛找駝隊長。', pay: '駝鈴燈、驛站' },
    { id: 'bowls', t: 4, name: '猜碗', who: '碗攤老闆', tip: f => `在胡楊驛的碗攤猜碗，贏到 100 兩他就認輸。（已經贏了 ${f.bowlWin || 0} 兩）`, pay: '最多 100 兩' },
    { id: 'monsterbook', t: 4, name: '妖怪誌', who: '說書先生', list: () => [['打倒過的妖怪', Math.min(45, K.kinds()), F().mb30 ? 45 : F().mb15 ? 30 : 15]], tip: () => `打倒沒打過的妖怪，再去胡楊驛的茶館說給說書先生聽。（圖鑑 ${K.kinds()}／45）`, pay: '尋寶圖、50 兩、稱號' },
    { id: 'lampBell', t: 5, lamp: 5, name: '不轉的走馬燈', who: '巧姐', list: () => [['齒輪', got('g_cog', 3), 3]], tip: () => !beat('gearworks') ? '先打倒機關樓裡的木甲將軍。' : got('g_cog', 3) < 3 ? '齒輪掉在千機城：東北的小院子、北邊輸送帶的盡頭、南邊水池的小島。' : '齒輪都齊了，回銅鈴坊的機關鋪找巧姐。', pay: '走馬燈、驛站' },
    { id: 'gearpet', t: 5, name: '阿齒的寵物', who: '阿齒', list: () => [['銅機關魚', S().p.basket.gearfish ? 1 : 0, 1]], tip: () => S().p.basket.gearfish ? '釣到銅機關魚了，拿去銅鈴坊給阿齒。' : '在千機城或銅鈴坊的水邊，釣一尾銅機關魚。', pay: '120 兩' },
    { id: 'forge', t: 5, name: '最後一爐火', who: '老鐵匠', list: f => f.hammer ? null : [['火銅（赤焰谷）', f.g_fire ? 1 : 0, 1], ['寒鐵（寒霜嶺）', f.g_cold ? 1 : 0, 1], ['雷石（鳴雷山）', f.g_bolt ? 1 : 0, 1]], tip: f => f.hammer ? '把新槌子帶去蘆灣村，交給船匠。' : !f.g_fire ? '火銅在赤焰谷的東邊，用武器敲下來。' : !f.g_cold ? '寒鐵在寒霜嶺北邊的山崖上，用武器敲下來。' : !f.g_bolt ? '雷石在鳴雷山的西北邊，用武器敲下來。' : '三塊礦石都齊了，回銅鈴坊的打鐵鋪找老鐵匠。', pay: '兵器淬火' },
    { id: 'festival', t: 0, name: '六鄉燈會', who: '土地公', list: () => [['點亮的花燈', lamps(), 6]], tip: () => '六盞花燈都掛上了，到廣場找土地公。', pay: '大家的燈光' }
  ];
  const QI = {}; QUEST.forEach(q => { QI[q.id] = q; });
  const start = id => { set(id, 1); K.snd('gather'); S().asNote = { s: `任務「${QI[id].name}」（{esc} 選單的「任務」可以看）`.replace('{esc}', 'Esc'), t: 4 }; };
  const finish = id => { set(id, 2); K.snd('great'); };
  // 點亮一盞花燈：舉起花燈 → 那個鎮的人說出一段很久以前的事 → 驛站通了
  function light(i, story, who) {
    finish(LQ[i]); K.sync(); const c = lamps();
    hold('qlamp' + i, [`得到了「${LAMP[i]}」！`, i ? `${TOWN[i]}的人把花燈送到雲來鎮，掛上了廣場的燈架。（${c}／6）` : `「${LAMP[i]}」掛上了廣場的燈架。（${c}／6）`], () => K.say(story, () => {
      K.toast(c === 6 ? '六盞花燈都亮了！回雲來鎮找土地公吧。' : c === 1 ? '驛站通了！在驛站牌前可以坐車船到別的鎮。' : `驛站可以到${TOWN[i]}了！`, 3.4);
    }, { who }));
  }

  // ───────────── 每個人的事 ─────────────
  // 照順序看第一個符合的：c 條件、run 說什麼；m: true 的話，頭上會冒「！」
  const NEED = (f, a, b) => n() >= a;
  const HOOK = {
    tudi: [
      { m: 1, c: f => f.met && s('lampHub') === 0 && n() >= 1, run() {
        K.say(['你看，碎片一飛回來，珠子就亮了一瓣。……唉，說到亮，老夫倒想起一件舊事。', '廣場北邊那六座空架子，你注意到了嗎？那是燈架。以前每年這個時候，六個鎮的人都會帶著自己做的花燈，掛到這裡來。', '那叫「六鄉燈會」。六盞燈一亮，鎮雲珠就會跟著亮起來，整晚都不會暗。', '後來路難走了，人也忙了，來的人一年比一年少。最後一次燈會，廣場上只剩老夫一個人。', hero('＠那還不簡單？再把燈掛回去不就行了！', '＠土地公公，我們再把燈掛回去，好不好？'), '……好，好！那就從雲來鎮自己的「雲燈」開始。要三根迷霧竹林裡會發光的青竹，再跟雜貨鋪的掌櫃買一疊燈紙。', '（按 {esc} 打開選單，在「任務」裡可以看到要做什麼、下一步去哪裡。）'], () => start('lampHub')); } },
      { m: 1, c: f => s('lampHub') === 1 && got('g_bam', 3) === 3 && f.paper, run() {
        K.say(['竹子和燈紙都齊了！來，老夫糊燈的手藝還沒忘光。', '（土地公坐在燈架底下，一下一下地削竹子、糊燈紙……）', '好了！']  , () => light(0, ['亮了……真的亮了。老夫有多少年沒看過這盞燈了。', '很久很久以前，天上也來過一團黑雲，跟現在的一模一樣。', '是六個地方的人一起想辦法，做出了一顆珠子，才把黑雲趕走的。那顆珠子，就是鎮雲珠。', '這件事現在還記得的人，大概只剩老夫了。你在外面走，要是遇到那五個鎮的人，替老夫問問他們的燈還在不在。', '對了，燈一亮，驛站的車夫也回來了。廣場南邊那塊牌子就是。'], 'tudi')); } },
      { m: 1, c: () => s('festival') === 0 && lamps() === 6 && beat('gearworks'), run: festival }
    ],
    innkeeper: [
      { m: 1, c: () => s('letter') === 0 && n() >= 1, run() {
        K.ask(['客倌，你是不是常往南邊跑？我有個姊姊，嫁到赤沙河下游的蘆灣村，開了一間魚湯鋪。', '以前每年燈會她都會回來，後來燈會沒了，我們就再也沒見過面。我寫了一封信，寫了好幾年，一直找不到人送……', '客倌能不能替我帶去給她？'], y => { if (!y) return K.say(['沒關係，不勉強。客倌哪天要往南走，再來跟我說。']); start('letter'); hold('qletter', ['收下了客棧老闆娘的信。']); }); } },
      { m: 1, c: f => s('letter') === 1 && f.reply, run() {
        K.say(['是姊姊的字！……（她把信看了一遍，又看了一遍。）', '「燈會要是再辦，我一定回去。你那手糖醋魚，別忘了怎麼做。」……她還記得。', '客倌，你幫了我這麼大的忙，往後你來住店，我一文錢都不收！'], () => { finish('letter'); K.toast('在雲來鎮的客棧過夜，以後免費！', 3); }); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_scarf, run() { K.say(['要借圍巾給雪人戴？哎喲，這可真有意思。', '這條是我姊姊以前織的，顏色最鮮。拿去吧，跟那孩子說，雪融了再還我。'], () => { F().g_scarf = true; K.snd('get'); hold('qscarf', ['借到了「紅圍巾」！']); }); } }
    ],
    fisher: [
      { m: 1, c: f => f.rod && s('wager') === 0 && beat('palace'), run() {
        K.say(['聽說了嗎？蘆灣村那個老傢伙回來了！就是那個小漁童的阿爺。', '老夫跟他比釣魚，比了三十年。今年你贏一尾，明年我贏一尾，到現在還分不出高下。', '老夫的腰不行了，走不到那麼遠。這樣吧，你替老夫去蘆灣村的碼頭，跟他比最後一場！', hero('＠哈哈，包在我身上！我可是釣過大魚的。', '＠好，我替您去。輸了您可別怪我喔。')], () => start('wager')); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_hat, run() { K.say(['雪人？要斗笠？哈哈哈，老夫這頂破斗笠，戴了二十年，總算有人看得上了。', '拿去拿去，反正老夫還有一頂新的，一直捨不得戴。'], () => { F().g_hat = true; K.snd('get'); hold('qhat', ['借到了「舊斗笠」！']); }); } },
      { m: 1, c: f => s('wager') === 2 && !f.wagerTold, run() { F().wagerTold = true; K.say(['你贏了？哈哈哈哈！……什麼？那老傢伙說「輸給老朋友教出來的徒弟，不算輸」？', '嘴還是這麼硬。不過他說得也對，都這把年紀了，還比什麼呢。', '他坐驛站的船過來了，你看，就坐在老夫旁邊。以後啊，我們天天一起釣。', '這是老夫三十年前押的賭注，歸你了！'], () => { pay(60); K.snd('buy'); K.toast('領到了 60 兩！', 2.4); }); } }
    ],
    villager: [
      { m: 1, c: f => s('snowman') === 1 && !f.g_carrot, run() { K.say(['紅蘿蔔？有有有，菜園裡剛拔的，還帶著土呢！', '給雪人當鼻子？那我挑一根最直的給你！'], () => { F().g_carrot = true; K.snd('get'); hold('qcarrot', ['拿到了一根「紅蘿蔔」！']); }); } }
    ],
    merchant: [
      { m: 1, c: f => s('lampHub') === 1 && !f.paper && f.metShop, run() {
        K.ask(['燈紙？……客倌要糊花燈？', '我們家從我曾祖父那一代，就專門替燈會供紙。這疊紙放在架上十幾年了，一直沒人來問過。', '一疊 30 兩，要嗎？'], y => {
          if (!y) return K.say(['沒關係，這疊紙我不賣給別人，替你留著。']);
          if (S().p.money < 30) { K.snd('no'); return K.say(['客倌的銀兩好像不夠……沒關係，替你留著，什麼時候來都行。']); }
          pay(-30); F().paper = true; K.snd('buy'); hold('qpaper', ['買到了一疊「燈紙」！'], () => K.say(['……燈要是真的亮了，記得跟我說一聲，我要把鋪子關一天，去廣場看。'], null, { who: 'merchant' }));
        }); } }
    ],
    owner: [
      { m: 1, c: () => s('oldpal') === 1, run() {
        K.say(['客倌手上這塊……是我們以前的招牌！「老搭檔」三個字，還是我寫的。', '以前燈會的時候，我跟他一個射燈籠、一個猜碗，攤子前面擠得水洩不通。', '後來他說沙漠那邊的錢好賺，我氣他說走就走，把招牌一劈兩半。……其實是我先吼他的。', hero('＠他說了，對不起。是真的，他還臉紅了。', '＠他要我轉告您：對不起。他一直留著這半塊。'), '……這個老傢伙。明年燈會，叫他把攤子擺回來，位子我給他留著！'], () => { finish('oldpal'); pay(40); hold('qsign', ['兩塊舊招牌合在一起，又掛回了彈弓屋的牆上。', '領到了 40 兩！']); }); } }
    ],
    // ── 蘆灣村 ──
    soupaunt: [
      { m: 1, c: f => s('letter') === 1 && !f.reply, run() {
        K.say(['給我的信？雲來鎮……是我妹妹！', '（灣嬸在圍裙上擦了好幾次手，才把信打開。）', '……這丫頭，字還是這麼醜。她說她現在一個人撐著客棧，什麼都好，就是冬天的時候，會想起娘做的魚湯。', '你等等，我寫幾個字。……好了，麻煩你帶回去給她！'], () => { F().reply = true; K.snd('get'); hold('qletter', ['收下了灣嬸的回信。']); }); } },
      { m: 1, c: f => s('ginger') === 0 && f.metSoup, run() {
        K.ask(['唉，你喝喝看，這湯是不是少了一味？', '以前我都用聽雷村的老薑，那裡的薑夠辣，去腥最好。種薑的藥婆脾氣大，可是年年都會託人送三斤來。', '後來就沒人走那條路了。你要是會經過鳴雷山腳下，能不能替我去問問她，還肯不肯賣薑給我？'], y => { if (!y) return K.say(['也是，路那麼遠。沒關係，湯還是一樣熱。']); start('ginger'); }); } },
      { m: 1, c: f => s('ginger') === 1 && f.gingerGot, run() {
        K.say(['這個味道！就是這個薑！', '她說什麼？「早就想送了，只是沒有人來拿」？……這個老太婆，跟我一樣，嘴上不肯說。', '（咕嚕咕嚕……整間鋪子都是薑的香味。）', '好了，這才是我娘那鍋湯！以後你來喝湯，不用錢！'], () => { finish('ginger'); K.toast('灣嬸的魚湯，以後免費！', 3); }); } }
    ],
    boatwright: [
      { m: 1, c: f => s('forge') === 1 && f.hammer, run() {
        K.say(['這把槌子……是師父打的。這個握柄的弧度，只有他打得出來。', '我當年沒說一聲就走了。我想造船，他要我打鐵，我不敢當面跟他說，就半夜翻牆跑了。', '……你說他一邊打一邊罵我？「那小子手大，柄要粗一點」？', '（船匠轉過身去，過了好一會兒才轉回來。）', '等這陣子忙完，我要回銅鈴坊一趟。跟他說，徒弟的船，是用他教的手藝釘起來的。'], () => { finish('forge'); K.toast('船匠和老鐵匠，師徒和好了。', 3); }); } },
      { m: 1, c: () => s('lampReed') === 0 && n() >= 1 && !!F().gateOpen, run() {
        K.say(['你是從雲來鎮來的？那裡的燈架……還空著嗎？', '我們村以前做的是「魚燈」，掛在船頭，順著河一路亮到雲來鎮。燈還在，可是船沒了。', '這艘新船，就差最後三塊船板。前幾天河裡起大浪，全被沖走了，漂在赤沙河的河中間，要用長長的東西才勾得到。', beat('palace') ? '河裡已經太平了，只要找回那三塊板子，船就能下水！' : '還有，水府那條大鯰魚還在的話，船就算造好了也不敢下水……'], () => start('lampReed')); } },
      { m: 1, c: () => s('lampReed') === 1 && got('g_plank', 3) === 3 && beat('palace'), run() {
        K.say(['三塊都找回來了！大鯰魚也沒了，好，現在就釘！', '（叮叮咚咚、叮叮咚咚……全村的人都跑出來，一起把船推下水。）', '下水了！你看，它浮起來了！'], () => K.fade(() => { K.sync(); light(1, ['燈一掛上船頭，就想起我阿公說過的話。', '鎮雲珠的芯，是這條河裡的一顆大珍珠。是我們村的人，一個一個輪流潛下去，找了三天三夜才找到的。', '那時候沒有人問「為什麼是我們去」。大家都知道，黑雲不散，誰都打不了魚。'], 'boatwright'); })); } },
      { c: () => s('lampReed') === 1, run() { K.say([got('g_plank', 3) < 3 ? '船板還漂在赤沙河的河中間。站在岸邊，拿長長的東西一勾，就勾回來了。' : '板子都齊了，就差水府裡那條大鯰魚……牠還在，誰都不敢把船推下水。']); } },
      { c: () => s('lampReed') === 2 && s('forge') !== 2, run() { K.say(['新船跑得又穩又快！現在每天都有人坐船去雲來鎮。', '這手釘木頭的功夫，是我以前的師父教的。他是打鐵的，脾氣比爐火還大……', '……沒什麼，我只是想起他而已。']); } },
      { c: () => s('forge') === 2, run() { K.say(['師父的槌子真好用，一槌抵三槌！', '我寫了信給他，他回了四個字：「船別漏水。」哈哈，他還是老樣子。']); } }
    ],
    grandpa: [
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 0, run() {
        K.say(['你就是把水府那條大鯰魚打跑的人？我這把老骨頭總算能回家了，多謝，多謝。', '在外頭漂了大半年，最想念的除了孫子，就是雲來鎮那個老傢伙。我跟他比釣魚，比了三十年，還沒分出勝負呢！', hero('＠老漁翁？我認識！我的釣竿就是他送的。', '＠是老漁翁嗎？我的釣竿就是他送的。'), '哦？那你就算是他的徒弟了。好！來，替你師父跟我比最後一場！'], () => { start('wager'); wager(); }); } },
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 1, run: wager },
      { c: () => 1, run() { K.say([['這個老傢伙，到現在還說他那年釣的那尾有三尺長。我看是三寸。', '釣到什麼不重要，有人坐在旁邊，才像在釣魚。', '小孫子說長大要釣一尾比他還高的魚。這孩子，跟他阿爺一個樣。'][Math.random() * 3 | 0]]); } }
    ],
    fishkid: [
      { c: f => 0, run() {} }
    ],
    // ── 聽雷村 ──
    herbgran: [
      { m: 1, c: f => s('ginger') === 1 && !f.gingerGot, run() {
        K.say(['誰叫你碰那些藥的！……咦？生面孔。', '蘆灣村的灣嬸要老薑？哼，好幾年連個消息都沒有，現在才想到我？', '……（她轉過身，從櫃子最下面拿出一個包得好好的布包。）', '拿去。三斤，一兩都不少。每年都留著，早就想送了，只是沒有人來拿。', '看什麼看？快走快走，薑放久了就不辣了！'], () => { F().gingerGot = true; K.snd('get'); hold('qginger', ['拿到了一包「老薑」！']); }); } },
      { m: 1, c: () => s('herbs') === 0 && n() >= 3, run() {
        K.ask(['你這身傷，是自己包的吧？包得跟粽子一樣，難看死了。坐下！', '（藥婆一邊罵，一邊把傷口重新包好。）', '我缺三味藥：寒霜嶺的雪蓮、胡楊驛的沙棗、幽影沼澤的毒菇。都是以前燈會的時候，大家順手帶來給我的。', '你反正到處亂跑，看到了就替我摘回來。做不做？'], y => { if (!y) return K.say(['不做拉倒，誰稀罕！……路上小心點。']); start('herbs'); }); } },
      { m: 1, c: f => s('herbs') === 1 && f.g_lotus && f.g_date && f.g_shroom, run() {
        K.say(['雪蓮、沙棗、毒菇……一樣都沒少。毒菇你還用手拿？手伸出來，擦藥！', '有了這三味，今年冬天村裡就不怕有人發燒了。', '哼，你倒是比看起來的可靠。以後你來裝泉水，算你便宜點。別到處說！'], () => { finish('herbs'); K.toast('藥鋪的泉水變便宜了：紅色 60 兩、藍色 35 兩。', 3.4); }); } },
      { c: () => 1, run() { K.openHerb(); } }
    ],
    mason: [
      { m: 1, c: () => s('lampThunder') === 0 && n() >= 6, run() {
        K.say(['你要上山？風口那麼大，你走得上去？……有定風珠？難怪。', '那我有件事想拜託你。山頂的雷音塔，本來掛著我們村的大鼓。一打鼓，雷就跟著走，不會打到田裡。', '後來一隻妖怪撿了碎片，把鼓綁在自己背上，鼓就變成牠的了。鼓架上的三根鼓釘也掉在山上。', '……沒有鼓，我們村連「鼓燈」都點不亮。拜託你了。'], () => start('lampThunder')); } },
      { m: 1, c: () => s('lampThunder') === 1 && got('g_peg', 3) === 3 && beat('tower'), run() {
        K.say(['大鼓！三根鼓釘也都在！', '（石匠把鼓扛上架子，一根一根釘好，退後兩步看了很久。）', '小鼓，來，你打第一下。'], () => K.fade(() => { K.sync(); K.snd('drumHit'); light(2, ['咚——聽到了嗎？整座山都在應。', '我爺爺說過，鎮雲珠剛做好的時候是暗的。', '是我們村的人抱著它爬上山頂，等了一整夜，用山上的雷火，點亮了它的第一道光。', '所以我每天都修那條石階。說不定哪一天，又要有人抱著什麼東西，往上爬。'], 'mason'); })); } },
      { c: () => s('lampThunder') === 1, run() { K.say([beat('tower') ? '鼓釘一根在西北邊的山洞，一根在東北的雷神祠，還有一根……我記得掉在西南角，那裡有一圈怪石頭。' : '大鼓在雷音塔頂，被那隻妖怪背在背上。小心點，那面鼓一響，雷就會打下來。']); } },
      { c: () => 1, run() { K.say(s('lampThunder') === 2 ? ['現在每天早上打一次鼓，雷都乖乖地待在山頂。', '石階我修到第一千三百階了。你下次上山，會好走一點。'] : ['我？我在修上山的石階。', '這條路很久沒人走了。可是路要是斷了，就真的不會有人來了。', '……山口的風很大，沒有東西定得住它，別硬闖。']); } }
    ],
    drumkid: [
      { m: 1, c: () => s('drum') !== 2, run() {
        const first = s('drum') === 0; if (first) set('drum', 1);
        K.ask(first ? ['（天上轟隆一聲，小孩整個人縮成一團。）', '我、我才沒有怕！我是在……在數雷聲！', '阿爹說，雷聲也是鼓聲，記得住就不可怕。我會記喔！你要不要跟我比？我打一遍，你照著打一遍！'] : ['要不要再來一次？我打一遍，你照著打一遍！'], y => { if (y) drumGame(); else K.say(['那……那你在這裡站一下下好不好？等這聲雷打完。']); }, ['來比！', '下次吧']); } },
      { c: () => 1, run() { K.ask([s('lampThunder') === 2 ? '你聽，大鼓的聲音！現在打雷，我都會跟著打回去！' : '我現在不怕打雷了！雷聲就是「咚咚嗒、咚嗒咚」，我都記得！', '要再玩一次嗎？'], y => { if (y) drumGame(); }, ['再玩一次', '不玩了']); } }
    ],
    // ── 暖泉村 ──
    bathaunt: [
      { m: 1, c: () => s('lampSpring') === 0 && n() >= 3, run() {
        K.say(['歡迎光臨暖泉——唉，不好意思，澡堂沒開。你看，池子裡一滴熱水都沒有。', '山上那三口泉眼全結冰了！以前從來不會這樣，都是那隻霜狼害的，牠一吼，連泉水都凍住。', '沒有熱水，就沒有熱氣；沒有熱氣，梅花就不開；梅花不開，我們的「梅燈」就做不成。你說這怎麼辦！', hero('＠結冰？那簡單，我的火葫蘆一噴就化了！', '＠用火葫蘆的火，應該融得開。'), '真的？！太好了！三口泉眼都在寒霜嶺上，旁邊圍著一圈石頭，一看就知道！'], () => start('lampSpring')); } },
      { m: 1, c: () => s('lampSpring') === 1 && got('g_ice', 3) === 3, run() {
        K.say(['聽！地底下咕嚕咕嚕的……來了來了，熱水來了！', '（白茫茫的熱氣從村子中間的池子升起來，梅花一朵一朵地開了。）'], () => K.fade(() => { K.sync(); light(3, ['你知道嗎？鎮雲珠剛拿來的時候，灰撲撲的，跟路邊的石頭一樣。', '是我們村的人，把它放在溫泉裡，用最軟的布，一遍一遍地洗，洗了整整一個冬天，才洗出光來。', '我外婆說，那年冬天，全村沒有人搶著泡澡，都排隊等著洗珠子。哈哈，你信不信？', '澡堂開張了！一次 8 兩，體力和法力都泡得回來，快來快來！'], 'bathaunt'); })); } },
      { c: () => s('lampSpring') === 1, run() { K.say([`泉眼融開 ${got('g_ice', 3)} 口了！還有 ${3 - got('g_ice', 3)} 口，都在寒霜嶺上。`, '湖的西邊一口、東南邊那圈石頭旁邊一口、往赤焰谷的路口那邊一口。']); } },
      { c: () => s('lampSpring') === 2, run() {
        const p = S().p; K.ask(['水正熱著呢！泡一次 8 兩，保證你骨頭都酥了！要泡嗎？'], y => {
          if (!y) return K.say(['那下次一定要來泡喔！']); if (p.hp >= p.maxHp && p.mp >= 100) return K.say(['你精神好得很嘛！等你累了再來，才泡得出好處。']);
          if (p.money < 8) { K.snd('no'); return K.say(['錢不夠？不然你幫我把門口的雪掃一掃……哎，開玩笑的，下次再來！']); }
          pay(-8); K.snd('buy'); K.fade(() => { K.heal(); K.say(['（噗通！熱水漫到肩膀，窗外飄著雪……）', '體力和法力全部回復了！'], null, { who: null }); });
        }, ['泡一次（8 兩）', '不用了']); } },
      { c: () => 1, run() { K.say(['歡迎光臨暖泉——唉，澡堂沒開，池子整個乾掉了。', '山上的泉眼不知道怎麼了。等我想到辦法再請你泡！']); } }
    ],
    hunter: [
      { m: 1, c: f => s('wolf') === 1 && f.pup, run() {
        K.say(['……牠跟著你回來了。', '（小狼聞了聞獵戶的手，在他腳邊坐了下來。）', '我打了一輩子獵。那年冬天，母狼就站在我面前，我的箭搭在弦上，牠沒有跑，因為後面有小的。', '我把箭收起來了。從那天起，這把弓就沒再拉過。', '……這個給你。以前掛在狗脖子上的，叮叮噹噹，地上的東西會自己滾過來。'], () => K.fade(() => { F().pup = false; finish('wolf'); F().tbell = true; K.dropPup(); K.sync(); hold('qbell', ['得到了「聚寶鈴」！', '帶在身上，掉在附近的錢、紅心和法力珠會自己飛過來。']); })); } },
      { m: 1, c: () => s('wolf') === 0 && n() >= 4, run() {
        K.say(['……你把霜狼打倒了。', '山上的狼群散了。有一隻小的，沒跟上。', '我看過腳印，在往寒霜嶺那條路的旁邊。我去，牠會怕我。你去，牠不會。', '……拜託。'], () => start('wolf')); } },
      { c: () => s('wolf') === 1, run() { K.say(['小狼在山上，往南的路旁邊。', '慢慢走過去，別拿兵器對著牠。']); } },
      { c: () => 1, run() { K.say(s('wolf') === 2 ? ['……牠會自己開門了。', '昨天叼了一隻鞋子回來。不是我的。'] : ['……', '山上的狼最近不下來。牠們在怕東西。', '……我不打狼。別問。']); } }
    ],
    snowkid: [
      { m: 1, c: f => s('snowman') === 1 && f.g_hat && f.g_carrot && f.g_scarf, run() {
        K.say(['哇！斗笠！紅蘿蔔！還有圍巾！', '（雪妞踮著腳尖，一樣一樣地替雪人戴上。）', '好了！你看，他在笑！', '他叫「阿白」，以後他站在村口，看到有人來就說「歡迎光臨」！這是我存的過年錢，給你！'], () => K.fade(() => { finish('snowman'); pay(30); K.sync(); K.say(['領到了 30 兩！'], null, { who: null }); })); } },
      { m: 1, c: () => s('snowman') === 0 && n() >= 3, run() {
        K.say(['你看，我堆的雪人！可是他光溜溜的，好冷喔。', '我想給他一頂帽子、一個鼻子，還有一條圍巾。可是村子裡的都要自己戴……', '雲來鎮的人是不是很多？你可以幫我跟他們借嗎？'], () => start('snowman')); } },
      { c: () => s('snowman') === 1, run() { K.say(['帽子、鼻子、圍巾！雲來鎮釣魚的老爺爺、菜嬸，還有客棧的阿姨，他們一定會借的！']); } },
      { c: () => 1, run() { K.say([s('snowman') === 2 ? (s('lampSpring') === 2 ? '村子變暖了，可是阿白都沒有融化喔！泉娘說，因為他有圍巾。' : '阿白今天也站得好直！') : '下雪了！我要堆一個比我還高的雪人！']); } }
    ],
    // ── 胡楊驛 ──
    camelman: [
      { m: 1, c: () => s('lampPoplar') === 0 && n() >= 5, run() {
        K.say(['客人，你從峽谷那邊來？一路上有沒有看到駱駝？', '我有三隻駱駝，走了十幾年的老路，閉著眼睛都認得。前陣子一場怪沙暴，牠們就散了。', '沒有駱駝，貨出不去，商隊就不來了。連「駝鈴燈」都只剩一個空架子。', '客人要是在沙漠裡看到牠們，拍拍脖子，牠們自己會回家的。'], () => start('lampPoplar')); } },
      { m: 1, c: () => s('lampPoplar') === 1 && got('g_camel', 3) === 3, run() {
        K.say(['回來了，三隻都回來了！瘦了，不過精神還好。', '（駝隊長一隻一隻地摸過去，把鈴鐺重新繫好。叮噹、叮噹——）'], () => light(4, ['駝鈴響起來，才像胡楊驛。', '我們這裡傳下來一句話：「珠子是方的來，圓的去。」以前我聽不懂。', '後來才知道，鎮雲珠一開始坑坑巴巴的，是我們的人用這裡最細的沙，磨了三個月，才磨圓的。', '那三個月，商隊一趟都沒走。你說虧不虧？……我爺爺說，那是我們做過最好的一筆生意。'], 'camelman')); } },
      { c: () => s('lampPoplar') === 1, run() { K.say([`找回 ${got('g_camel', 3)} 隻了，還有 ${3 - got('g_camel', 3)} 隻。`, '一隻愛鑽石頭縫，北邊那圈石頭看一下；一隻膽子大，敢走流沙；還有一隻最愛躲在有屋頂的地方。']); } },
      { c: () => 1, run() { K.say(s('lampPoplar') === 2 ? ['明天出發，這次走雲來鎮！十幾年沒走那條線了。', '客人，在沙漠裡，看到駝鈴就看到路了。'] : ['客人，歇歇腳吧。過了這片湖，就沒有水了。', '以前這裡一天有二十幾隊商隊經過，現在……你是這個月的第一個。']); } }
    ],
    bowlman: [
      { m: 1, c: () => s('bowls') !== 2, run() {
        if (!s('bowls')) set('bowls', 1); const w = F().bowlWin || 0;
        K.ask([w ? `又是你！手氣不錯嘛，已經贏了我 ${w} 兩。再來？` : '來來來，三個碗，一顆豆子，眼睛睜大看仔細！', '押 10 兩，猜中了拿回 20 兩。玩不玩？'], y => {
          if (!y) return K.say(['不玩也沒關係，站著看不收錢！']); if (S().p.money < 10) { K.snd('no'); return K.say(['哎，客倌口袋空空的，我可不欺負窮人。']); }
          pay(-10); bowlGame();
        }, ['押 10 兩', '不玩']); } },
      { c: () => 1, run() { K.say(s('oldpal') === 2 ? ['他真的說「位子給你留著」？……哼，他那個位子風大，我才不要。', '……明年燈會，我一定去。你別跟他說我高興成這樣。'] : ['碗收起來了，不玩了，再玩下去我連碗都要輸給你。', '那半塊招牌，拜託你了。他在雲來鎮開了一間彈弓屋，很好找的。']); } }
    ],
    teller: [
      { m: 1, c: f => !f.mbMet, run() { F().mbMet = true; start('monsterbook'); K.say(['且慢！看這身打扮，看這把兵器……閣下莫非就是那位，一路打妖怪的英雄？！', '在下說了三十年的書，說來說去都是老段子，客人都睡著了。閣下要是肯把打過的妖怪說給我聽，在下必有重謝！', '打倒過十五種，來找我一次；三十種，再來一次；要是四十五種都打過了……嘿嘿，那可就是傳奇了！'], () => { if (K.kinds() >= 15) K.talk('teller'); }); } },
      { m: 1, c: f => f.mbMet && !f.mb15 && K.kinds() >= 15, run() { K.say(['十五種！來來來，坐下慢慢說，茶算我的！', '（主角說得口沫橫飛，說書先生的筆就沒停過。）', '精彩，精彩！這張圖是以前一個客人抵茶錢的，上面畫的是各地藏寶的地方。我不出遠門，送給閣下正好！'], () => { F().mb15 = F().tmap = true; K.snd('great'); hold('qmap', ['得到了「尋寶圖」！', '在野外打開選單的「地圖」，按 ← → 可以看這一帶的地圖，還沒打開的寶箱會標上 ◆。']); }); } },
      { m: 1, c: f => f.mb15 && !f.mb30 && K.kinds() >= 30, run() { K.say(['三十種！在下的書，現在場場客滿！', '「話說那位英雄，一腳踏在熔岩邊上，大喝一聲——」哎，客人都站起來看了！', '這是這個月多出來的茶錢，分閣下一半！'], () => { F().mb30 = true; pay(50); K.snd('great'); K.toast('領到了 50 兩！', 2.4); }); } },
      { m: 1, c: f => f.mb30 && !f.mb45 && K.kinds() >= 45, run() { K.say(['四、四十五種……這一帶的妖怪，全都……', '（說書先生放下扇子，站起來，端端正正地行了一個禮。）', '在下今天就把書名改了，叫做《降妖大師傳》！第一回，就從閣下走進雲來鎮的那天說起。'], () => { F().mb45 = true; finish('monsterbook'); K.say(['從今天起，大家都稱你為「降妖大師」！'], null, { who: null }); }); } },
      { c: () => 1, run: tale }
    ],
    // ── 銅鈴坊 ──
    smith: [
      { m: 1, c: f => s('forge') === 1 && !f.hammer && f.g_fire && f.g_cold && f.g_bolt, run() {
        K.say(['火銅、寒鐵、雷石……我這輩子，就等這三塊料湊在一起。', '兵器拿來！退後點，火星不長眼睛！', '（呼——！爐火一下子竄到屋頂。叮！叮！叮！整整打了一個時辰。）'], () => K.fade(() => { F().tforge = true; K.snd('great'); hold('qforge', ['兵器淬火完成！', '集氣變快了，刀光也變得更亮。'], () => K.say(['……爐子裡還剩一點料，我順手打了一把槌子。', '我以前有個徒弟，手藝好，就是不肯打鐵，半夜翻牆跑了。聽說現在在河邊造船。', '那小子手大，柄要粗一點……咳。總之，這把沒人用，你要是路過蘆灣村，就丟給他。別說是我打的！'], () => { F().hammer = true; hold('qhammer', ['拿到了老鐵匠打的「新槌子」。']); }, { who: 'smith' })); })); } },
      { m: 1, c: () => s('forge') === 0 && n() >= 8, run() {
        K.say(['看什麼看，爐子早就熄了。', '……等等，兵器借我看看。嗯，底子不錯，就是火候差了一截。可惜了。', '要重開這爐火，得有赤焰谷的火銅、寒霜嶺的寒鐵、鳴雷山的雷石。少一樣，都是廢鐵。', '你要是真弄得來，我這把老骨頭，就再打最後一爐。'], () => start('forge')); } },
      { c: () => s('forge') === 1, run() { K.say([F().hammer ? '槌子送到了沒？……我只是隨便問問。' : '火銅、寒鐵、雷石。礦石要用敲的，用兵器敲。敲壞了我再替你修。']); } },
      { c: () => s('forge') === 2, run() { K.say(['那小子寫信來了，說什麼「徒弟的船是用師父教的手藝釘的」，囉哩囉嗦寫了三張紙。', '……你看我幹什麼？是煙！爐子的煙！']); } },
      { c: () => 1, run() { K.say(['打鐵鋪不開了，沒料，沒徒弟，也沒客人。', '牆上那些都不賣，看看就好。']); } }
    ],
    gearmaid: [
      { m: 1, c: () => s('lampBell') === 0 && n() >= 8, run() {
        K.say(['啊！客人，小心腳邊，那隻銅雞會啄人！', '村子中間那座大走馬燈你看到了嗎？那是師父最得意的作品，三年前停了，我修了三年都修不好。', '它少了三個齒輪，掉在千機城裡。可是木甲將軍守在那裡，誰都不讓進……', '其實牠不是壞東西。牠是我們做出來，晚上替大家守門的。撿到一塊黑漆漆的碎片之後，才變成那樣。', beat('gearworks') ? '……你已經讓牠停下來了？謝謝你。牠總算可以休息了。' : '……請你讓牠停下來，好嗎？'], () => start('lampBell')); } },
      { m: 1, c: () => s('lampBell') === 1 && got('g_cog', 3) === 3 && beat('gearworks'), run() {
        K.say(['三個都在！這個放這裡，這個放這裡，最後一個……', '（喀啦、喀啦、喀啦喀啦——村子中間亮起了一團暖暖的光。）', '轉了！它轉了！'], () => K.fade(() => { K.sync(); K.snd('gears'); light(5, ['燈影上的圖，是你打過的那些魔王耶！', '……咦？齒輪轉起來之後，底座彈出了一張紙，是師父的字。', '「珠子怕的不是妖怪，是沒有人記得點燈。」', '「鎮雲珠的底座是我們做的，有六個卡榫，一個鎮扣一個。少一個，珠子就坐不穩。」', '……師父原來早就知道了。所以他才做了這座，自己會一直轉、一直亮的燈。'], 'gearmaid'); })); } },
      { c: () => s('lampBell') === 1, run() { K.say([beat('gearworks') ? '齒輪掉在千機城：東北邊有刀輪閘的小院子、北邊輸送帶通道的盡頭，還有南邊水池中間的小島。' : '木甲將軍在千機城的機關樓裡。牠胸口的大齒輪，是牠的心臟，也是牠最怕的地方。']); } },
      { c: () => 1, run() { K.say(s('lampBell') === 2 ? ['走馬燈每天晚上都在轉。我現在在學做會飛的燈，等我做好了，第一個給你看！', '你知道嗎？阿齒每天晚上都坐在燈下面，一格一格地數。'] : ['歡迎來機關鋪！上發條的、轉圈圈的、會叫的，什麼都有！', '村子裡的小銅雞都是我做的，牠們走一走會停下來，拍一下屁股就好了。']); } }
    ],
    cogboy: [
      { m: 1, c: () => s('gearpet') !== 2 && s('gearpet') === 1 && S().p.basket.gearfish > 0, run() {
        K.ask(['喀嗒。你的魚簍裡，有喀嗒喀嗒的聲音。', '是跟阿齒一樣，會動的魚！……可以，給阿齒嗎？'], y => {
          if (!y) return K.say(['喀嗒……阿齒，等你。']); const b = S().p.basket; if (!--b.gearfish) delete b.gearfish;
          K.say(['（銅機關魚跳進水盆裡，轉了一圈，吐了一個泡泡。）', '牠，看阿齒了。牠，跟阿齒，一樣。', '阿齒，有朋友了。這些亮亮的圓片，阿齒，不會用，給你。'], () => K.fade(() => { finish('gearpet'); pay(120); K.sync(); K.say(['領到了 120 兩！'], null, { who: null }); }));
        }, ['送給阿齒', '先不要']); } },
      { m: 1, c: () => s('gearpet') === 0 && n() >= 8, run() { K.say(['喀嗒、喀嗒。你好，我是，阿齒。巧姐，做的。', '大家，都有會動的朋友。雞，太吵。狗，會怕我。', '水裡，有一種魚，銅做的，會游。阿齒，想要一隻。可是阿齒，下水，會生鏽。'], () => start('gearpet')); } },
      { c: () => s('gearpet') === 1, run() { K.say(['喀嗒。銅做的魚，在千機城，還有村子的水裡。', '阿齒，不急。阿齒，可以等，一百年。']); } },
      { c: () => 1, run() { K.say(s('gearpet') === 2 ? ['喀嗒！魚，叫做「小齒」。', '晚上，燈亮的時候，小齒，會停下來看。阿齒，也會。'] : ['喀嗒、喀嗒。你好，我是，阿齒。']); } }
    ]
  };
  // 廣場上來走動的外地人
  const GUEST = {
    guestreed: ['蘆灣村來的客人', ['坐新船來的！一路順風，半天就到了。', '魚燈掛在這裡，跟掛在船頭一樣好看。']], guestthunder: ['聽雷村來的客人', ['這裡好安靜喔，都沒有打雷。……有點不習慣。', '我們村的鼓，你在這裡聽得到嗎？仔細聽，咚——']],
    guestspring: ['暖泉村來的客人', ['雲來鎮好暖和！我是來買燈紙的，順便曬曬太陽。', '泉娘要我跟每個人說：澡堂開張了，一次 8 兩！']], guestpoplar: ['胡楊驛來的客人', ['從沙漠走過來，三天。看到這麼多水，眼睛都花了。', '說書先生說，廣場上這位就是他書裡的英雄。……你比書裡矮一點。']],
    guestbell: ['銅鈴坊來的客人', ['這座燈架的卡榫是我太爺爺做的，你看，現在還很緊。', '我帶了一隻銅雞來，剛剛走著走著不見了，你有看到嗎？']]
  };
  // 說書先生：把打過的魔王編成段子
  const TALE = [['cellar', '話說那竹林地底，有一隻青竹妖，一彈手指就是一排竹釘！只見英雄身子一矮，竹釘擦著頭髮過去——客官，您說險不險？'], ['palace', '那鯰魚大王，嘴巴一張，能吞下半條河！英雄二話不說，丟了一顆霹靂彈進去。轟！從此牠吃飯前，都要先聞一聞。'], ['lavacave', '火鴉王一身是火，刀槍不入。英雄拔出水龍珠，嘩啦一聲——各位，您見過落湯雞，見過落湯鳥鴉沒有？'.replace('鳥鴉', '烏鴉')], ['icepalace', '霜狼一吼，滿山結冰！英雄不慌不忙，點起一把火，先烤了烤手，再烤牠的冰甲。'], ['tomb', '殭屍將軍吹熄了燈，四周一片漆黑。英雄把長明燈一舉，大喝一聲：「看到你了！」那將軍，嚇得又死了一次。'], ['sandcity', '沙蠍女王往沙裡一鑽，就不見蹤影。英雄拿起芭蕉扇，呼——把整座城的沙都搧到隔壁去了！'], ['tower', '雷鼓獸打一聲鼓，天上劈一道雷！英雄把雷令旗往牠背上一插……結果如何？牠從此只敢聽人家打鼓。'], ['bogcave', '蟾蜍王的皮厚得像城牆，舌頭長得像草繩。英雄等牠張嘴，一瓶淨水灌進去——牠打了三天的嗝！'], ['gearworks', '木甲將軍，全身是木頭，胸口一個大齒輪，喀啦喀啦。英雄把乾坤圈往裡一丟，喀——全場安靜，連銅雞都不敢叫。'], ['cloudpalace', '最後一回！天外雲宮，幻天魔君，一人化三影，三影遮天日！……這一段要說三天三夜，客官，先點壺茶吧？']];
  let tn = -1;
  function tale() {
    const L = TALE.filter(q => beat(q[0])), m = F().mb45 ? '降妖大師駕到！來，上座，上座！' : '啪！（扇子往桌上一拍。）今天說的，正是閣下的故事！';
    if (!L.length) return K.say(['啪！各位客官，今天說的是……唉，還是老段子。', '閣下要是打倒了哪個大魔王，千萬要來告訴在下！']); tn = (tn + 1) % L.length; K.say([m, '「' + L[tn][1] + '」']);
  }
  // 六鄉燈會：六盞燈都亮了，六個鎮的人都來了
  // 廣場四角的燈籠柱在 (14, 13)、(25, 13)、(14, 16)、(25, 16)；南邊兩棵花樹的樹冠蓋住 x 15～17、22～24 的 y 15～16，牌子在 (18, 16)、(21, 16)：都不要站
  const FEST = [['tudi', 'elder', 19.5, 12.4], ['innkeeper', 'innkeeper', 15.2, 13.2], ['soupaunt', 'soupaunt', 16.2, 13.2], ['owner', 'owner', 23, 13.2], ['bowlman', 'bowlman', 24, 13.2], ['villager', 'villager', 13, 13.6], ['merchant', 'merchant', 26.2, 13.7], ['smith', 'smith', 14.6, 14.3], ['boatwright', 'boatwright', 15.6, 14.3], ['fisher', 'fisher', 23.8, 14.3], ['grandpa', 'grandpa', 24.8, 14.3], ['drumkid', 'drumkid', 16.9, 14.8], ['snowkid', 'snowkid', 17.9, 14.6], ['fishkid', 'fishkid', 21.2, 14.6], ['cogboy', 'cogboy', 22.2, 14.8], ['hunter', 'hunter', 12, 14.8], ['bathaunt', 'bathaunt', 13.4, 15.3], ['herbgran', 'herbgran', 18.9, 15.8], ['mason', 'mason', 18.5, 13], ['camelman', 'camelman', 20.9, 12.9], ['gearmaid', 'gearmaid', 20, 15.8], ['teller', 'teller', 25.6, 15.3]];
  const crowd = () => FEST.map(([id, spr, x, y], i) => ({ type: 'npc', id, spr, x: x * T + 8, y: y * T + 14, t: i * 1.7, face: 0, fest: true, solid: false })).concat([{ type: 'wolfcub', x: 21.2 * T, y: 11.3 * T, t: 0, up: 0 }, { type: 'wind', x: 19 * T, y: 16 * T, t: 0, v: 1, mv: true, r: 0 }]);
  function festival() {
    K.say(['你看，六座燈架，六盞燈。', '老夫剛才數了三遍，怕自己老眼昏花。……你先別走，今天晚上，哪裡都不許去。', '六個鎮的人，都在路上了。'], () => K.fade(() => {
      const st = S(); st.fest = { t: 0 }; K.place(19.5, 14.4, 1); st.ents = st.ents.filter(e => !['npc', 'fx', 'pet', 'stall', 'toy'].includes(e.type)).concat(crowd()); K.snd('drum3');
      K.say(['各位鄉親！隔了這麼多年，六鄉燈會，今晚，重新開始！'], () => K.say(['姊！', '（灣嬸和老闆娘抱在一起，誰也說不出話來。）', '（老鐵匠板著臉，走到船匠旁邊，把他歪掉的衣領拉正。）', '（彈弓屋老闆和碗攤老闆一邊吵架，一邊把同一張桌子擺好。）', '（小鼓敲起了鼓，雪妞和小漁童追著銅雞跑，小狼趴在燈架底下，打了一個大呵欠。）'], () => K.say(['老夫現在總算明白了。', '六個鎮的人，一個找到了珍珠，一個點了火，一個洗亮了它，一個磨圓了它，一個替它做了底座，還有一個，每年等著大家來。', '保佑大家的，從來就不是那顆珠子。是大家還有來往。', hero('＠嘿嘿，那我跑這麼多趟，也算一份囉？', '＠……所以，只要燈還亮著，黑雲就不可怕了。'), '去吧。上了天，要是覺得黑，就回頭看一看。這裡的燈，今晚開始，不會再暗了。'], () => K.fade(() => { st.fest = null; finish('festival'); K.reload(); hold('qlamp0', ['六個鎮的燈光，都記住你了。', '在天外雲宮和幻天魔君決戰的時候，要是倒下了，六盞花燈的光會把你扶起來一次。']); }), { who: 'tudi' }), { who: null }), { who: 'tudi' });
    }));
  }

  // ───────────── 小遊戲 ─────────────
  // 畫面上方一塊板子，操作：← → 和攻擊鍵
  let game = null;
  // 記鼓點：小鼓打一遍，照著打一遍。← 咚（鼓面）、→ 嗒（鼓邊）；4 下打到 8 下，共 5 輪，可以失誤 2 次
  function drumGame() { game = { kind: 'drum', round: 0, miss: 0 }; drumRound(); }
  function drumRound(again) { const g = game; if (!again) { const L = 4 + g.round; g.seq = Array.from({ length: L }, () => Math.random() < 0.5 ? 0 : 1); if (g.seq.every(v => v === g.seq[0])) g.seq[L >> 1] ^= 1; } g.phase = 'show'; g.t = -0.8; g.i = -1; g.k = 0; g.hit = null; }
  const beatSnd = v => K.snd(v ? 'clack' : 'drumHit', v ? 1.1 : 1.3, 0.8);
  function drumStep(dt, press) {
    const g = game; g.t += dt; const step = Math.max(0.34, 0.56 - g.round * 0.05);
    if (press.esc) { game = null; K.say(['咦，不玩了嗎？那下次再來喔！'], null, { who: 'drumkid' }); return; }
    if (g.phase === 'show') { const i = Math.floor(g.t / step); if (g.t >= 0 && i !== g.i) { g.i = i; if (i < g.seq.length) beatSnd(g.seq[i]); else { g.phase = 'play'; g.t = 0; g.k = 0; } } }
    else if (g.phase === 'play') {
      const v = press.left ? 0 : press.right ? 1 : null; if (v === null) return; beatSnd(v); g.hit = { v, t: 0 }; 
      if (v === g.seq[g.k]) { if (++g.k >= g.seq.length) { g.phase = 'ok'; g.t = 0; K.snd('coin'); } } else { g.miss++; g.phase = 'bad'; g.t = 0; K.snd('no'); }
    } else if (g.t > 0.9) {
      if (g.phase === 'bad') { if (g.miss > 2) { const r = g.round; game = null; K.say([r ? `差一點點！你過了 ${r} 輪了耶。` : '沒關係，我一開始也記不住！', '再來一次嘛！'], null, { who: 'drumkid' }); } else drumRound(true); }
      else if (++g.round < 5) drumRound(); else { game = null; const first = s('drum') !== 2; if (first) { finish('drum'); pay(30); } K.say(first ? ['八下全對！你好厲害！', '……咦？剛剛是不是打雷了？我怎麼沒有躲起來？', '啊！我知道了！雷聲也只是很大很大的鼓聲而已嘛！', '這個給你！是阿爹給我的零用錢，我不怕打雷，不用買糖吃了！'] : ['又全對！下次我要編更難的！'], first ? () => K.toast('領到了 30 兩！', 2.2) : null, { who: 'drumkid' }); }
    }
    if (g && g.hit) g.hit.t += dt;
  }
  function drumDraw(b, U) {
    const g = game, st = S(); U.box(40, 34, 240, 78); U.text(`記鼓點　第 ${g.round + 1}／5 輪`, 160, 40, { size: 10, align: 'center', color: '#ffe066' });
    const L = g.seq.length, dx = 24, x0 = 160 - (L - 1) * dx / 2, y = 74;
    for (let i = 0; i < L; i++) { const x = x0 + i * dx, lit = g.phase === 'show' && i === g.i && g.t >= 0, know = g.phase === 'play' ? i < g.k : g.phase === 'ok' || (g.phase === 'bad' && i <= g.k), v = g.seq[i], r = lit ? 10 : 8.4;
      b.fillStyle = 'rgba(8,6,24,0.7)'; b.beginPath(); b.arc(x, y + 1, r + 1.4, 0, 7); b.fill(); b.fillStyle = lit || know ? (g.phase === 'bad' && i === g.k ? '#70303a' : v ? '#3f7ad0' : '#d8482e') : '#3a3f6a'; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,0.22)'; b.beginPath(); b.arc(x - r * 0.25, y - r * 0.35, r * 0.4, 0, 7); b.fill();
      U.text(lit || know ? (v ? '嗒' : '咚') : '？', x, y - 5.4, { size: 9, align: 'center', color: lit || know ? '#fff' : '#8a90c0' }); }
    U.text(g.phase === 'show' ? '仔細聽，記住順序……' : g.phase === 'play' ? '輪到你了！　← 咚　→ 嗒' : g.phase === 'ok' ? '答對了！' : g.miss > 2 ? '哎呀……' : `打錯了，再聽一次。（還可以錯 ${2 - g.miss} 次）`, 160, 94, { size: 9, align: 'center', color: g.phase === 'bad' ? '#ff9a8a' : g.phase === 'ok' ? '#8dff9a' : '#e6e6f0' });
  }
  // 猜碗：豆子放進一個碗，三個碗換來換去，猜豆子在哪一個。贏越多換得越快、越多次
  function bowlGame() { const w = (F().bowlWin || 0) / 10; game = { kind: 'bowl', phase: 'put', t: 0, pos: [0, 1, 2], bean: Math.random() * 3 | 0, left: 3 + Math.min(7, w | 0), spd: 0.46 - Math.min(9, w) * 0.028, sel: 1, sw: null }; }
  function bowlStep(dt, press) {
    const g = game; g.t += dt;
    if (g.phase === 'put') { if (g.t > 1.3) { g.phase = 'mix'; g.t = 0; } return; }
    if (g.phase === 'mix') {
      if (!g.sw) { if (!g.left) { g.phase = 'pick'; g.t = 0; return; } g.left--; const a = Math.random() * 3 | 0, c = (a + 1 + (Math.random() * 2 | 0)) % 3; g.sw = [a, c]; g.t = 0; K.snd('tap', 0.9 + Math.random() * 0.3, 0.7); }
      if (g.t >= g.spd) { const [a, c] = g.sw, q = g.pos[a]; g.pos[a] = g.pos[c]; g.pos[c] = q; g.sw = null; } return;
    }
    if (g.phase === 'pick') { if (press.left || press.right) { g.sel = (g.sel + (press.left ? 2 : 1)) % 3; K.snd('move'); } if (press.act) { g.phase = 'open'; g.t = 0; g.win = g.pos[g.bean] === g.sel; K.snd('tap'); } return; }
    if (g.t > 0.5 && !g.done) { g.done = true; K.snd(g.win ? 'coin' : 'no'); }
    if (g.t > 1.5) { const win = g.win; game = null; if (!win) return K.say(['哎呀，在旁邊那個碗！客倌再試試手氣？'], null, { who: 'bowlman' });
      pay(20); const f = F(); f.bowlWin = (f.bowlWin || 0) + 10; if (f.bowlWin < 100) return K.say([['好眼力！20 兩，拿好！', '嘖，這都看得到？20 兩給你！', '……客倌以前是練過的吧？20 兩！'][f.bowlWin / 10 % 3]], null, { who: 'bowlman' });
      finish('bowls'); K.say(['不玩了不玩了！再玩下去，我連碗都要輸給你！', '這種眼力，我只見過一個人。以前我跟他一起擺攤，他射燈籠，我猜碗，攤子叫做「老搭檔」。', '後來我為了多賺幾個錢，丟下他跑來這裡。走的時候，連一句對不起都沒說。', '（他從攤子底下，拿出半塊舊招牌。）', '客倌……你會回雲來鎮嗎？這個，還有那句話，能不能替我帶給他？'], () => K.fade(() => { set('oldpal', 1); K.sync(); hold('qsign', ['收下了半塊「舊招牌」，和一句對不起。']); }), { who: 'bowlman' }); }
  }
  function bowlDraw(b, U) {
    const g = game; U.box(50, 30, 220, 92); U.text('猜碗', 160, 36, { size: 10, align: 'center', color: '#ffe066' }); b.fillStyle = '#6a4228'; b.fillRect(60, 98, 200, 6); b.fillStyle = '#8c5c38'; b.fillRect(60, 98, 200, 1.4);
    const X = i => 100 + i * 60, at = i => { let x = X(g.pos[i]), y = 0; if (g.sw) { const [a, c] = g.sw, k = Math.min(1, g.t / g.spd), e = k * k * (3 - 2 * k); if (i === a || i === c) { const o = i === a ? c : a; x = X(g.pos[i]) + (X(g.pos[o]) - X(g.pos[i])) * e; y = sin(k * Math.PI) * (i === a ? -7 : 5); } } return [x, y]; };
    const up = g.phase === 'put' ? Math.max(0, Math.min(1, g.t < 0.8 ? 1 : 1 - (g.t - 0.8) / 0.35)) : g.phase === 'open' ? Math.min(1, g.t / 0.25) : 0;
    if (up > 0) { const [x] = at(g.bean); b.fillStyle = '#7a1c10'; b.beginPath(); b.arc(x, 94, 4.4, 0, 7); b.fill(); b.fillStyle = '#e0503a'; b.beginPath(); b.arc(x - 0.6, 93.2, 3.4, 0, 7); b.fill(); }
    for (const i of [0, 1, 2].sort((p, q) => at(p)[1] - at(q)[1])) { const [x, y] = at(i), open = up > 0 && (g.phase === 'put' ? i === g.bean : g.pos[i] === g.sel || (g.done && i === g.bean)), Y = 98 + y - (open ? up * 24 : 0); // 倒扣的青花碗
      b.fillStyle = '#26304e'; b.beginPath(); b.moveTo(x - 19, Y); b.quadraticCurveTo(x - 17, Y - 22, x - 7, Y - 24); b.lineTo(x + 7, Y - 24); b.quadraticCurveTo(x + 17, Y - 22, x + 19, Y); b.fill(); const q = b.createLinearGradient(x - 16, 0, x + 16, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, '#d2dcec'); q.addColorStop(1, '#98a8cc'); b.fillStyle = q; b.beginPath(); b.moveTo(x - 17.6, Y - 1); b.quadraticCurveTo(x - 16, Y - 21, x - 6, Y - 22.6); b.lineTo(x + 6, Y - 22.6); b.quadraticCurveTo(x + 16, Y - 21, x + 17.6, Y - 1); b.fill();
      b.fillStyle = '#3a62b0'; b.fillRect(x - 16.8, Y - 5, 33.6, 1.4); b.strokeStyle = '#4a72c0'; b.lineWidth = 1.1; b.beginPath(); for (let q = -13.5; q <= 13.5; q += 0.75) b.lineTo(x + q, Y - 11.5 + sin(q * 0.93) * 1.7); b.stroke(); b.fillRect(x - 5.4, Y - 20.4, 10.8, 1); }
    if (g.phase === 'pick') { const x = X(g.sel), y = 62 + sin(S().t * 6) * 1.6; b.fillStyle = '#ffe066'; b.beginPath(); b.moveTo(x - 5, y); b.lineTo(x + 5, y); b.lineTo(x, y + 6); b.fill(); }
    U.text(g.phase === 'put' ? '豆子在這裡，看清楚了……' : g.phase === 'mix' ? '換、換、換！' : g.phase === 'pick' ? '← → 選一個碗　{act} 打開' : g.done ? g.win ? '猜中了！' : '沒猜中……' : '打開！', 160, 108, { size: 9, align: 'center', color: g.done ? g.win ? '#8dff9a' : '#ff9a8a' : '#e6e6f0' });
  }
  // 釣魚賽：在蘆灣村碼頭用平常的釣魚比 90 秒，比總長度；輸一次，阿爺下次就少釣一點
  function wager() {
    if (!F().rod) return K.say(['咦？你沒帶釣竿？那怎麼比！', '去雲來鎮的池塘邊找那個老傢伙，跟他要一根，再來找我。']);
    K.ask(['一炷香的時間，誰釣的魚加起來比較長，誰就贏。掉了的不算，草鞋更不算！', '準備好了嗎？'], y => { if (!y) return K.say(['不急，不急。釣魚的人最有耐心了。']);
      K.fade(() => { const st = S(), lose = F().wagerLose || 0; K.place(26, 20, 3); st.match = { t: 90, me: 0, him: 0, cnt: 0, goal: Math.max(140, 260 - lose * 30), next: 7, map: st.map }; K.toast('比賽開始！面向水邊按 {fish} 拋竿。', 2.6); K.snd('drum3'); }); }, ['開始！', '再等一下']);
  }
  function matchStep(dt) {
    const st = S(), m = st.match; if (st.map !== m.map) { st.match = null; K.toast('離開了碼頭，比賽取消了。', 2.4); return; }
    m.t -= dt; if ((m.next -= dt) <= 0 && m.t > 1) { const left = Math.max(1, Math.round(m.t / 9)), k = (m.goal - m.him) / left; m.him = Math.min(m.goal, m.him + Math.max(8, Math.round(k * (0.6 + Math.random() * 0.8)))); m.next = 7 + Math.random() * 4; K.snd('splash', 1.2, 0.35); }
    if (m.t > 0) return; m.him = Math.max(m.him, Math.round(m.goal * 0.92)); st.match = null; st.fishing = null; K.snd('drum3');
    const line = `時間到！你釣了 ${m.me} 公分，我釣了 ${m.him} 公分……`;
    if (m.me >= m.him) K.say([line, '哈哈哈哈！我輸了！輸得痛快！', '跟那個老傢伙說，輸給老朋友教出來的徒弟，不算輸！', '……其實啊，三十年了，誰贏都好。我只是怕比完了，就沒有理由去找他了。', hero('＠那就別比了，直接去找他啊！現在有驛站，坐船半天就到。', '＠不用理由也可以去呀。他一直在等您呢。'), '……說得也是！我這就去收拾收拾！'], () => K.fade(() => { finish('wager'); K.sync(); K.toast('回雲來鎮，把這件事告訴老漁翁吧。', 3); }), { who: 'grandpa' });
    else { F().wagerLose = (F().wagerLose || 0) + 1; K.say([line, '哈哈，薑還是老的辣！別灰心，隨時再來找我比。'], null, { who: 'grandpa' }); }
  }

  // ───────────── 驛站 ─────────────
  function station() {
    const st = S(), here = TMAP.findIndex(q => q[0] === st.map), to = LQ.map((q, i) => i).filter(i => i !== here && s(LQ[i]) === 2);
    if (s(LQ[here]) !== 2) return K.say(['【驛站】', here ? `牌子上積了一層灰。「${TOWN[here]}的花燈亮了，車船就會再來。」` : '牌子上積了一層灰。「廣場的雲燈亮了，車船就會再來。」'], null, { who: null });
    if (!to.length) return K.say(['【驛站】', '現在還沒有別的鎮可以去。', '別的鎮也點亮花燈，車船就通了。'], null, { who: null });
    st.list = { title: '【驛站】要去哪裡？', sel: 0, rows: () => to.map(i => ({ label: TOWN[i], right: '10 兩', desc: i === 1 ? '坐船順著河走，在碼頭邊的村子下船。' : i === 4 ? '跟著駱駝商隊，叮叮噹噹地走。' : '坐驛站的馬車，一路到鎮上。', dim: st.p.money < 10 })),
      pick: k => { const i = to[k], q = TMAP[i]; if (st.p.money < 10) { K.snd('no'); K.toast('銀兩不夠……', 1.4); return; } st.list = null; pay(-10); K.snd('buy'); K.fade(() => { K.go(q[0], q[1], q[2], 0); }); } };
  }

  // ───────────── 地圖上的東西 ─────────────
  const near = (e, p, r) => Math.abs(e.x - p.x) < r && Math.abs(e.y - p.y) < r, ICON = { lampHub: 'qbamboo', lampReed: 'qplank' }, ORE = { g_fire: ['qfire', '火銅', 0], g_cold: ['qice', '寒鐵', 1], g_bolt: ['qbolt', '雷石', 2] }, NAME = { qpeg: '鼓釘', qcog: '齒輪', qlotus: '雪蓮', qdate: '沙棗', qshroom: '毒菇' };
  function take(e, icon, name, all) { // 撿到支線要的東西
    F()[e.id] = true; e.dead = true; K.fx(e.x, e.y - 8, 'spark'); K.snd('get'); const q = QI[e.q], L = (q.list(F()) || []), done = L.every(r => r[1] >= r[2]), one = L.find(r => r[2] > 1 && r[0].includes(name)) || (L.length === 1 && L[0]);
    hold(icon, [`拿到了「${name}」！` + (one ? `（${one[1]}／${one[2]}）` : ''), ...(done ? [q.tip(F())] : [])]);
  }
  // 武器揮到的：青竹、礦石
  function hit(cx, cy, r, round) { for (const e of S().ents) { if (e.type !== 'gather' || e.dead) continue; const dx = Math.abs(e.x - cx), dy = Math.abs(e.y - 7 - cy); if (round ? Math.hypot(dx, dy) > r + 4 : dx > r + 2 || dy > r + 4) continue; K.fx(e.x, e.y - 8, e.k === 'ore' ? 'shard' : 'leaf'); K.snd(e.k === 'ore' ? 'clang' : 'bamboo'); const o = ORE[e.id]; if (o) take(e, o[0], o[1]); else take(e, 'qbamboo', '發光的青竹'); break; } }
  // 火球碰到結冰的泉眼
  function burn(b) {
    for (const e of S().ents) if (e.type === 'icespring' && !F()[e.id] && Math.abs(e.x - b.x) < 15 && Math.abs(e.y - 8 - b.y) < 14) { F()[e.id] = true; for (const dx of [-8, 0, 8]) K.fx(e.x + dx, e.y - 8, 'steam'); K.fx(e.x, e.y - 6, 'icebreak'); K.snd('steam'); K.snd('solve', 1, 1, 0.3); const c = got('g_ice', 3); K.toast(c === 3 ? '三口泉眼都融開了！回暖泉村找泉娘吧。' : `泉眼融開了，熱水冒了出來！（${c}／3）`, 3); return true; }
    return false;
  }
  function use(o) { // 走到前面按攻擊鍵
    if (o.type === 'lampstand') { const on = s(LQ[o.n]) === 2; K.say(on ? [`「${LAMP[o.n]}」，${TOWN[o.n]}的花燈，暖暖地亮著。`] : ['一座空的燈架。', F().s_lampHub ? `底座上刻著「${TOWN[o.n]}」三個字。` : '上面掛著一個生鏽的鉤子，不知道以前掛過什麼。'], null, { who: null }); return true; }
    if (o.type === 'station') { station(); return true; }
    if (o.type === 'gather') return false; // 用打的
    if (o.type === 'icespring') { K.say(F()[o.id] ? ['熱騰騰的泉水咕嚕咕嚕地往外冒。'] : ['泉眼整個結冰了，冰底下好像還有水在動。', '……用火烤得化嗎？'], null, { who: null }); return true; }
    if (o.type === 'wolfcub') { K.snd('hop'); o.up = 2.4; K.fx(o.x, o.y - 14, 'spark'); K.toast('小狼搖了搖尾巴。', 1.6); return true; }
    if (o.type === 'pup') { F().pup = true; o.dead = true; K.snd('get'); K.say(['（小狼縮在石頭旁邊，肚子咕嚕咕嚕地叫。）', hero('＠喂，小傢伙，跟我走吧。那邊有熱的東西吃。', '＠別怕，我帶你去暖和的地方。'), '（小狼聞了聞你的手，站起來，跟了上來。）'], addPup, { who: null }); return true; }
    if (o.type === 'camel') {
      if (!o.lost) { K.snd('squish', 0.7, 0.5); K.toast('駱駝慢吞吞地嚼著草。', 1.6); return true; }
      F()[o.id] = true; const c = got('g_camel', 3); K.snd('get'); K.say(['（拍了拍駱駝的脖子。牠眨了眨眼睛，慢慢地站起來。）', '叮噹、叮噹……駱駝自己往胡楊驛走回去了。' + `（${c}／3）`, ...(c === 3 ? ['三隻都找到了！回胡楊驛找駝隊長吧。'] : [])], () => { o.dead = true; K.fx(o.x, o.y - 8, 'puff'); K.fx(o.x + 8, o.y - 4, 'sand'); }, { who: null }); return true;
    }
    if (o.type === 'npc' && GUEST[o.id]) { const g = GUEST[o.id]; o.want = 0; o.k = ((o.k || 0) + 1) % 2; K.say([`（${g[0]}）\n「${g[1][o.k]}」`], null, { who: null }); return true; }
    return false;
  }
  // 小狼跟著走：走主角走過的路，慢兩格；迷宮和屋子裡在外面等
  function addPup() { const st = S(); if (!F().pup || s('wolf') !== 1 || G.maps[st.map].indoor || st.ents.some(e => e.type === 'pupf' && !e.dead)) return; const p = st.p; st.ents.push({ type: 'pupf', x: p.x, y: p.y, t: 0, tr: [], face: 1, go: 0 }); }
  function step(e, dt) { // 每一格更新
    const st = S(), p = st.p;
    if (e.type === 'qpick') { if (near(e, p, 11)) { take(e, e.k, NAME[e.k]); return; } }
    else if (e.type === 'plank') { if (near(e, p, 12)) take(e, 'qplank', '船板'); }
    else if (e.type === 'pupf') { const L = e.tr, q = L[L.length - 1]; if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) > 2) L.push([p.x, p.y]); const far = L.length > 12; e.go = Math.max(0, e.go - dt); if (far) { const a = L[0], d = Math.hypot(a[0] - e.x, a[1] - e.y), v = (L.length > 20 ? 130 : 88) * dt; e.go = 0.15; if (Math.abs(a[0] - e.x) > 0.4) e.face = a[0] > e.x ? 1 : -1; if (d <= v) { e.x = a[0]; e.y = a[1]; L.shift(); } else { e.x += (a[0] - e.x) / d * v; e.y += (a[1] - e.y) / d * v; } } if (Math.hypot(e.x - p.x, e.y - p.y) > 150) { e.x = p.x; e.y = p.y; e.tr = []; } }
    else if (e.type === 'wind') { if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.w = 0; e.v = 1; } if ((e.w -= dt) <= 0) { e.w = 1 + Math.random() * 2.2; e.mv = Math.random() < 0.6; if (Math.abs(e.x - e.hx) > e.r * T) e.v = e.x > e.hx ? -1 : 1; else if (Math.random() < 0.5) e.v = -e.v; } if (e.mv) { const x = e.x + e.v * 16 * dt; if (Math.abs(x - p.x) > 12 || Math.abs(e.y - p.y) > 10) { if (Math.abs(x - e.hx) < e.r * T + 4) e.x = x; else e.v = -e.v; } } }
    else if (e.type === 'wolfcub' && e.up > 0) e.up -= dt;
  }

  const once = {}, BE = {}; // 走馬燈影子用的魔王小圖
  const put = (c, im, x, y, m) => c.drawImage(im, Math.round((x - G.iw(im) / 2) * R) / R, Math.round((y - G.ih(im) + (m == null ? 4 : m)) * R) / R);
  const flip = (c, im, x, y, left) => { if (!left) return put(c, im, x, y); c.save(); c.translate(x, 0); c.scale(-1, 1); put(c, im, 0, y); c.restore(); };
  function drawEnt(c, st, e, x, y) {
    const t = st.t || 0, FR = G.townFrame, W = G.skin; void W;
    switch (e.type) {
      case 'lampstand': { const on = s(LQ[e.n]) === 2; put(c, FR('stand', on ? e.n * 16 + (Math.floor(t * 6 + e.n * 2) % 4) : -1), x, y); break; }
      case 'station': put(c, FR('station'), x, y); break;
      case 'gather': { const o = ORE[e.id]; put(c, o ? FR('ore', o[2] * 2) : FR('glowBamboo', 0), x, y); const k = (t * 0.8 + e.x) % 1; c.globalAlpha = 1 - k; c.fillStyle = o ? '#fff6c8' : '#d8ffb8'; const a = e.x + Math.floor(t * 0.8 + e.x) * 2.4; c.fillRect(x + cos(a) * 9, y - 14 - k * 16, 1.5, 1.5); c.fillRect(x + cos(a) * 9 - 1.5, y - 13.5 - k * 16, 4.5, 0.5); c.globalAlpha = 1; break; }
      case 'icespring': put(c, FR('iceSpring', F()[e.id] ? 1 : 0), x, y, 7); if (F()[e.id]) steam(c, t, x, y - 8, 0.7); break;
      case 'steam': steam(c, t + e.x, x, y - 4, e.big || 1); break;
      case 'qpick': { const im = G.spr[e.k], z = Math.abs(sin(t * 2.6 + e.x)) * 2.4; c.drawImage(im, x - G.iw(im) / 2, y - G.ih(im) - z); shine(c, t + e.x, x, y - 8 - z); break; }
      case 'plank': { const im = FR('planks'); c.drawImage(im, x - G.iw(im) / 2 + sin(t * 0.9 + e.x) * 2, y - G.ih(im) + 4 + Math.round(sin(t * 1.7 + e.x) * R) / R); shine(c, t + e.x, x, y - 8); break; }
      case 'camel': flip(c, FR(e.lost ? 'camelLie' : 'camel', Math.floor(t * 0.7 + e.x) % 2), x, y, (e.x >> 4) % 2 === 1); break;
      case 'pup': flip(c, FR('wolf', 4), x, y + (Math.floor(t * 2) % 5 ? 0 : 0.5), true); break;
      case 'pupf': flip(c, FR('wolf', e.go > 0 ? Math.floor(t * 9) % 4 : 4), x, y, e.face < 0); break;
      case 'wolfcub': put(c, FR('wolf', e.up > 0 ? 4 : 5), x, y + (e.up > 0 ? 0 : Math.round(sin(t * 1.8) * 0.5 * R) / R)); break;
      case 'wind': flip(c, FR('wind', e.mv ? Math.floor(t * 8) % 2 : 0), x, y, e.v < 0); break;
      case 'runlamp': runLamp(c, st, x + 12, y, t); break;
    }
  }
  const shine = (c, t, x, y) => { const k = (t * 0.6) % 1; if (k > 0.3) return; const a = sin(k / 0.3 * Math.PI), z = 5 * a; c.fillStyle = `rgba(255,255,240,${a})`; c.fillRect(x + 5 - z / 2, y - 0.5, z, 1); c.fillRect(x + 4.5, y - z / 2, 1, z); };
  function steam(c, t, x, y, k) { for (let i = 0; i < 3; i++) { const u = (t * 0.28 + i / 3) % 1, r = (8 + u * 14) * k, X = x + sin(t * 0.8 + i * 2.1) * 5 * k + (i - 1) * 6 * k, Y = y - u * 34 * k, g = c.createRadialGradient(X, Y, 0, X, Y, r), a = sin(u * Math.PI) * 0.92; g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); } }
  // 走馬燈：燈罩裡打過的魔王影子一個一個轉過去
  const BK = [['cellar', 'bamboo'], ['palace', 'catfish'], ['lavacave', 'crow'], ['icepalace', 'wolf'], ['tomb', 'general'], ['sandcity', 'queen'], ['tower', 'drum'], ['bogcave', 'toad'], ['gearworks', 'mecha'], ['cloudpalace', 'demon']];
  function shadeOf(k) { if (BE[k] !== undefined) return BE[k]; BE[k] = null; try { const F0 = G.beasts.pick({ type: 'boss', kind: k, boss: true, enemy: true, state: 'idle', st: 0, t: 0, x: 0, y: 0, hp: 9, max: 9, phase: 1, vis: 1, face: -1, dir: 0, cd: 1 }, 0); BE[k] = F0 && F0.im ? G.paint.tint(F0.im, '#5a2410') : null; } catch (err) { BE[k] = null; } return BE[k]; }
  function runLamp(c, st, x, y, t) {
    const im = G.townFrame('lampRun', 0), X = x - G.iw(im) / 2, Y = y - G.ih(im) + 4; c.drawImage(im, X, Y); const L = BK.filter(q => beat(q[0])), m = L.length; if (!m) return;
    c.save(); c.beginPath(); c.rect(X + 10, Y + 21, 32, 31); c.clip(); c.globalAlpha *= 0.62; const gap = 26, W0 = m * gap; for (let i = 0; i < m; i++) { const q = shadeOf(L[i][1]); let u = (i * gap - t * 9) % W0; if (u < -gap) u += W0; if (u > 44 || !q) continue; const h = 22, w = G.iw(q) * h / G.ih(q); c.drawImage(q, X + 12 + u - 4, Y + 51 - h, Math.min(w, 30), h); } c.restore();
  }
  // 晚上打光
  const LC = [[255, 236, 200], [150, 210, 255], [255, 150, 90], [255, 170, 190], [255, 206, 110], [255, 190, 120]];
  function lightOf(st, e) { if (e.type === 'lampstand') return s(LQ[e.n]) === 2 ? [76, LC[e.n], 1] : null; if (e.type === 'runlamp') return [110, [255, 200, 110], 1]; if (e.type === 'gather') return [34, e.k === 'ore' ? [255, 220, 160] : [150, 255, 140], 0.6]; return null; }

  // ───────────── 畫面上的東西：天燈、比賽的分數、決戰的花燈光 ─────────────
  function sky(b, t) { for (let i = 0; i < 16; i++) { const u = (t * (0.035 + (i % 5) * 0.006) + i * 0.137) % 1, z = 0.6 + (i % 4) * 0.22, x = 14 + (i * 61.7) % 296 + sin(t * 0.5 + i) * 7, y = 196 - u * 215, a = Math.min(1, u * 6, (1 - u) * 5); if (a <= 0) continue; const g = b.createRadialGradient(x, y, 0, x, y, 15 * z); g.addColorStop(0, `rgba(255,190,96,${0.5 * a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); b.fillStyle = g; b.fillRect(x - 15 * z, y - 15 * z, 30 * z, 30 * z); b.globalAlpha = a; b.fillStyle = '#7a2c18'; b.fillRect(x - 3.6 * z, y - 5 * z, 7.2 * z, 9.4 * z); b.fillStyle = '#ffb04a'; b.fillRect(x - 3 * z, y - 4.4 * z, 6 * z, 8 * z); b.fillStyle = '#ffe9a0'; b.fillRect(x - 1.6 * z, y - 0.4 * z, 3.2 * z, 3.4 * z); b.globalAlpha = 1; } }
  function overlay(b, U) {
    const st = S(); if (st.fest) sky(b, st.t);
    if (st.match && !st.pause) { const m = st.match, w = Math.max(0, m.t / 90); U.box(212, 26, 102, 46); U.text(`剩 ${Math.ceil(Math.max(0, m.t))} 秒`, 263, 30, { size: 9, align: 'center', color: m.t < 15 ? '#ff9a8a' : '#ffe066' }); b.fillStyle = '#1a1020'; b.fillRect(220, 42, 86, 3); b.fillStyle = m.t < 15 ? '#e0503a' : '#e8b830'; b.fillRect(220, 42, 86 * w, 3); U.text(`你 ${m.me} 公分`, 220, 47, { size: 8.5 }); U.text(`阿爺 ${m.him} 公分`, 220, 58, { size: 8.5, color: '#c9c9d8' }); }
    if (st.beam) { const q = st.beam, k = Math.min(1, q.t / 0.5, (q.max - q.t) / 0.7), p = st.p, x = p.x - st.cam.x, y = p.y - st.cam.y; if (k > 0) { b.save(); b.globalCompositeOperation = 'lighter'; LC.forEach((c, i) => { const x0 = 20 + i * 56, a = Math.max(0, Math.min(1, (q.t - i * 0.12) / 0.4)) * k, g = b.createLinearGradient(x0, 0, x, y); g.addColorStop(0, `rgba(${c},${0.1 * a})`); g.addColorStop(1, `rgba(${c},${0.5 * a})`); b.fillStyle = g; b.beginPath(); b.moveTo(x0 - 9, -6); b.lineTo(x0 + 9, -6); b.lineTo(x + 7, y + 2); b.lineTo(x - 7, y + 2); b.fill(); }); const g = b.createRadialGradient(x, y - 8, 0, x, y - 8, 46); g.addColorStop(0, `rgba(255,240,190,${0.8 * k})`); g.addColorStop(1, 'rgba(255,220,140,0)'); b.fillStyle = g; b.fillRect(x - 46, y - 54, 92, 92); b.restore(); } LC.forEach((c, i) => { const im = G.spr['qlamp' + i], a = i * Math.PI / 3 + q.t * 1.2, r = 26 + 40 * Math.max(0, 1 - q.t / 0.9); b.save(); b.globalAlpha = Math.max(0, k); K.mid(im, x + cos(a) * r, y - 8 + sin(a) * r * 0.55, 0.62); b.restore(); }); }
  }
  // 決戰倒下時：六盞花燈的光把主角扶起來（每次決戰一次）
  function rescue() {
    const st = S(), p = st.p; if (st.map !== 'cloudpalace' || s('festival') !== 2 || st.lampUsed || !st.ents.some(e => e.boss && !e.guard && !e.fake && !e.dead && !e.dying)) return false;
    st.lampUsed = true; p.hp = Math.max(2, Math.ceil(p.maxHp / 2)); p.inv = 5; p.kt = 0; st.beam = { t: 0, max: 3.4 }; K.snd('great'); K.snd('drum3', 1, 0.7, 0.2); st.ents = st.ents.filter(e => !(e.type === 'shot' && !e.friendly));
    K.say(['體力耗盡了……眼前一片漆黑。', '……咦？有光。一盞、兩盞、三盞……是六個鎮的花燈！', hero('＠嘿嘿……大家都還沒睡啊。那我可不能先躺下！', '＠大家的燈，還亮著……我還能站起來！'), '（花燈的光把你扶了起來，體力回復了一半！）'], () => { p.inv = 2.5; }, { who: null }); return true;
  }

  // ───────────── 任務頁（選單的「任務」）─────────────
  const listed = () => QUEST.filter(q => s(q.id) === 1).concat(QUEST.filter(q => s(q.id) === 2));
  function pageStep(o, press) { const L = listed(), m = L.length; if (press.esc || press.act) { K.snd('back'); return true; } if (m && (press.up || press.down)) { o.sel = (o.sel + (press.up ? m - 1 : 1)) % m; K.snd('move'); } return false; }
  function pageDraw(b, U, o) {
    const L = listed(), sel = Math.min(o.sel, Math.max(0, L.length - 1)), q = L[sel], rows = 8, top = Math.max(0, Math.min(sel - 3, L.length - rows)); U.box(8, 7, 304, 186); U.text('— 任務 —', 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    b.fillStyle = 'rgba(232,196,90,0.3)'; b.fillRect(130.5, 28, 0.6, 118); b.fillRect(16, 148, 288, 0.6);
    if (!L.length) { U.text('還沒有接到任務。', 70, 66, { size: 9, align: 'center', color: '#a8a8c0' }); U.wrap('在鎮上走走，頭上冒出「！」的人有事想找你。', 17).forEach((l, i) => U.text(l, 140, 60 + i * 13, { size: 9, color: '#e6e6f0' })); }
    L.slice(top, top + rows).forEach((r, i) => { const y = 30 + i * 14.4, on = top + i === sel, d = s(r.id) === 2; if (on) U.bar(14, y - 1.6, 113, 13.4); if (r.lamp != null) K.mid(G.spr['qlamp' + r.lamp], 21, y + 4.6, 0.3); else U.text(d ? '✔' : '・', 21, y + 0.4, { size: 8, align: 'center', color: d ? '#8dff9a' : '#ffe066' }); U.text(r.name, 29, y, { size: 9, color: d ? '#8f93b4' : on ? '#ffe066' : '#fff' }); if (d && r.lamp != null) U.text('✔', 122, y + 0.4, { size: 8, align: 'right', color: '#8dff9a' }); });
    if (top > 0) U.text('▲', 124, 20, { size: 7, align: 'center', color: '#c8a860' }); if (top + rows < L.length) U.text('▼', 124, 140, { size: 7, align: 'center', color: '#c8a860' });
    if (q) { const d = s(q.id) === 2; U.text(q.name, 138, 29, { size: 11, color: '#ffe066' }); U.text(`${TOWN[q.t]}　${q.who}`, 138, 44, { size: 8.5, color: '#9ad0ff' }); let y = 58; const f = F(), ls = !d && q.list ? q.list(f) : null;
      if (ls) for (const [a, h, k] of ls) { const ok = h >= k; U.text((ok ? '✔ ' : '・ ') + a, 138, y, { size: 8.5, color: ok ? '#8dff9a' : '#fff' }); U.text(`${h}／${k}`, 300, y, { size: 8.5, align: 'right', color: ok ? '#8dff9a' : '#ffe8a0' }); y += 12; }
      if (ls) y += 4; if (d) U.text('已經完成了。', 138, y, { size: 9, color: '#8dff9a' }); else U.wrap(q.tip(f), 18).slice(0, 5).forEach((l, i) => U.text(l, 138, y + i * 12, { size: 8.8, color: '#e6e6f0' })); U.text('謝禮：' + q.pay, 138, 134, { size: 8.5, color: '#ffe8a0' }); }
    LAMP.forEach((l, i) => { const on = s(LQ[i]) === 2, x = 27 + i * 32; b.save(); b.globalAlpha *= on ? 1 : 0.2; if (on) { const g = b.createRadialGradient(x, 161, 0, x, 161, 13); g.addColorStop(0, `rgba(${LC[i]},0.45)`); g.addColorStop(1, `rgba(${LC[i]},0)`); b.fillStyle = g; b.fillRect(x - 13, 148, 26, 26); } K.mid(G.spr['qlamp' + i], x, 161, 0.62); b.restore(); U.text(on ? l : '？', x, 173, { size: 7, align: 'center', color: on ? '#ffe8b0' : '#6a6a88' }); });
    const f = F(); [['tmap', 'qmap', '尋寶圖'], ['tbell', 'qbell', '聚寶鈴'], ['tforge', 'qforge', '淬火']].forEach(([k, im, l], i) => { const x = 222 + i * 34; b.fillStyle = 'rgba(8,8,30,0.4)'; b.fillRect(x - 10, 151, 20, 20); if (f[k]) K.mid(G.spr[im], x, 161, 1.1); else U.text('？', x, 156, { size: 9, align: 'center', color: '#5c608c' }); U.text(f[k] ? l : '？？？', x, 173, { size: 7, align: 'center', color: f[k] ? '#ffe8b0' : '#6a6a88' }); });
    U.text('↑↓ 選擇　{esc} 返回', 160, 183.4, { size: 7.5, align: 'center', color: '#c9c9d8' });
  }
  // 尋寶圖：這一帶的地圖（野外），◆ 是還沒打開的寶箱
  const areaOk = () => { const d = G.maps[S().map]; return !!F().tmap && !d.dungeon && !d.indoor; };
  let mini = null;
  function areaDraw(b, U) {
    const st = S(), d = G.maps[st.map], z = Math.min(276 / d.w, 132 / d.h), key = st.map; U.box(8, 7, 304, 186); U.text(`— ${d.name}　尋寶圖 —`, 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    if (!mini || mini.key !== key) { const c = G.mk(d.w, d.h), g = c.getContext('2d'), th = { snow: ['#e4ecfa', '#b8c4dc'], desert: ['#e8c888', '#c89858'], ash: ['#7a5a58', '#a07c6c'], mech: ['#8c6a54', '#a89888'], storm: ['#5c7a68', '#9aa0b0'], swamp: ['#5a6a48', '#8a8060'], sky: ['#f0e4f0', '#fff4d8'], grave: ['#5c6e66', '#8a8878'] }[d.theme] || ['#7fae5c', '#d8bc84'];
      for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const q = st.grid[y][x], k = G.tiles[q] || {}; g.fillStyle = k.water || q === 'r' ? '#3f86b8' : q === 'i' ? '#b8e0f4' : k.lava ? '#e8642c' : q === 'p' || q === '&' ? '#8cb03c' : k.quick || q === 'y' ? '#d8a860' : k.fall ? '#5c6ea8' : q === '=' ? '#a8743c' : 'RHD'.includes(q) ? '#b8482e' : '#KW'.includes(q) || q === 'o' || q === 'Q' ? '#54506a' : 'TBE'.includes(q) ? '#2f5c3c' : '_P'.includes(q) ? th[1] : th[0]; g.fillRect(x, y, 1, 1); } mini = { key, c }; }
    const w = d.w * z, h = d.h * z, x0 = 160 - w / 2, y0 = 29 + (134 - h) / 2, bl = Math.floor(st.t * 3) % 2; b.fillStyle = '#5a3a20'; b.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); b.fillStyle = '#e0c088'; b.fillRect(x0 - 2.4, y0 - 2.4, w + 4.8, h + 4.8); b.imageSmoothingEnabled = false; b.drawImage(mini.c, x0, y0, w, h); b.fillStyle = 'rgba(232,200,130,0.24)'; b.fillRect(x0, y0, w, h);
    let left = 0; for (const e of d.ents) if (e.type === 'chest' && !st.flags[e.id]) { left++; const x = x0 + (e.x + 0.5) * z, y = y0 + (e.y + 0.5) * z, r = 3.6 + (bl ? 0.6 : 0); b.fillStyle = '#4a1c10'; b.beginPath(); b.moveTo(x, y - r - 1.2); b.lineTo(x + r + 1.2, y); b.lineTo(x, y + r + 1.2); b.lineTo(x - r - 1.2, y); b.fill(); b.fillStyle = bl ? '#ffe066' : '#f0a830'; b.beginPath(); b.moveTo(x, y - r); b.lineTo(x + r, y); b.lineTo(x, y + r); b.lineTo(x - r, y); b.fill(); }
    U.head(x0 + st.p.x / T * z, y0 + st.p.y / T * z + 2); U.text(left ? `◆ 還沒打開的寶箱：${left} 個` : '這一帶的寶箱都打開了。', 160, 168, { size: 8.5, align: 'center', color: '#ffe8a0' }); U.text('← → 切換世界地圖　{act}／{esc} 返回', 160, 181, { size: 8, align: 'center', color: '#c9c9d8' });
  }

  // ───────────── 結局 ─────────────
  // 廣場上六座燈架和來看燈的人；燈會辦成了才有天燈
  const endEnts = () => [13, 15, 17, 22, 24, 26].map((x, i) => ({ type: 'lampstand', x: x * T + 8, y: 10 * T + 14, n: i, t: 0, dir: 0 })).concat(s('festival') === 2 ? crowd() : []);
  function endLines() {
    const L = [], a = q => s(q) === 2; if (!lamps()) return L; L.push('── 六鄉燈會 ──', `點亮的花燈　${lamps()}／6`, '');
    if (a('festival')) L.push('那天晚上，六盞花燈一直亮到天明。', ''); if (a('letter')) L.push('灣嬸和老闆娘，每個月輪流到對方家吃飯。', '兩個人都說，自己的湯比較好喝。', ''); if (a('forge')) L.push('老鐵匠去蘆灣村看了徒弟的船，', '敲了敲船底，說：「還行。」', ''); if (a('oldpal')) L.push('「老搭檔」的招牌，又掛回了彈弓屋的牆上。', ''); if (a('wager')) L.push('兩個老人家還在比誰釣的魚長，', '不過現在，是坐在同一條板凳上比。', ''); if (a('wolf')) L.push('暖泉村的小狼，學會了自己去泡溫泉。', ''); if (a('gearpet')) L.push('阿齒每天跟小齒說一百句話。', '小齒回了他一個泡泡。', ''); if (a('drum')) L.push('打雷的晚上，聽雷村會多一個小小的鼓聲。', ''); if (a('snowman')) L.push('雪人阿白站了一整個冬天，春天也沒有融化。', ''); if (a('monsterbook')) L.push('《降妖大師傳》說到第三百回，還是場場客滿。', '');
    return L;
  }

  // ───────────── 給 game.js、world.js 用 ─────────────
  const hook = id => { const L = HOOK[id]; return L && K && L.find(h => h.c(F())); };
  let mk = {}, mt = -9; // 「！」每 0.3 秒才重算一次
  G.quests = {
    init(k) { K = k; }, QUEST, LQ, crowd, endEnts, endLines, rescue, burn, hit, use, step, addPup, drawEnt, lightOf, overlay, sky, areaOk, areaDraw, pageStep, pageDraw, s, wager, drumGame, bowlGame, festival, HOOK, GUEST,
    mark(id) { const st = S(); if (!K || !st.p || st.mode !== 'play' || st.dialog || st.fest || !HOOK[id]) return false; if (Math.abs(st.t - mt) > 0.3) { mt = st.t; mk = {}; } if (mk[id] == null) { const h = hook(id); mk[id] = !!(h && h.m) || (id === 'fishkid' && !F().kidFish && !!st.p.basket.catfish); } return mk[id]; },
    talk(id) { const h = hook(id); mt = -9; if (!h) return false; h.run(F()); return true; },
    busy: () => !!game, game: () => game, gameStep(dt, press) { if (game.kind === 'drum') drumStep(dt, press); else bowlStep(dt, press); }, gameDraw(b, U) { if (game.kind === 'drum') drumDraw(b, U); else bowlDraw(b, U); }, stop() { game = null; mini = null; },
    tick(dt) { const st = S(); if (st.match) matchStep(dt); if (st.beam && (st.beam.t += dt) > st.beam.max) st.beam = null; },
    caught(f) { const m = S().match; if (m && f.fish !== 'sandal') { m.me += f.size; m.cnt++; } },
    news() { const L = [['lampBell', '銅鈴坊的走馬燈轉起來了！聽說晚上全村都亮著。'], ['lampPoplar', '有駱駝商隊進鎮了！小孩子都跑去看，連我都跑去看。'], ['lampSpring', '暖泉村的澡堂開張了，好多人坐驛站的馬車去泡湯呢。'], ['lampThunder', '昨天半夜，我好像聽到遠遠的鼓聲，是聽雷村嗎？'], ['lampReed', '蘆灣村的船又開來了！今天早上的魚好新鮮。'], ['lampHub', '廣場上的雲燈亮了！我小時候好像看過……那時候有六盞吧？']].find(q => s(q[0]) === 2); return L ? [L[1]] : []; }
  };
})();
