/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';



(function () {
  const TOWN = ['云来镇', '芦湾村', '听雷村', '暖泉村', '胡杨驿', '铜铃坊'], LAMP = ['云灯', '鱼灯', '鼓灯', '梅灯', '驼铃灯', '走马灯'], LQ = ['lampHub', 'lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'];
  const TMAP = [['hub', 20, 20], ['reedbay', 13, 9], ['drumvil', 17, 34], ['hotspring', 29, 6], ['poplar', 20, 16], ['bellwork', 32, 13]];
  let K = null;
  const S = () => G.st, F = () => S().flags, T = 16, R = G.R || 2, sin = Math.sin, cos = Math.cos;
  const n = f => K.beat(), s = id => id === 'catfish' && F().kidFish ? 2 : F()['s_' + id] || 0, set = (id, v) => { F()['s_' + id] = v; };
  const got = (p, k) => { let c = 0; for (let i = 0; i < k; i++) if (F()[p + i]) c++; return c; }, lamps = () => LQ.filter(q => s(q) === 2).length, beat = b => !!F()['boss_' + b], hero = (a, b) => K.byHero(a, b);
  const pay = v => { S().p.money += v; };

  const hold = (icon, pages, cb) => { S().hold = icon; K.say(pages, () => { S().hold = null; if (cb) cb(); }, { who: null }); };





  const heard = (f, k, seen, at, some, ask) => { const L = [0, 1, 2].filter(i => !f['g_' + k + i]), a = L.filter(i => f['a_' + k + i]), n = L.length - a.length; return a.length ? seen + a.map(i => at[i]).join('、') + '。' + (n ? some[n - 1] : '') : ask[n - 1]; };
  const QUEST = [
    { id: 'lampHub', t: 0, lamp: 0, name: '广场上的空灯架', who: '土地公', list: f => [['发光的青竹', got('g_bam', 3), 3], ['灯纸', f.paper ? 1 : 0, 1]], tip: f => got('g_bam', 3) < 3 ? '迷雾竹林里有三根会发光的青竹，用武器砍下来。' : !f.paper ? '到云来镇的杂货铺，跟掌柜买一叠灯纸（30 两）。' : '材料都齐了，回云来镇的广场找土地公。', pay: '云灯、驿站' },
    { id: 'letter', t: 0, name: '给姊姊的信', who: '客栈老板娘', tip: f => f.reply ? '把湾婶的回信带回云来镇的客栈。' : '把信送到芦湾村的鱼汤铺，交给湾婶。（赤沙河一路往南）', pay: '客栈以后不收钱' },
    { id: 'oldpal', t: 0, name: '老搭档', who: '碗摊老板', tip: () => '把半块旧招牌，带回云来镇的弹弓屋。', pay: '40 两' },
    { id: 'lampReed', t: 1, lamp: 1, name: '新船下水', who: '船匠', list: () => [['漂走的船板', got('g_plank', 3), 3]], tip: f => got('g_plank', 3) < 3 ? '船板漂在赤沙河的河中间。站在岸上，用伸缩棍勾回来。' : '船板都找回来了，回芦湾村找船匠。', pay: '鱼灯、驿站' },
    { id: 'catfish', t: 1, name: '想看大鲇鱼', who: '小渔童', list: () => [['大鲇鱼', S().p.basket.catfish ? 1 : 0, 1]], tip: () => S().p.basket.catfish ? '鱼篓里有大鲇鱼了，拿去给小渔童。' : '在赤沙河或芦湾村的码头，钓一尾大鲇鱼。', pay: '40 两' },
    { id: 'ginger', t: 1, name: '汤里少一味', who: '湾婶', tip: f => f.gingerGot ? '把老姜带回芦湾村给湾婶。' : '到听雷村的药铺找药婆。（鸣雷山的山口往东，不用走过狂风）', pay: '鱼汤以后不收钱' },
    { id: 'wager', t: 1, name: '三十年的赌约', who: '老渔翁和阿爷', tip: () => '到芦湾村的码头找阿爷，比赛钓鱼。一炷香的时间，比谁钓的鱼加起来长。', pay: '60 两' },
    { id: 'lampThunder', t: 2, lamp: 2, name: '山顶的大鼓', who: '石匠', list: () => [['大鼓', beat('tower') ? 1 : 0, 1], ['鼓钉', got('g_peg', 3), 3]], tip: () => !beat('tower') ? '大鼓被雷音塔顶的雷鼓兽抢走了，打倒牠。' : got('g_peg', 3) < 3 ? '鼓钉掉在鸣雷山：西北的山洞、东北的雷神祠、西南角那圈石头。' : '大鼓和鼓钉都齐了，回听雷村找石匠。', pay: '鼓灯、驿站' },
    { id: 'drum', t: 2, name: '跟着打鼓', who: '小鼓', tip: () => '在听雷村的广场，跟小鼓学打鼓。记住他打的顺序，照着打一遍。', pay: '30 两' },
    { id: 'herbs', t: 2, name: '三味药', who: '药婆', list: f => [['雪莲（寒霜岭）', f.g_lotus ? 1 : 0, 1], ['沙枣（胡杨驿）', f.g_date ? 1 : 0, 1], ['毒菇（幽影沼泽）', f.g_shroom ? 1 : 0, 1]], tip: f => !f.g_lotus && f.a_lotus ? '雪莲长在寒霜岭北边的山崖上，往冰晶宫的那一带。' : !f.g_date && f.a_date ? '沙枣掉在胡杨驿湖边的树下。' : !f.g_shroom && f.a_shroom ? '毒菇长在幽影沼泽，两道毒沼中间的岛上。' : !f.g_lotus ? '雪莲长在寒霜岭的哪里？到暖泉村打听。' : !f.g_date ? '沙枣要去哪里捡？到胡杨驿打听。' : !f.g_shroom ? '毒菇长在沼泽的哪里？在听雷村打听。' : '三味药都齐了，回听雷村的药铺找药婆。', pay: '泉水变便宜' },
    { id: 'lampSpring', t: 3, lamp: 3, name: '结冰的泉眼', who: '泉娘', list: () => [['融开的泉眼', got('g_ice', 3), 3]], tip: () => got('g_ice', 3) < 3 ? '寒霜岭上有三口结冰的泉眼，用火葫芦的火融开。' : '泉眼都融开了，回暖泉村的澡堂找泉娘。', pay: '梅灯、澡堂开张、驿站' },
    { id: 'snowman', t: 3, name: '雪人的行头', who: '雪妞', list: f => [['旧斗笠（老渔翁）', f.g_hat ? 1 : 0, 1], ['红萝卜（菜婶）', f.g_carrot ? 1 : 0, 1], ['围巾（客栈老板娘）', f.g_scarf ? 1 : 0, 1]], tip: f => f.g_hat && f.g_carrot && f.g_scarf ? '都借到了，拿去暖泉村给雪妞。' : '到云来镇跟老渔翁、菜婶、客栈老板娘借东西。', pay: '30 两' },
    { id: 'wolf', t: 3, name: '落单的狼崽', who: '猎户', tip: f => f.pup ? '小狼跟着你呢，带牠回暖泉村找猎户。' : beat('icepalace') ? f.pupN ? f.pupN > 1 ? '小狼的脚印穿过融开的冰块，上了寒霜岭北边的山崖。' : '小狼怕生，一靠近就跑。跟着寒霜岭雪地上的脚印找牠。' : f.a_wolf ? '寒霜岭往南的路旁边，有一串小狼的脚印。' : '在暖泉村打听，有没有人看到落单的小狼。' : '山上的狼怕的是冰晶宫里的霜狼，先打倒牠。', pay: '聚宝铃' },
    { id: 'skate', t: 3, name: '滑冰比赛', who: '小雪球', tip: f => `在暖泉村找小雪球比滑冰，照顺序碰七面旗子，滑完两圈。他输了，下次会滑得更快。（赢了 ${f.skateWin || 0}／3 次）`, pay: '每次 20 两，共 60 两' },
    { id: 'lamb', t: 6, name: '小云羊', who: '小云羊', tip: f => `云海天路南边的云岛上，跟着小云羊踩云走一圈。（走完 ${f.lambWin || 0}／3 次）`, pay: '每次 20 两，共 60 两' },
    { id: 'lampPoplar', t: 4, lamp: 4, name: '迷路的驼队', who: '驼队长', list: () => [['找回来的骆驼', got('g_camel', 3), 3]], tip: f => got('g_camel', 3) < 3 ? heard(f, 'camel', '有人在蜃气沙漠看到骆驼，就在', ['东南边那圈石头里', '西南边的流沙中间', '东北边的小庙里'], ['还有一只没有消息，再到胡杨驿问问看。', '还有两只没有消息，再到胡杨驿问问看。'], ['还有一只骆驼没找到。到胡杨驿问问看，有没有人看过牠。', '还有两只骆驼没找到。到胡杨驿问问看，有没有人看过牠们。', '三只骆驼在蜃气沙漠里走散了。到胡杨驿问问看，有没有人看过牠们。']) : '骆驼都自己跑回去了，回胡杨驿找驼队长。', pay: '驼铃灯、驿站' },
    { id: 'bowls', t: 4, name: '猜碗', who: '碗摊老板', tip: f => `在胡杨驿的碗摊猜碗，赢到 100 两他就认输。（已经赢了 ${f.bowlWin || 0} 两）`, pay: '最多 100 两' },
    { id: 'monsterbook', t: 4, name: '妖怪志', who: '说书先生', list: () => [['打倒过的妖怪', Math.min(K.kindsAll(), K.kinds()), F().mb30 ? K.kindsAll() : F().mb15 ? 30 : 15]], tip: () => `打倒没打过的妖怪，再去胡杨驿的茶馆说给说书先生听。（图鉴 ${K.kinds()}／${K.kindsAll()}）`, pay: '寻宝图、50 两、称号' },
    { id: 'lampBell', t: 5, lamp: 5, name: '不转的走马灯', who: '巧姐', list: () => [['齿轮', got('g_cog', 3), 3]], tip: () => !beat('gearworks') ? '先打倒机关楼里的木甲将军。' : got('g_cog', 3) < 3 ? heard(F(), 'cog', '有人在千机城看到齿轮，就在', ['东北边刀轮闸后面的小院子', '北边输送带的尽头', '南边水池中间的小岛上'], ['还有一个没有消息，再到铜铃坊问问看。', '还有两个没有消息，再到铜铃坊问问看。'], ['还有一个齿轮没找到。到铜铃坊问问看，有没有人看过。', '还有两个齿轮没找到。到铜铃坊问问看，有没有人看过。', '三个齿轮掉在千机城里。到铜铃坊问问看，有没有人看过。']) : '齿轮都齐了，回铜铃坊的机关铺找巧姐。', pay: '走马灯、驿站' },
    { id: 'gearpet', t: 5, name: '阿齿的宠物', who: '阿齿', list: () => [['铜机关鱼', S().p.basket.gearfish ? 1 : 0, 1]], tip: () => S().p.basket.gearfish ? '钓到铜机关鱼了，拿去铜铃坊给阿齿。' : '在千机城或铜铃坊的水边，钓一尾铜机关鱼。', pay: '120 两' },
    { id: 'forge', t: 5, name: '最后一炉火', who: '老铁匠', list: f => f.hammer ? null : [['火铜（赤焰谷）', f.g_fire ? 1 : 0, 1], ['寒铁（寒霜岭）', f.g_cold ? 1 : 0, 1], ['雷石（鸣雷山）', f.g_bolt ? 1 : 0, 1]], tip: f => f.hammer ? '把新槌子带去芦湾村，交给船匠。' : !f.g_fire ? '火铜在赤焰谷的东边，用武器敲下来。' : !f.g_cold ? '寒铁在寒霜岭北边的山崖上，用武器敲下来。' : !f.g_bolt ? '雷石在鸣雷山的西北边，用武器敲下来。' : '三块矿石都齐了，回铜铃坊的打铁铺找老铁匠。', pay: '兵器淬火' },
    { id: 'festival', t: 0, name: '六乡灯会', who: '土地公', list: () => [['点亮的花灯', lamps(), 6]], tip: () => '六盏花灯都挂上了，到广场找土地公。', pay: '大家的灯光' }
  ];
  const QI = {}; QUEST.forEach(q => { QI[q.id] = q; });
  const start = id => { set(id, 1); K.snd('gather'); S().asNote = { s: `任务“${QI[id].name}”（{esc} 菜单的“任务”可以看）`, t: 4 }; };
  const finish = id => { set(id, 2); K.snd('great'); };

  function light(i, story, who) {
    finish(LQ[i]); K.sync(); const c = lamps();
    hold('qlamp' + i, [`得到了“${LAMP[i]}”！`, i ? `${TOWN[i]}的人把花灯送到云来镇，挂上了广场的灯架。（${c}／6）` : `“${LAMP[i]}”挂上了广场的灯架。（${c}／6）`], () => K.say(story, () => {
      K.toast(c === 6 ? '六盏花灯都亮了！回云来镇找土地公吧。' : c === 1 ? '驿站通了！在驿站牌前可以坐车船到别的地方。' : `驿站可以到${TOWN[i]}了！`, 3.4);
    }, { who }));
  }



  const NEED = (f, a, b) => n() >= a;
  const HOOK = {
    tudi: [
      { m: 1, c: f => f.met && s('lampHub') === 0 && n() >= 1, run() {
        K.say([F().cleared ? '黑云散了，珠子整晚都亮着。唉，说到亮，老夫倒想起一件旧事。' : '你看，碎片一飞回来，珠子就亮了一瓣。唉，说到亮，老夫倒想起一件旧事。', '广场北边那六座空架子，你注意到了吗？那是灯架。以前每年这个时候，六乡的人都会带着自己做的花灯，挂到这里来。', '那叫“六乡灯会”。六盏灯一亮，镇云珠就会跟着亮起来，整晚都不会暗。', '后来路难走了，人也忙了，来的人一年比一年少。最后一次灯会，广场上只剩老夫一个人。', hero('＠那还不简单？再把灯挂回去不就行了！', '＠土地公公，我们再把灯挂回去，好不好？'), '……好，好！那就从云来镇自己的“云灯”开始。要三根迷雾竹林里会发光的青竹，再跟杂货铺的掌柜买一叠灯纸。', '（按 {esc} 打开菜单，在“任务”里可以看到要做什么、下一步去哪里。）'], () => start('lampHub')); } },
      { m: 1, c: f => s('lampHub') === 1 && got('g_bam', 3) === 3 && f.paper, run() {
        K.say(['竹子和灯纸都齐了！来，老夫糊灯的手艺还没忘光。', '（土地公坐在灯架底下，一下一下地削竹子、糊灯纸……）', '好了！']  , () => light(0, ['亮了……真的亮了。老夫有多少年没看过这盏灯了。', F().cleared ? '很久很久以前，天上也来过一团黑云，就跟你赶走的那团一模一样。' : '很久很久以前，天上也来过一团黑云，跟现在的一模一样。', '是六个地方的人一起想办法，做出了一颗珠子，才把黑云赶走的。那颗珠子，就是镇云珠。', '这件事现在还记得的人，大概只剩老夫了。你在外面走，要是遇到另外五乡的人，替老夫问问他们的灯还在不在。', '对了，灯一亮，驿站的车夫也回来了。广场南边那块牌子就是。'], 'tudi')); } },
      { m: 1, c: () => s('festival') === 0 && lamps() === 6 && beat('gearworks'), run: festival }
    ],
    innkeeper: [
      { m: 1, c: () => s('letter') === 0 && n() >= 1, run() {
        K.ask(['客官，你是不是常往南边跑？我有个姊姊，嫁到赤沙河下游的芦湾村，开了一间鱼汤铺。', '以前每年灯会她都会回来，后来灯会没了，我们就再也没见过面。我写了一封信，写了好几年，一直找不到人送。', '客官能不能替我带去给她？'], y => { if (!y) return K.say(['没关系，不勉强。客官哪天要往南走，再来跟我说。']); start('letter'); hold('qletter', ['收下了客栈老板娘的信。']); }); } },
      { m: 1, c: f => s('letter') === 1 && f.reply, run() {
        K.say(['是姊姊的字！（她把信看了一遍，又看了一遍。）', '“灯会要是再办，我一定回去。你那手糖醋鱼，别忘了怎么做。”……她还记得。', '客官，你帮了我这么大的忙，往后你来住店，我一文钱都不收！'], () => { finish('letter'); K.toast('在云来镇的客栈过夜，以后不收钱！', 3); }); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_scarf, run() { K.say(['要借围巾给雪人戴？哎哟，这可真有意思。', '这条是我姊姊以前织的，颜色最鲜。拿去吧，跟那孩子说，雪融了再还我。'], () => { F().g_scarf = true; K.snd('get'); hold('qscarf', ['借到了“红围巾”！']); }); } }
    ],
    fisher: [
      { m: 1, c: f => f.rod && s('wager') === 0 && beat('palace'), run() {
        K.say(['听说了吗？芦湾村那个老家伙回来了！就是那个小渔童的阿爷。', '老夫跟他比钓鱼，比了三十年。今年你赢一尾，明年我赢一尾，到现在还分不出高下。', '老夫的腰不行了，走不到那么远。这样吧，你替老夫去芦湾村的码头，跟他比最后一场！', hero('＠哈哈，包在我身上！我可是钓过大鱼的。', '＠好，我替您去。输了您可别怪我哦。')], () => start('wager')); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_hat, run() { K.say(['雪人？要斗笠？哈哈哈，老夫这顶破斗笠，戴了二十年，总算有人看得上了。', '拿去拿去，反正老夫还有一顶新的，一直舍不得戴。'], () => { F().g_hat = true; K.snd('get'); hold('qhat', ['借到了“旧斗笠”！']); }); } },
      { m: 1, c: f => s('wager') === 2 && !f.wagerTold, run() { F().wagerTold = true; K.say(['你赢了？哈哈哈哈！什么？那老家伙说“输给老朋友教出来的徒弟，不算输”？', '嘴还是这么硬。不过他说得也对，都这把年纪了，还比什么呢。', '他坐驿站的船过来了，你看，就坐在老夫旁边。以后啊，我们天天一起钓。', '这是老夫三十年前押的赌注，归你了！'], () => { pay(60); K.snd('buy'); K.toast('领到了 60 两！', 2.4); }); } }
    ],
    villager: [
      { m: 1, c: f => s('snowman') === 1 && !f.g_carrot, run() { K.say(['红萝卜？有有有，菜园里刚拔的，还带着土呢！', '给雪人当鼻子？那我挑一根最直的给你！'], () => { F().g_carrot = true; K.snd('get'); hold('qcarrot', ['拿到了一根“红萝卜”！']); }); } }
    ],
    merchant: [
      { m: 1, c: f => s('lampHub') === 1 && !f.paper && f.metShop, run() {
        K.ask(['灯纸？客官要糊花灯？', '我们家从我曾祖父那一代，就专门替灯会供纸。这叠纸放在架上十几年了，一直没人来问过。', '一叠 30 两，要吗？'], y => {
          if (!y) return K.say(['没关系，这叠纸我不卖给别人，替你留着。']);
          if (S().p.money < 30) { K.snd('no'); return K.say(['客官的银两好像不够。没关系，替你留着，什么时候来都行。']); }
          pay(-30); F().paper = true; K.snd('buy'); hold('qpaper', ['买到了一叠“灯纸”！'], () => K.say(['灯要是真的亮了，记得跟我说一声，我要把铺子关一天，去广场看。'], null, { who: 'merchant' }));
        }); } }
    ],
    owner: [
      { m: 1, c: () => s('oldpal') === 1, run() {
        K.say(['客官手上这块，是我们以前的招牌！“老搭档”三个字，还是我写的。', '以前灯会的时候，我跟他一个射灯笼、一个猜碗，摊子前面挤得水泄不通。', '后来他说沙漠那边的钱好赚，我气他说走就走，把招牌一劈两半。……其实是我先吼他的。', hero('＠他说了，对不起。是真的，他还脸红了。', '＠他要我转告您：对不起。他一直留着这半块。'), '这个老家伙。明年灯会，叫他把摊子摆回来，位子我给他留着！'], () => { finish('oldpal'); pay(40); hold('qsign', ['两块旧招牌合在一起，又挂回了弹弓屋的墙上。', '领到了 40 两！']); }); } }
    ],

    soupaunt: [
      { m: 1, c: f => s('letter') === 1 && !f.reply, run() {
        K.say(['给我的信？云来镇……是我妹妹！', '（湾婶在围裙上擦了好几次手，才把信打开。）', '这丫头，字还是这么丑。她说她现在一个人撑着客栈，什么都好，就是冬天的时候，会想起娘做的鱼汤。', '你等等，我写几个字。好了，麻烦你带回去给她！'], () => { F().reply = true; K.snd('get'); hold('qletter', ['收下了湾婶的回信。']); }); } },
      { m: 1, c: f => s('ginger') === 0 && f.metSoup, run() {
        K.ask(['唉，你喝喝看，这汤是不是少了一味？', '以前我都用听雷村的老姜，那里的姜够辣，去腥最好。种姜的药婆脾气大，可是年年都会托人送三斤来。', '后来就没人走那条路了。你要是会经过鸣雷山脚下，能不能替我去问问她，还肯不肯卖姜给我？'], y => { if (!y) return K.say(['也是，路那么远。没关系，汤还是一样热。']); start('ginger'); }); } },
      { m: 1, c: f => s('ginger') === 1 && f.gingerGot, run() {
        K.say(['这个味道！就是这个姜！', '她说什么？“早就想送了，只是没有人来拿”？……这个老太婆，跟我一样，嘴上不肯说。', '（咕噜咕噜……整间铺子都是姜的香味。）', '好了，这才是我娘那锅汤！以后你来喝汤，不用钱！'], () => { finish('ginger'); K.toast('湾婶的鱼汤，以后不收钱！', 3); }); } }
    ],
    boatwright: [
      { m: 1, c: f => s('forge') === 1 && f.hammer, run() {
        K.say(['这把槌子……是师父打的。这个握柄的弧度，只有他打得出来。', '我当年没说一声就走了。我想造船，他要我打铁，我不敢当面跟他说，就半夜翻墙跑了。', '你说他一边打一边骂我？“那小子手大，柄要粗一点”？', '（船匠转过身去，过了好一会儿才转回来。）', '等这阵子忙完，我要回铜铃坊一趟。跟他说，徒弟的船，是用他教的手艺钉起来的。'], () => { finish('forge'); K.toast('船匠和老铁匠，师徒和好了。', 3); }); } },
      { m: 1, c: () => s('lampReed') === 0 && n() >= 1 && !!F().gateOpen, run() {
        K.say(['你是从云来镇来的？那里的灯架，还空着吗？', '我们村以前做的是“鱼灯”，挂在船头，顺着河一路亮到云来镇。灯还在，可是船没了。', '这艘新船，就差最后三块船板。前几天河里起大浪，全被冲走了，漂在赤沙河的河中间，要用长长的东西才勾得到。', beat('palace') ? '河里已经太平了，只要找回那三块板子，船就能下水！' : '还有，水府那条大鲇鱼还在的话，船就算造好了也不敢下水。'], () => start('lampReed')); } },
      { m: 1, c: () => s('lampReed') === 1 && got('g_plank', 3) === 3 && beat('palace'), run() {
        K.say(['三块都找回来了！大鲇鱼也没了，好，现在就钉！', '（叮叮咚咚、叮叮咚咚……全村的人都跑出来，一起把船推下水。）', '下水了！你看，它浮起来了！'], () => K.fade(() => { K.sync(); light(1, ['灯一挂上船头，就想起我阿公说过的话。', '镇云珠的芯，是这条河里的一颗大珍珠。是我们村的人，一个一个轮流潜下去，找了三天三夜才找到的。', '那时候没有人问“为什么是我们去”。大家都知道，黑云不散，谁都打不了鱼。'], 'boatwright'); })); } },
      { c: () => s('lampReed') === 1, run() { K.say([got('g_plank', 3) < 3 ? '船板还漂在赤沙河的河中间。站在岸边，拿长长的东西一勾，就勾回来了。' : '板子都齐了，就差水府里那条大鲇鱼。牠还在，谁都不敢把船推下水。']); } },
      { c: () => s('lampReed') === 2 && s('forge') !== 2, run() { K.say(['新船跑得又稳又快！现在每天都有人坐船去云来镇。', '这手钉木头的功夫，是我以前的师父教的。他是打铁的，脾气比炉火还大。', '没什么，我只是想起他而已。']); } },
      { c: () => s('forge') === 2, run() { K.say(['师父的槌子真好用，一槌抵三槌！', '我写了信给他，他回了四个字：“船别漏水。”哈哈，他还是老样子。']); } }
    ],
    grandpa: [
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 0, run() {
        K.say(['你就是把水府那条大鲇鱼打跑的人？我这把老骨头总算能回家了，多谢，多谢。', '在外头漂了大半年，最想念的除了孙子，就是云来镇那个老家伙。我跟他比钓鱼，比了三十年，还没分出胜负呢！', hero('＠老渔翁？我认识！我的钓竿就是他送的。', '＠是老渔翁吗？我的钓竿就是他送的。'), '哦？那你就算是他的徒弟了。好！来，替你师父跟我比最后一场！'], () => { start('wager'); wager(); }); } },
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 1, run: wager },
      { c: () => 1, run() { K.say([['这个老家伙，到现在还说他那年钓的那尾有三尺长。我看是三寸。', '钓到什么不重要，有人坐在旁边，才像在钓鱼。', '小孙子说长大要钓一尾比他还高的鱼。这孩子，跟他阿爷一个样。'][Math.random() * 3 | 0]]); } }
    ],
    fishkid: [
      { c: f => 0, run() {} }
    ],

    herbgran: [
      { m: 1, c: f => s('ginger') === 1 && !f.gingerGot, run() {
        K.say(['谁叫你碰那些药的！咦？生面孔。', '芦湾村的湾婶要老姜？哼，好几年连个消息都没有，现在才想到我？', '……（她转过身，从柜子最下面拿出一个包得好好的布包。）', '拿去。三斤，一两都不少。每年都留着，早就想送了，只是没有人来拿。', '看什么看？快走快走，姜放久了就不辣了！'], () => { F().gingerGot = true; K.snd('get'); hold('qginger', ['拿到了一包“老姜”！']); }); } },
      { m: 1, c: () => s('herbs') === 0 && n() >= 3, run() {
        K.ask(['你这身伤，是自己包的吧？包得跟粽子一样，难看死了。坐下！', '（药婆一边骂，一边把伤口重新包好。）', '我缺三味药：寒霜岭的雪莲、胡杨驿的沙枣、幽影沼泽的毒菇。都是以前灯会的时候，大家顺手带来给我的。', '你反正到处乱跑，看到了就替我摘回来。做不做？'], y => { if (!y) return K.say(['不做拉倒，谁稀罕！……路上小心点。']); start('herbs'); }); } },
      { m: 1, c: f => s('herbs') === 1 && f.g_lotus && f.g_date && f.g_shroom, run() {
        K.say(['雪莲、沙枣、毒菇，一样都没少。毒菇你还用手拿？手伸出来，擦药！', '有了这三味，今年冬天村里就不怕有人发烧了。', '哼，你倒是比看起来的可靠。以后你来装泉水，算你便宜点。别到处说！'], () => { finish('herbs'); K.toast('药铺的泉水便宜了：红 60 两、蓝 35 两。', 3.4); }); } },
      { c: () => 1, run() { K.openHerb(); } }
    ],
    mason: [
      { m: 1, c: () => s('lampThunder') === 0 && n() >= 6, run() {
        K.say(['你要上山？风口那么大，你走得上去？有定风珠？难怪。', '那我有件事想拜托你。山顶的雷音塔，本来挂着我们村的大鼓。一打鼓，雷就跟着走，不会打到田里。', '后来一只妖怪捡了碎片，把鼓绑在自己背上，鼓就变成牠的了。鼓架上的三根鼓钉也掉在山上。', '……没有鼓，我们村连“鼓灯”都点不亮。拜托你了。'], () => start('lampThunder')); } },
      { m: 1, c: () => s('lampThunder') === 1 && got('g_peg', 3) === 3 && beat('tower'), run() {
        K.say(['大鼓！三根鼓钉也都在！', '（石匠把鼓扛上架子，一根一根钉好，退后两步看了很久。）', '小鼓，来，你打第一下。'], () => K.fade(() => { K.sync(); K.snd('drumHit'); light(2, ['咚——听到了吗？整座山都在应。', '我爷爷说过，镇云珠刚做好的时候是暗的。', '是我们村的人抱着它爬上山顶，等了一整夜，用山上的雷火，点亮了它的第一道光。', '所以我每天都修那条石阶。说不定哪一天，又要有人抱着什么东西，往上爬。'], 'mason'); })); } },
      { c: () => s('lampThunder') === 1, run() { K.say([beat('tower') ? '鼓钉一根在西北边的山洞，一根在东北的雷神祠，还有一根，我记得掉在西南角，那里有一圈怪石头。' : '大鼓在雷音塔顶，被那只妖怪背在背上。小心点，那面鼓一响，雷就会打下来。']); } },
      { c: () => 1, run() { K.say(s('lampThunder') === 2 ? ['现在每天早上打一次鼓，雷都乖乖地待在山顶。', '石阶我修到第一千三百阶了。你下次上山，会好走一点。'] : ['我？我在修上山的石阶。', '这条路很久没人走了。可是路要是断了，就真的不会有人来了。', '山口的风很大，没有东西定得住它，别硬闯。']); } }
    ],
    drumkid: [
      { m: 1, c: () => s('drum') !== 2, run() {
        const first = s('drum') === 0; if (first) set('drum', 1);
        K.ask(first ? ['（天上轰隆一声，小孩整个人缩成一团。）', '我、我才没有怕！我是在……在数雷声！', '阿爹说，雷声也是鼓声，记得住就不可怕。我会记哦！你要不要跟我比？我打一遍，你照着打一遍！'] : ['要不要再来一次？我打一遍，你照着打一遍！'], y => { if (y) drumGame(); else K.say(['那……那你在这里站一下下好不好？等这声雷打完。']); }, ['来比！', '下次吧']); } },
      { c: () => 1, run() { K.ask([s('lampThunder') === 2 ? '你听，大鼓的声音！现在打雷，我都会跟着打回去！' : '我现在不怕打雷了！雷声就是“咚咚嗒、咚嗒咚”，我都记得！', '要再玩一次吗？'], y => { if (y) drumGame(); }, ['再玩一次', '不玩了']); } }
    ],

    bathaunt: [
      { m: 1, c: () => s('lampSpring') === 0 && n() >= 3, run() {
        K.say(['欢迎光临暖泉——唉，不好意思，澡堂没开。你看，池子里一滴热水都没有。', '山上那三口泉眼全结冰了！以前从来不会这样，都是那只霜狼害的，牠一吼，连泉水都冻住。', '没有热水，就没有热气；没有热气，梅花就不开；梅花不开，我们的“梅灯”就做不成。你说这怎么办！', hero('＠结冰？那简单，我的火葫芦一喷就化了！', '＠用火葫芦的火，应该融得开。'), '真的？！太好了！三口泉眼都在寒霜岭上，旁边围着一圈石头，一看就知道！'], () => start('lampSpring')); } },
      { m: 1, c: () => s('lampSpring') === 1 && got('g_ice', 3) === 3, run() {
        K.say(['听！地底下咕噜咕噜的……来了来了，热水来了！', '（白茫茫的热气从村子中间的池子升起来，梅花一朵一朵地开了。）'], () => K.fade(() => { K.sync(); light(3, ['你知道吗？镇云珠刚拿来的时候，灰扑扑的，跟路边的石头一样。', '是我们村的人，把它放在温泉里，用最软的布，一遍一遍地洗，洗了整整一个冬天，才洗出光来。', '我外婆说，那年冬天，全村没有人抢着泡澡，都排队等着洗珠子。哈哈，你信不信？', '澡堂开张了！一次 8 两，体力和法力都泡得回来，快来快来！'], 'bathaunt'); })); } },
      { c: () => s('lampSpring') === 1, run() { K.say([`泉眼融开 ${got('g_ice', 3)} 口了！还有 ${3 - got('g_ice', 3)} 口，都在寒霜岭上。`, '湖的西边一口、东南边那圈石头旁边一口、往赤焰谷的路口那边一口。']); } },
      { c: () => s('lampSpring') === 2, run() {
        const p = S().p; K.ask(['水正热着呢！泡一次 8 两，保证你骨头都酥了！要泡吗？'], y => {
          if (!y) return K.say(['那下次一定要来泡哦！']); if (p.hp >= p.maxHp && p.mp >= 100) return K.say(['你精神好得很嘛！等你累了再来，才泡得出好处。']);
          if (p.money < 8) { K.snd('no'); return K.say(['钱不够？不然你帮我把门口的雪扫一扫。哎，开玩笑的，下次再来！']); }
          pay(-8); K.snd('buy'); K.fade(() => { K.heal(); K.say(['（噗通！热水漫到肩膀，窗外飘着雪……）', '体力和法力全部回复了！'], null, { who: null }); });
        }, ['泡一次（8 两）', '不用了']); } },
      { c: () => 1, run() { K.say(['欢迎光临暖泉——唉，澡堂没开，池子整个干掉了。', '山上的泉眼不知道怎么了。等我想到办法再请你泡！']); } }
    ],
    hunter: [
      { m: 1, c: f => s('wolf') === 1 && f.pup, run() {
        K.say(['……牠跟着你回来了。', '（小狼闻了闻猎户的手，在他脚边坐了下来。）', '我打了一辈子猎。那年冬天，母狼就站在我面前，我的箭搭在弦上，牠没有跑，因为后面有小的。', '我把箭收起来了。从那天起，这把弓就没再拉过。', '……这个给你。以前挂在狗脖子上的，叮叮当当，地上的东西会自己滚过来。'], () => K.fade(() => { F().pup = false; finish('wolf'); F().tbell = true; K.dropPup(); K.sync(); hold('qbell', ['得到了“聚宝铃”！', '带在身上，掉在附近的钱、红心和法力珠会自己飞过来。']); })); } },
      { m: 1, c: () => s('wolf') === 0 && n() >= 4, run() {
        K.say(['……你把霜狼打倒了。', '山上的狼群散了。有一只小的，没跟上。', '我去找，牠会怕我。你去，牠不会。……村子里的人，也许有人看过牠。', '……拜托。'], () => start('wolf')); } },
      { c: () => s('wolf') === 1, run() { K.say([F().a_wolf ? '……往南的路旁边吗。那里风小，牠聪明。' : '还没找到？……村子里每天在外面走动的人，问问看。', '慢慢走过去，别拿兵器对着牠。']); } },
      { c: () => 1, run() { K.say(s('wolf') === 2 ? ['……牠会自己开门了。', '昨天叼了一只鞋子回来。不是我的。'] : ['……', '山上的狼最近不下来。牠们在怕东西。', '……我不打狼。别问。']); } }
    ],
    snowkid: [
      { m: 1, c: f => s('snowman') === 1 && f.g_hat && f.g_carrot && f.g_scarf, run() {
        K.say(['哇！斗笠！红萝卜！还有围巾！', '（雪妞踮着脚尖，一样一样地替雪人戴上。）', '好了！你看，他在笑！', '他叫“阿白”，以后他站在村口，看到有人来就说“欢迎光临”！这是我存的过年钱，给你！'], () => K.fade(() => { finish('snowman'); pay(30); K.sync(); K.say(['领到了 30 两！'], null, { who: null }); })); } },
      { m: 1, c: () => s('snowman') === 0 && n() >= 3, run() {
        K.say(['你看，我堆的雪人！可是他光溜溜的，好冷哦。', '我想给他一顶帽子、一个鼻子，还有一条围巾。可是村子里的都要自己戴。', '云来镇的人是不是很多？你可以帮我跟他们借吗？'], () => start('snowman')); } },
      { c: () => s('snowman') === 1, run() { K.say(['帽子、鼻子、围巾！云来镇钓鱼的老爷爷、菜婶，还有客栈的阿姨，他们一定会借的！']); } },
      { c: () => 1, run() { K.say([s('snowman') === 2 ? (s('lampSpring') === 2 ? '村子变暖了，可是阿白都没有融化哦！泉娘说，因为他有围巾。' : '阿白今天也站得好直！') : '下雪了！我要堆一个比我还高的雪人！']); } }
    ],

    snowball: [{ m: 1, c: f => !f.s_skate && !f.skateNo && !(s('wolf') === 1 && beat('icepalace') && !f.a_wolf && !f.pup), run() { G.games.skateAsk(); } }],

    camelman: [
      { m: 1, c: () => s('lampPoplar') === 0 && n() >= 5, run() {
        K.say(['客人，你从峡谷那边来？一路上有没有看到骆驼？', '我有三只骆驼，走了十几年的老路，闭着眼睛都认得。前阵子一场怪沙暴，牠们就散了。', '没有骆驼，货出不去，商队就不来了。连“驼铃灯”都只剩一个空架子。', '客人要是在沙漠里看到牠们，拍拍脖子，牠们自己会回家的。这里的人也许有人看过，可以问问。'], () => start('lampPoplar')); } },
      { m: 1, c: () => s('lampPoplar') === 1 && got('g_camel', 3) === 3, run() {
        K.say(['回来了，三只都回来了！瘦了，不过精神还好。', '（驼队长一只一只地摸过去，把铃铛重新系好。叮当、叮当——）'], () => light(4, ['驼铃响起来，才像胡杨驿。', '我们这里传下来一句话：“珠子是方的来，圆的去。”以前我听不懂。', '后来才知道，镇云珠一开始坑坑巴巴的，是我们的人用这里最细的沙，磨了三个月，才磨圆的。', '那三个月，商队一趟都没走。你说亏不亏？我爷爷说，那是我们做过最好的一笔生意。'], 'camelman')); } },
      { c: () => s('lampPoplar') === 1, run() { K.say([`找回 ${got('g_camel', 3)} 只了，还有 ${3 - got('g_camel', 3)} 只。`, '我天天在这里望，什么都望不到。驿站里的人来来去去，说不定有人看过牠们，客人帮我问问看。']); } },
      { c: () => 1, run() { K.say(s('lampPoplar') === 2 ? ['明天出发，这次走云来镇！十几年没走那条线了。', '客人，在沙漠里，看到驼铃就看到路了。'] : ['客人，歇歇脚吧。过了这片湖，就没有水了。', '以前这里一天有二十几队商队经过，现在呢？你是这个月的第一个。']); } }
    ],
    bowlman: [
      { m: 1, c: () => s('bowls') !== 2, run() {
        if (!s('bowls')) set('bowls', 1); const w = F().bowlWin || 0;
        K.ask([w ? `又是你！手气不错嘛，已经赢了我 ${w} 两。再来？` : '来来来，三个碗，一颗豆子，眼睛睁大看仔细！', '押 10 两，猜中了拿回 20 两。玩不玩？'], y => {
          if (!y) return K.say(['不玩也没关系，站着看不收钱！']); if (S().p.money < 10) { K.snd('no'); return K.say(['哎，客官口袋空空的，我可不欺负穷人。']); }
          pay(-10); bowlGame();
        }, ['押 10 两', '不玩']); } },
      { c: () => 1, run() { K.say(s('oldpal') === 2 ? ['他真的说“位子给你留着”？哼，他那个位子风大，我才不要。', '明年灯会，我一定去。你别跟他说我高兴成这样。'] : ['碗收起来了。输给你这种眼力，我认了。', '那半块招牌，拜托你了。他在云来镇开了一间弹弓屋，很好找的。']); } }
    ],
    teller: [
      { m: 1, c: f => !f.mbMet, run() { F().mbMet = true; start('monsterbook'); K.say(['且慢！看这身打扮，看这把兵器，阁下莫非就是那位，一路打妖怪的英雄？！', '在下说了大半辈子的书，说来说去都是老段子，客人都睡着了。阁下要是肯把打过的妖怪说给我听，在下必有重谢！', '打倒过十五种，来找我一次；三十种，再来一次；要是五十四种都打过了，嘿嘿，那可就是传奇了！'], () => { if (K.kinds() >= 15) K.talk('teller'); }); } },
      { m: 1, c: f => f.mbMet && !f.mb15 && K.kinds() >= 15, run() { K.say(['十五种！来来来，坐下慢慢说，茶算我的！', '（主角说得口沫横飞，说书先生的笔就没停过。）', '精彩，精彩！这张图是以前一个客人抵茶钱的，上面画的是各地藏宝的地方。我不出远门，送给阁下正好！'], () => { F().mb15 = F().tmap = true; K.snd('great'); hold('qmap', ['得到了“寻宝图”！', '在野外打开菜单的“地图”，按 ← → 可以看这一带的地图，还没打开的宝箱会标上 ◆。']); }); } },
      { m: 1, c: f => f.mb15 && !f.mb30 && K.kinds() >= 30, run() { K.say(['三十种！在下的书，现在场场客满！', '“话说那位英雄，一脚踏在熔岩边上，大喝一声——”哎，客人都站起来看了！', '这是这个月多出来的茶钱，分阁下一半！'], () => { F().mb30 = true; pay(50); K.snd('great'); K.toast('领到了 50 两！', 2.4); }); } },
      { m: 1, c: f => f.mb30 && !f.mb45 && K.kinds() >= K.kindsAll(), run() { K.say(['五、五十四种……这一带的妖怪，全都……', '（说书先生放下扇子，站起来，端端正正地行了一个礼。）', '在下今天就把书名改了，叫做《降妖大师传》！第一回，就从阁下走进云来镇的那天说起。'], () => { F().mb45 = F().mbAll = true; finish('monsterbook'); K.say(['从今天起，大家都称你为“降妖大师”！'], null, { who: null }); }); } },
      { m: 1, c: f => f.mb45 && !f.mbAll && K.kinds() >= K.kindsAll(), run() { F().mbAll = true; K.say(['降妖大师！听说最近又冒出了好些没见过的妖怪，阁下也全都打过了？', '拼装兵、纸人、沙狐贼、啃云羊，好好好！《降妖大师传》这就开写续集！']); } },
      { c: () => 1, run: tale }
    ],

    smith: [
      { m: 1, c: f => s('forge') === 1 && !f.hammer && f.g_fire && f.g_cold && f.g_bolt, run() {
        K.say(['火铜、寒铁、雷石……我这辈子，就等这三块料凑在一起。', '兵器拿来！退后点，火星不长眼睛！', '（呼——！炉火一下子窜到屋顶。叮！叮！叮！整整打了一个时辰。）'], () => K.fade(() => { F().tforge = true; K.snd('great'); hold('qforge', ['兵器淬火完成！', '集气变快了，刀光也变得更亮。'], () => K.say(['……炉子里还剩一点料，我顺手打了一把槌子。', '我以前有个徒弟，手艺好，就是不肯打铁，半夜翻墙跑了。听说现在在河边造船。', '那小子手大，柄要粗一点……咳。总之，这把没人用，你要是路过芦湾村，就丢给他。别说是我打的！'], () => { F().hammer = true; hold('qhammer', ['拿到了老铁匠打的“新槌子”。']); }, { who: 'smith' })); })); } },
      { m: 1, c: () => s('forge') === 0 && n() >= 8, run() {
        K.say(['看什么看，炉子早就熄了。', '……等等，兵器借我看看。嗯，底子不错，就是火候差了一截。可惜了。', '要重开这炉火，得有赤焰谷的火铜、寒霜岭的寒铁、鸣雷山的雷石。少一样，都是废铁。', '你要是真弄得来，我这把老骨头，就再打最后一炉。'], () => start('forge')); } },
      { c: () => s('forge') === 1, run() { K.say([F().hammer ? '槌子送到了没？……我只是随便问问。' : '火铜、寒铁、雷石。矿石要用敲的，用兵器敲。敲坏了我再替你修。']); } },
      { c: () => s('forge') === 2, run() { K.say(['那小子写信来了，说什么“徒弟的船是用师父教的手艺钉的”，啰哩啰嗦写了三张纸。', '……你看我干什么？是烟！炉子的烟！']); } },
      { c: () => 1, run() { K.say(['打铁铺不开了，没料，没徒弟，也没客人。', '墙上那些都不卖，看看就好。']); } }
    ],
    gearmaid: [
      { m: 1, c: () => s('lampBell') === 0 && n() >= 8, run() {
        K.say(['啊！客人，小心脚边，那只铜鸡会啄人！', '镇中间那座大走马灯你看到了吗？那是师父最得意的作品，大半年前停了，我怎么修都修不好。', '它少了三个齿轮，掉在千机城里。可是木甲将军守在那里，谁都不让进。', '其实牠不是坏东西。牠是我们做出来，晚上替大家守门的。捡到一块黑漆漆的碎片之后，才变成那样。', beat('gearworks') ? '……你已经让牠停下来了？谢谢你。牠总算可以休息了。' : '请你让牠停下来，好吗？'], () => start('lampBell')); } },
      { m: 1, c: () => s('lampBell') === 1 && got('g_cog', 3) === 3 && beat('gearworks'), run() {
        K.say(['三个都在！这个放这里，这个放这里，最后一个……', '（喀啦、喀啦、喀啦喀啦——镇中间亮起了一团暖暖的光。）', '转了！它转了！'], () => K.fade(() => { K.sync(); K.snd('gears'); light(5, ['灯影上的图，是你打过的那些魔王耶！', '咦？齿轮转起来之后，底座弹出了一张纸，是师父的字。', '“珠子怕的不是妖怪，是没有人记得点灯。”', '“镇云珠的底座是我们做的，有六个卡榫，一乡扣一个。少一个，珠子就坐不稳。”', '……师父原来早就知道了。所以他才做了这座，自己会一直转、一直亮的灯。'], 'gearmaid'); })); } },
      { c: () => s('lampBell') === 1, run() { K.say(beat('gearworks') ? ['齿轮掉在千机城里，可是我只知道滚得到处都是。', '镇上的人常去那边捡煤、送货，耳朵也比我灵，你去问问他们好不好？'] : ['木甲将军在千机城的机关楼里。牠胸口的大齿轮，是牠的心脏，也是牠最怕的地方。']); } },
      { c: () => 1, run() { K.say(s('lampBell') === 2 ? ['走马灯每天晚上都在转。我现在在学做会飞的灯，等我做好了，第一个给你看！', '你知道吗？阿齿每天晚上都坐在灯下面，一格一格地数。'] : ['欢迎来机关铺！上发条的、转圈圈的、会叫的，什么都有！', '镇上的小铜鸡都是我做的，牠们走一走会停下来，拍一下屁股就好了。']); } }
    ],
    cogboy: [
      { m: 1, c: () => s('gearpet') !== 2 && s('gearpet') === 1 && S().p.basket.gearfish > 0, run() {
        K.ask(['喀嗒。你的鱼篓里，有喀嗒喀嗒的声音。', '是跟阿齿一样，会动的鱼！……可以，给阿齿吗？'], y => {
          if (!y) return K.say(['喀嗒……阿齿，等你。']); const b = S().p.basket; if (!--b.gearfish) delete b.gearfish;
          K.say(['（铜机关鱼跳进水盆里，转了一圈，吐了一个泡泡。）', '牠，看阿齿了。牠，跟阿齿，一样。', '阿齿，有朋友了。这些亮亮的圆片，阿齿，不会用，给你。'], () => K.fade(() => { finish('gearpet'); pay(120); K.sync(); K.say(['领到了 120 两！'], null, { who: null }); }));
        }, ['送给阿齿', '先不要']); } },
      { m: 1, c: () => s('gearpet') === 0 && n() >= 8, run() { K.say(['喀嗒、喀嗒。你好，我是，阿齿。巧姐，做的。', '大家，都有会动的朋友。鸡，太吵。狗，会怕我。', '水里，有一种鱼，铜做的，会游。阿齿，想要一只。可是阿齿，下水，会生锈。'], () => start('gearpet')); } },
      { c: () => s('gearpet') === 1, run() { K.say(['喀嗒。铜做的鱼，在千机城，还有镇上的水里。', '阿齿，不急。阿齿，可以等，一百年。']); } },
      { c: () => 1, run() { K.say(s('gearpet') === 2 ? ['喀嗒！鱼，叫做“小齿”。', '晚上，灯亮的时候，小齿，会停下来看。阿齿，也会。'] : ['喀嗒、喀嗒。你好，我是，阿齿。']); } }
    ]
  };

  const GUEST = {
    guestreed: ['芦湾村来的客人', ['坐新船来的！一路顺风，半天就到了。', '鱼灯挂在这里，跟挂在船头一样好看。']], guestthunder: ['听雷村来的客人', ['这里好安静哦，都没有打雷。有点不习惯。', '我们村的鼓，你在这里听得到吗？仔细听，咚——']],
    guestspring: ['暖泉村来的客人', ['云来镇好暖和！我是来买灯纸的，顺便晒晒太阳。', '泉娘要我跟每个人说：澡堂开张了，一次 8 两！']], guestpoplar: ['胡杨驿来的客人', ['从沙漠走过来，三天。看到这么多水，眼睛都花了。', '说书先生说，广场上这位就是他书里的英雄。你比书里矮一点。']],
    guestbell: ['铜铃坊来的客人', ['这座灯架的卡榫是我太爷爷做的，你看，现在还很紧。', '我带了一只铜鸡来，刚刚走着走着不见了，你有看到吗？']]
  };
  Object.assign(GUEST, {
    teaman: ['商队的客人', ['我赶了三天的路，就是为了听这一段！', '刚才说到哪里了？你别挡着我听。']], teaelder: ['商队的老客人', ['我年轻的时候，他师父就在这里说书了。', '他说那位英雄有三头六臂。我看你，也就两只手嘛。']], teagirl: ['商队的姑娘', ['每次说到最紧张的地方，他就要喝一口茶！', '你也觉得他是故意的，对不对？']],
    inngirl: ['商队的姑娘', ['掌柜的一个晚上帮我盖了三次被子。我都假装睡着了。', '这里的床好软。骑了一个月的骆驼，躺下去还会晃。']], innelder: ['商队的老客人', ['墙上那张路线图，打叉的地方，明天我们就一条一条去走。', '红笔擦不掉没关系，再画一条新的就好。']]
  });

  const TALE = [['cellar', '话说那竹林地底，有一只青竹妖，一弹手指就是一排竹钉！只见英雄身子一矮，竹钉擦着头发过去——客官，您说险不险？'], ['palace', '那鲇鱼大王，嘴巴一张，能吞下半条河！英雄二话不说，丢了一颗霹雳弹进去。轰！从此牠吃饭前，都要先闻一闻。'], ['lavacave', '火鸦王一身是火，刀枪不入。英雄拔出水龙珠，哗啦一声——各位，您见过落汤鸡，见过落汤鸟鸦没有？'.replace('鸟鸦', '乌鸦')], ['icepalace', '霜狼一吼，满山结冰！英雄不慌不忙，点起一把火，先烤了烤手，再烤牠的冰甲。'], ['tomb', '僵尸将军吹熄了灯，四周一片漆黑。英雄把长明灯一举，大喝一声：“看到你了！”那将军，吓得又死了一次。'], ['sandcity', '沙蝎女王往沙里一钻，就不见踪影。牠一尾巴刺过来，英雄往旁边一让——尾巴插进沙里，跟拔萝卜一样，拔不出来啦！'], ['tower', '雷鼓兽打一声鼓，天上劈一道雷！英雄往发光的雷桩前面一站，牠低头就冲，结果如何？牠从此只敢听人家打鼓。'], ['bogcave', '蟾蜍王的皮厚得像城墙，舌头长得像草绳。英雄拿起净瓶，把牠脚下的毒水冲得干干净净——牠这辈子头一回洗澡！'], ['gearworks', '木甲将军，全身是木头，胸口一个大齿轮，喀啦喀啦。牠一拳打来，英雄一闪，拳头进了墙，拔不出来——全场安静，连铜鸡都不敢叫。'], ['cloudpalace', '最后一回！天外云宫，幻天魔君，一人化三影，三影遮天日！这一段要说三天三夜，客官，先点壶茶吧？']];
  let tn = -1;
  function tale() {
    const L = TALE.filter(q => beat(q[0])), m = F().mb45 ? '降妖大师驾到！来，上座，上座！' : '啪！（扇子往桌上一拍。）今天说的，正是阁下的故事！';
    if (!L.length) return K.say(['啪！各位客官，今天说的是，唉，还是老段子。', '阁下要是打倒了哪个大魔王，千万要来告诉在下！']); tn = (tn + 1) % L.length; K.say([m, '「' + L[tn][1] + '」']);
  }


  const FEST = [['tudi', 'elder', 19.5, 12.4], ['innkeeper', 'innkeeper', 15.2, 13.2], ['soupaunt', 'soupaunt', 16.2, 13.2], ['owner', 'owner', 23, 13.2], ['bowlman', 'bowlman', 24, 13.2], ['villager', 'villager', 13, 13.6], ['merchant', 'merchant', 26.2, 13.7], ['smith', 'smith', 14.6, 14.3], ['boatwright', 'boatwright', 15.6, 14.3], ['fisher', 'fisher', 23.8, 14.3], ['grandpa', 'grandpa', 24.8, 14.3], ['drumkid', 'drumkid', 16.9, 14.8], ['snowkid', 'snowkid', 17.9, 14.6], ['fishkid', 'fishkid', 21.2, 14.6], ['cogboy', 'cogboy', 22.2, 14.8], ['hunter', 'hunter', 12, 14.8], ['bathaunt', 'bathaunt', 13.4, 15.3], ['herbgran', 'herbgran', 18.9, 15.8], ['mason', 'mason', 18.5, 13], ['camelman', 'camelman', 20.9, 12.9], ['gearmaid', 'gearmaid', 20, 15.8], ['teller', 'teller', 25.6, 15.3],
    ['beggar', 'beggar', 27.6, 13.4], ['courier', 'courier', 27, 15], ['bigdrum', 'bigdrum', 11.6, 13.2], ['loudboy', 'loudboy', 10.8, 14.6], ['fatkid', 'fatkid', 25.9, 12.3], ['polegirl', 'polegirl', 26.9, 12.1]];
  const crowd = () => FEST.map(([id, spr, x, y], i) => ({ type: 'npc', id, spr, x: x * T + 8, y: y * T + 14, t: i * 1.7, face: 0, fest: true, solid: false })).concat([{ type: 'wolfcub', x: 21.2 * T, y: 11.3 * T, t: 0, up: 0 }, { type: 'wind', x: 19 * T, y: 16 * T, t: 0, v: 1, mv: true, r: 0 }]);
  function festival() {
    K.say(['你看，六座灯架，六盏灯。', '老夫刚才数了三遍，怕自己老眼昏花。你先别走，今天晚上，哪里都不许去。', '六乡的人，都在路上了。'], () => K.fade(() => {
      const st = S(); st.fest = { t: 0 }; K.place(19.5, 14.4, 1); st.ents = st.ents.filter(e => !['npc', 'fx', 'pet', 'stall', 'toy'].includes(e.type)).concat(crowd()); K.snd('drum3');
      K.say(['各位乡亲！隔了这么多年，六乡灯会，今晚，重新开始！'], () => K.say(['姊！', '（湾婶和老板娘抱在一起，谁也说不出话来。）', '（老铁匠板着脸，走到船匠旁边，把他歪掉的衣领拉正。）', '（弹弓屋老板和碗摊老板一边吵架，一边把同一张桌子摆好。）', '（小鼓、大力和大声一起敲起了鼓，雪妞和小渔童追着铜鸡跑，小狼趴在灯架底下，打了一个大呵欠。）', '（破碗爷坐在最旁边，擡着头，把六盏灯一盏一盏地看了很久。）'], () => K.say(['老夫现在总算明白了。', '六乡的人，一个找到了珍珠，一个点了火，一个洗亮了它，一个磨圆了它，一个替它做了底座，还有一个，每年等着大家来。', '保佑大家的，从来就不是那颗珠子。是大家还有来往。', hero('＠嘿嘿，那我跑这么多趟，也算一份啰？', '＠……所以，只要灯还亮着，黑云就不可怕了。'), F().cleared ? '以后走累了，就回头看一看。这里的灯，今晚开始，不会再暗了。' : '去吧。上了天，要是觉得黑，就回头看一看。这里的灯，今晚开始，不会再暗了。'], () => K.fade(() => { st.fest = null; finish('festival'); K.reload(); hold('qlamp0', ['六乡的灯光，都记住你了。', F().cleared ? '在破碗爷的梦里跟幻天魔君再打一次，要是倒下了，六盏花灯的光会把你扶起来一次。' : '在天外云宫和幻天魔君决战的时候，要是倒下了，六盏花灯的光会把你扶起来一次。']); }), { who: 'tudi' }), { who: null }), { who: 'tudi' });
    }));
  }



  let game = null;

  function drumGame() { game = { kind: 'drum', round: 0, miss: 0 }; drumRound(); }
  function drumRound(again) { const g = game; if (!again) { const L = 4 + g.round; g.seq = Array.from({ length: L }, () => Math.random() < 0.5 ? 0 : 1); if (g.seq.every(v => v === g.seq[0])) g.seq[L >> 1] ^= 1; } g.phase = 'show'; g.t = -0.8; g.i = -1; g.k = 0; g.hit = null; }
  const beatSnd = v => K.snd(v ? 'clack' : 'drumHit', v ? 1.1 : 1.3, 0.8);
  function drumStep(dt, press) {
    const g = game; g.t += dt; const step = Math.max(0.34, 0.56 - g.round * 0.05);
    if (press.esc) { game = null; K.say(['咦，不玩了吗？那下次再来哦！'], null, { who: 'drumkid' }); return; }
    if (g.phase === 'show') { const i = Math.floor(g.t / step); if (g.t >= 0 && i !== g.i) { g.i = i; if (i < g.seq.length) beatSnd(g.seq[i]); else { g.phase = 'play'; g.t = 0; g.k = 0; } } }
    else if (g.phase === 'play') {
      const v = press.left ? 0 : press.right ? 1 : null; if (v === null) return; beatSnd(v); g.hit = { v, t: 0 };
      if (v === g.seq[g.k]) { if (++g.k >= g.seq.length) { g.phase = 'ok'; g.t = 0; K.snd('coin'); } } else { g.miss++; g.phase = 'bad'; g.t = 0; K.snd('no'); }
    } else if (g.t > 0.9) {
      if (g.phase === 'bad') { if (g.miss > 2) { const r = g.round; game = null; K.say([r ? `差一点点！你过了 ${r} 轮了耶。` : '没关系，我一开始也记不住！', '再来一次嘛！'], null, { who: 'drumkid' }); } else drumRound(true); }
      else if (++g.round < 5) drumRound(); else { game = null; const first = s('drum') !== 2; if (first) { finish('drum'); pay(30); } K.say(first ? ['八下全对！你好厉害！', '咦？刚刚是不是打雷了？我怎么没有躲起来？', '啊！我知道了！雷声也只是很大很大的鼓声而已嘛！', '这个给你！是阿爹给我的零用钱，我不怕打雷，不用买糖吃了！'] : ['又全对！下次我要编更难的！'], first ? () => K.toast('领到了 30 两！', 2.2) : null, { who: 'drumkid' }); }
    }
    if (g && g.hit) g.hit.t += dt;
  }
  function drumDraw(b, U) {
    const g = game, st = S(); U.box(40, 34, 240, 78); U.text(`记鼓点　第 ${g.round + 1}／5 轮`, 160, 40, { size: 10, align: 'center', color: '#ffe066' });
    const L = g.seq.length, dx = 24, x0 = 160 - (L - 1) * dx / 2, y = 74;
    for (let i = 0; i < L; i++) { const x = x0 + i * dx, lit = g.phase === 'show' && i === g.i && g.t >= 0, know = g.phase === 'play' ? i < g.k : g.phase === 'ok' || (g.phase === 'bad' && i <= g.k), v = g.seq[i], r = lit ? 10 : 8.4;
      b.fillStyle = 'rgba(8,6,24,0.7)'; b.beginPath(); b.arc(x, y + 1, r + 1.4, 0, 7); b.fill(); b.fillStyle = lit || know ? (g.phase === 'bad' && i === g.k ? '#70303a' : v ? '#3f7ad0' : '#d8482e') : '#3a3f6a'; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,0.22)'; b.beginPath(); b.arc(x - r * 0.25, y - r * 0.35, r * 0.4, 0, 7); b.fill();
      U.text(lit || know ? (v ? '嗒' : '咚') : '？', x, y - 5.4, { size: 9, align: 'center', color: lit || know ? '#fff' : '#8a90c0' }); }
    U.text(g.phase === 'show' ? '仔细听，记住顺序……' : g.phase === 'play' ? '轮到你了！　← 咚　→ 嗒' : g.phase === 'ok' ? '答对了！' : g.miss > 2 ? '哎呀……' : `打错了，再听一次。（还可以错 ${2 - g.miss} 次）`, 160, 94, { size: 9, align: 'center', color: g.phase === 'bad' ? '#ff9a8a' : g.phase === 'ok' ? '#8dff9a' : '#e6e6f0' });
  }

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
    if (g.t > 1.5) { const win = g.win; game = null; if (!win) return K.say(['哎呀，在旁边那个碗！客官再试试手气？'], null, { who: 'bowlman' });
      pay(20); const f = F(); f.bowlWin = (f.bowlWin || 0) + 10; if (f.bowlWin < 100) return K.say([['好眼力！20 两，拿好！', '啧，这都看得到？20 两给你！', '客官以前是练过的吧？20 两！'][f.bowlWin / 10 % 3]], null, { who: 'bowlman' });
      finish('bowls'); K.say(['不玩了不玩了！再玩下去，我连碗都要输给你！', '这种眼力，我只见过一个人。以前我跟他一起摆摊，他射灯笼，我猜碗，摊子叫做“老搭档”。', '后来我为了多赚几个钱，丢下他跑来这里。走的时候，连一句对不起都没说。', '（他从摊子底下，拿出半块旧招牌。）', '客官，你会回云来镇吗？这个，还有那句话，能不能替我带给他？'], () => K.fade(() => { set('oldpal', 1); K.sync(); hold('qsign', ['收下了半块“旧招牌”，和一句对不起。']); }), { who: 'bowlman' }); }
  }
  function bowlDraw(b, U) {
    const g = game; U.box(50, 30, 220, 92); U.text('猜碗', 160, 36, { size: 10, align: 'center', color: '#ffe066' }); b.fillStyle = '#6a4228'; b.fillRect(60, 98, 200, 6); b.fillStyle = '#8c5c38'; b.fillRect(60, 98, 200, 1.4);
    const X = i => 100 + i * 60, at = i => { let x = X(g.pos[i]), y = 0; if (g.sw) { const [a, c] = g.sw, k = Math.min(1, g.t / g.spd), e = k * k * (3 - 2 * k); if (i === a || i === c) { const o = i === a ? c : a; x = X(g.pos[i]) + (X(g.pos[o]) - X(g.pos[i])) * e; y = sin(k * Math.PI) * (i === a ? -7 : 5); } } return [x, y]; };
    const up = g.phase === 'put' ? Math.max(0, Math.min(1, g.t < 0.8 ? 1 : 1 - (g.t - 0.8) / 0.35)) : g.phase === 'open' ? Math.min(1, g.t / 0.25) : 0;
    if (up > 0) { const [x] = at(g.bean); b.fillStyle = '#7a1c10'; b.beginPath(); b.arc(x, 94, 4.4, 0, 7); b.fill(); b.fillStyle = '#e0503a'; b.beginPath(); b.arc(x - 0.6, 93.2, 3.4, 0, 7); b.fill(); }
    for (const i of [0, 1, 2].sort((p, q) => at(p)[1] - at(q)[1])) { const [x, y] = at(i), open = up > 0 && (g.phase === 'put' ? i === g.bean : g.pos[i] === g.sel || (g.done && i === g.bean)), Y = 98 + y - (open ? up * 24 : 0);
      b.fillStyle = '#26304e'; b.beginPath(); b.moveTo(x - 19, Y); b.quadraticCurveTo(x - 17, Y - 22, x - 7, Y - 24); b.lineTo(x + 7, Y - 24); b.quadraticCurveTo(x + 17, Y - 22, x + 19, Y); b.fill(); const q = b.createLinearGradient(x - 16, 0, x + 16, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, '#d2dcec'); q.addColorStop(1, '#98a8cc'); b.fillStyle = q; b.beginPath(); b.moveTo(x - 17.6, Y - 1); b.quadraticCurveTo(x - 16, Y - 21, x - 6, Y - 22.6); b.lineTo(x + 6, Y - 22.6); b.quadraticCurveTo(x + 16, Y - 21, x + 17.6, Y - 1); b.fill();
      b.fillStyle = '#3a62b0'; b.fillRect(x - 16.8, Y - 5, 33.6, 1.4); b.strokeStyle = '#4a72c0'; b.lineWidth = 1.1; b.beginPath(); for (let q = -13.5; q <= 13.5; q += 0.75) b.lineTo(x + q, Y - 11.5 + sin(q * 0.93) * 1.7); b.stroke(); b.fillRect(x - 5.4, Y - 20.4, 10.8, 1); }
    if (g.phase === 'pick') { const x = X(g.sel), y = 62 + sin(S().t * 6) * 1.6; b.fillStyle = '#ffe066'; b.beginPath(); b.moveTo(x - 5, y); b.lineTo(x + 5, y); b.lineTo(x, y + 6); b.fill(); }
    U.text(g.phase === 'put' ? '豆子在这里，看清楚了！' : g.phase === 'mix' ? '换、换、换！' : g.phase === 'pick' ? '← → 选一个碗　{act} 打开' : g.done ? g.win ? '猜中了！' : '没猜中。' : '打开！', 160, 108, { size: 9, align: 'center', color: g.done ? g.win ? '#8dff9a' : '#ff9a8a' : '#e6e6f0' });
  }

  function wager() {
    if (!F().rod) return K.say(['咦？你没带钓竿？那怎么比！', '去云来镇的池塘边找那个老家伙，跟他要一根，再来找我。']);
    K.ask(['一炷香的时间，谁钓的鱼加起来比较长，谁就赢。掉了的不算，草鞋更不算！', '准备好了吗？'], y => { if (!y) return K.say(['不急，不急。钓鱼的人最有耐心了。']);
      K.fade(() => { const st = S(), lose = F().wagerLose || 0; K.place(26, 20, 3); st.match = { t: 90, me: 0, him: 0, cnt: 0, goal: Math.max(140, 260 - lose * 30), next: 7, map: st.map }; K.toast('比赛开始！面向水边按 {fish} 抛竿。', 2.6); K.snd('drum3'); }); }, ['开始！', '再等一下']);
  }
  function matchStep(dt) {
    const st = S(), m = st.match; if (st.map !== m.map) { st.match = null; K.toast('离开了码头，这场不算了。', 2.4); return; }
    m.t -= dt; if ((m.next -= dt) <= 0 && m.t > 1) { const left = Math.max(1, Math.round(m.t / 9)), k = (m.goal - m.him) / left; m.him = Math.min(m.goal, m.him + Math.max(8, Math.round(k * (0.6 + Math.random() * 0.8)))); m.next = 7 + Math.random() * 4; K.snd('splash', 1.2, 0.35); }
    if (m.t > 0) return; m.him = Math.max(m.him, Math.round(m.goal * 0.92)); st.match = null; st.fishing = null; K.snd('drum3');
    const line = `时间到！你钓了 ${G.cun(m.me)} 寸，我钓了 ${G.cun(m.him)} 寸。`;
    if (G.cun(m.me) >= G.cun(m.him)) K.say([line, '哈哈哈哈！我输了！输得痛快！', '跟那个老家伙说，输给老朋友教出来的徒弟，不算输！', '……其实啊，三十年了，谁赢都好。我只是怕比完了，就没有理由去找他了。', hero('＠那就别比了，直接去找他啊！现在有驿站，坐船半天就到。', '＠不用理由也可以去呀。他一直在等您呢。'), '说得也是！我这就去收拾收拾！'], () => K.fade(() => { finish('wager'); K.sync(); K.toast('回云来镇，把这件事告诉老渔翁吧。', 3); }), { who: 'grandpa' });
    else { F().wagerLose = (F().wagerLose || 0) + 1; K.say([line, '哈哈，姜还是老的辣！别灰心，随时再来找我比。'], null, { who: 'grandpa' }); }
  }


  function station() {
    const st = S(), here = TMAP.findIndex(q => q[0] === st.map), to = LQ.map((q, i) => i).filter(i => i !== here && s(LQ[i]) === 2);
    if (s(LQ[here]) !== 2) return K.say(['【驿站】', here ? `牌子上积了一层灰。“${TOWN[here]}的花灯亮了，车船就会再来。”` : '牌子上积了一层灰。“广场的云灯亮了，车船就会再来。”'], null, { who: null });
    if (!to.length) return K.say(['【驿站】', '现在还没有别的地方可以去。', '别的地方也点亮花灯，车船就通了。'], null, { who: null });
    st.list = { title: '【驿站】要去哪里？', sel: 0, rows: () => to.map(i => ({ label: TOWN[i], right: '10 两', desc: i === 1 ? '坐船顺着河走，在码头边的村子下船。' : i === 4 ? '跟着骆驼商队，叮叮当当地走。' : '坐驿站的马车，一路到镇上。', dim: st.p.money < 10 })),
      pick: k => { const i = to[k], q = TMAP[i]; if (st.p.money < 10) { K.snd('no'); K.toast('银两不够。', 1.4); return; } st.list = null; pay(-10); K.snd('buy'); K.fade(() => { K.go(q[0], q[1], q[2], 0); }); } };
  }


  const near = (e, p, r) => Math.abs(e.x - p.x) < r && Math.abs(e.y - p.y) < r, ICON = { lampHub: 'qbamboo', lampReed: 'qplank' }, ORE = { g_fire: ['qfire', '火铜', 0], g_cold: ['qice', '寒铁', 1], g_bolt: ['qbolt', '雷石', 2] }, NAME = { qpeg: '鼓钉', qcog: '齿轮', qlotus: '雪莲', qdate: '沙枣', qshroom: '毒菇' };
  function take(e, icon, name, all) {
    F()[e.id] = true; e.dead = true; K.fx(e.x, e.y - 8, 'spark'); K.snd('get'); const q = QI[e.q], L = (q.list(F()) || []), done = L.every(r => r[1] >= r[2]), one = L.find(r => r[2] > 1 && r[0].includes(name)) || (L.length === 1 && L[0]);
    hold(icon, [`拿到了“${name}”！` + (one ? `（${one[1]}／${one[2]}）` : ''), ...(done ? [q.tip(F())] : [])]);
  }

  function hit(cx, cy, r, round) { for (const e of S().ents) { if (e.type !== 'gather' || e.dead) continue; const dx = Math.abs(e.x - cx), dy = Math.abs(e.y - 7 - cy); if (round ? Math.hypot(dx, dy) > r + 4 : dx > r + 2 || dy > r + 4) continue; K.fx(e.x, e.y - 8, e.k === 'ore' ? 'shard' : 'leaf'); K.snd(e.k === 'ore' ? 'clang' : 'bamboo'); const o = ORE[e.id]; if (o) take(e, o[0], o[1]); else take(e, 'qbamboo', '发光的青竹'); break; } }

  function burn(b) {
    for (const e of S().ents) if (e.type === 'icespring' && !F()[e.id] && Math.abs(e.x - b.x) < 15 && Math.abs(e.y - 8 - b.y) < 14) { F()[e.id] = true; for (const dx of [-8, 0, 8]) K.fx(e.x + dx, e.y - 8, 'steam'); K.fx(e.x, e.y - 6, 'icebreak'); K.snd('steam'); K.snd('solve', 1, 1, 0.3); const c = got('g_ice', 3); K.toast(c === 3 ? '三口泉眼都融开了！回暖泉村找泉娘吧。' : `泉眼融开了，热水冒了出来！（${c}／3）`, 3); return true; }
    return false;
  }
  function use(o) {
    if (o.type === 'lampstand') { const on = s(LQ[o.n]) === 2; K.say(on ? [`“${LAMP[o.n]}”，${TOWN[o.n]}的花灯，暖暖地亮着。`] : ['一座空的灯架。', F().s_lampHub ? `底座上刻着“${TOWN[o.n]}”三个字。` : '上面挂着一个生锈的钩子，不知道以前挂过什么。'], null, { who: null }); return true; }
    if (o.type === 'station') { station(); return true; }
    if (o.type === 'gather') return false;
    if (o.type === 'icespring') { K.say(F()[o.id] ? ['热腾腾的泉水咕噜咕噜地往外冒。'] : ['泉眼整个结冰了，冰底下好像还有水在动。', '用火烤得化吗？'], null, { who: null }); return true; }
    if (o.type === 'wolfcub') { K.snd('hop'); o.up = 2.4; K.fx(o.x, o.y - 14, 'spark'); K.toast('小狼摇了摇尾巴。', 1.6); return true; }
    if (o.type === 'pup') {
      if ((F().pupN || 0) < 2) { pupRun(o); return true; }
      if (pupFoe(o)) { K.say(['（小狼缩成一团发抖，一直盯着旁边的妖怪。）', hero('＠别怕，我先把牠们赶走！', '＠等我一下，我先把妖怪赶走。')], null, { who: null }); return true; }
      F().pup = true; o.dead = true; K.snd('get'); K.say(['（小狼贴着山崖，后面已经没有路了。牠的肚子咕噜咕噜地叫。）', hero('＠喂，小家伙，跟我走吧。那边有热的东西吃。', '＠别怕，我带你去暖和的地方。'), '（小狼闻了闻你的手，站起来，跟了上来。）'], addPup, { who: null }); return true;
    }
    if (o.type === 'camel') {
      if (!o.lost) { K.snd('squish', 0.7, 0.5); K.toast('骆驼慢吞吞地嚼着草。', 1.6); return true; }
      F()[o.id] = true; const c = got('g_camel', 3); K.snd('get'); K.say(['（拍了拍骆驼的脖子。牠眨了眨眼睛，慢慢地站起来。）', '叮当、叮当……骆驼自己往胡杨驿走回去了。' + `（${c}／3）`, ...(c === 3 ? ['三只都找到了！回胡杨驿找驼队长吧。'] : [])], () => { o.dead = true; K.fx(o.x, o.y - 8, 'puff'); K.fx(o.x + 8, o.y - 4, 'sand'); }, { who: null }); return true;
    }
    if (o.type === 'npc' && GUEST[o.id]) { const g = GUEST[o.id]; o.want = 0; o.k = ((o.k || 0) + 1) % 2; K.say([`（${g[0]}）\n「${g[1][o.k]}」`], null, { who: null }); return true; }
    return false;
  }


  const PUPW = [[[16, 25], [13.6, 23.4], [13.4, 19], [12.4, 17], [10, 16.8], [6, 16.4], [2.2, 16]], [[2.2, 16], [1.8, 13], [1.9, 9], [5.6, 9], [8, 8], [17.6, 8], [18.5, 7], [18.5, 5], [16, 4], [9, 3.8], [2.2, 3]]];
  const PUPL = PUPW.map(W => { const L = []; let d = 0; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]) * T; L.push([d, n, a[0] * T + 8, a[1] * T + 14, (b[0] - a[0]) * T / n, (b[1] - a[1]) * T / n]); d += n; } L.len = d; return L; });
  const pupAt = (n, d) => { const L = PUPL[n], q = L.find(v => d <= v[0] + v[1]) || L[L.length - 1], k = Math.min(q[1], d - q[0]); return [q[2] + q[4] * k, q[3] + q[5] * k, q[4], q[5]]; };
  const pupFoe = e => S().ents.some(o => o.enemy && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 120);
  function pupRun(e) { const n = F().pupN || 0; F().pupN = n + 1; e.run = n; e.d = 0; e.solid = false; e.mov = 1; K.snd('yip', 1.25); K.fx(e.x, e.y - 14, 'spark'); K.toast(n ? '小狼又跑了！脚印往北边的山崖去了。' : '小狼吓得跑掉了！雪地上留下一排脚印。', 2.8); }
  function pupStep(e, p, dt) {
    const n = F().pupN || 0; if (!e.set) { e.set = 1; if (n) [e.x, e.y] = pupAt(n - 1, 1e9); }
    const far = Math.hypot(e.x - p.x, e.y - p.y);
    if (e.run == null) { if (n < 2 && far < 44) pupRun(e); return; }
    e.d = far > 260 ? 1e9 : e.d + 165 * dt; const q = pupAt(e.run, e.d); if (Math.abs(q[2]) > 0.2) e.face = q[2] > 0 ? 1 : -1; e.x = q[0]; e.y = q[1];
    if (e.d >= PUPL[e.run].len && Math.hypot(e.x - p.x, e.y - p.y) > 16) { e.run = null; e.solid = true; }
  }

  function ground(c, st, camX, camY) {
    if (st.map !== 'frost' || !F() || s('wolf') !== 1 || !beat('icepalace') || F().pup) return; const e = st.ents.find(o => o.type === 'pup' && !o.dead), n = F().pupN || 0, KK = G.K || 1.5;
    const paw = (x, y, u, v) => { const g = (st.grid[Math.floor(y / T)] || '')[Math.floor(x / T)]; if (g !== '.' && g !== '_') return; const X = x * KK - camX, Y = y * KK - camY; if (X < -8 || Y < -8 || X > 488 || Y > 308) return; const f = (a, b, w, h) => c.fillRect(Math.round((X + a) * R) / R, Math.round((Y + b) * R) / R, w, h); c.fillStyle = 'rgba(58,76,136,0.62)'; f(-1, -0.5, 2.5, 2); for (const k of [-1, 0, 1]) f(u * 2.4 - v * k * 1.5 - 0.25, v * 2 + u * k * 1.5, 1, 1); c.fillStyle = 'rgba(255,255,255,0.5)'; f(-1, 1.5, 2.5, 0.5); };
    const row = (n, max) => { for (let d = 6, i = 0; d < Math.min(max, PUPL[n].len - 6); d += 7.5, i++) { const [x, y, u, v] = pupAt(n, d), o = (i & 1 ? 1 : -1) * 2.2; paw(x - v * o, y + u * o, u, v); } };
    [[19, 27.6], [17.6, 27.2], [16.6, 26.4], [17.4, 25.6], [16.8, 24.4], [15.4, 24.8], [16, 25.6]].forEach((a, i, A) => { const b = A[i + 1]; if (!b) return; const m = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / m, v = (b[1] - a[1]) / m; for (let d = 0, j = 0; d < m * T; d += 7.5, j++) { const o = (j & 1 ? 1 : -1) * 2.2; paw(a[0] * T + 8 + u * d - v * o, a[1] * T + 14 + v * d + u * o, u, v); } });
    for (let i = 0; i < n; i++) row(i, e && e.run === i ? e.d : 1e9);
  }

  function addPup() { const st = S(); if (!F().pup || s('wolf') !== 1 || G.maps[st.map].indoor || st.ents.some(e => e.type === 'pupf' && !e.dead)) return; const p = st.p; st.ents.push({ type: 'pupf', x: p.x, y: p.y, t: 0, tr: [], face: 1, go: 0 }); }
  function step(e, dt) {
    const st = S(), p = st.p;
    if (e.type === 'qpick') { if (near(e, p, 11)) { take(e, e.k, NAME[e.k]); return; } }
    else if (e.type === 'plank') { if (near(e, p, 12)) take(e, 'qplank', '船板'); }
    else if (e.type === 'pupf') { const L = e.tr, q = L[L.length - 1]; if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) > 2) L.push([p.x, p.y]); const far = L.length > 12; e.go = Math.max(0, e.go - dt); if (far) { const a = L[0], d = Math.hypot(a[0] - e.x, a[1] - e.y), v = (L.length > 20 ? 130 : 88) * dt; e.go = 0.15; if (Math.abs(a[0] - e.x) > 0.4) e.face = a[0] > e.x ? 1 : -1; if (d <= v) { e.x = a[0]; e.y = a[1]; L.shift(); } else { e.x += (a[0] - e.x) / d * v; e.y += (a[1] - e.y) / d * v; } } if (Math.hypot(e.x - p.x, e.y - p.y) > 150) { e.x = p.x; e.y = p.y; e.tr = []; } }
    else if (e.type === 'wind') { if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.w = 0; e.v = 1; } if ((e.w -= dt) <= 0) { e.w = 1 + Math.random() * 2.2; e.mv = Math.random() < 0.6; if (Math.abs(e.x - e.hx) > e.r * T) e.v = e.x > e.hx ? -1 : 1; else if (Math.random() < 0.5) e.v = -e.v; } if (e.mv) { const x = e.x + e.v * 16 * dt; if (Math.abs(x - p.x) > 12 || Math.abs(e.y - p.y) > 10) { if (Math.abs(x - e.hx) < e.r * T + 4) e.x = x; else e.v = -e.v; } } }
    else if (e.type === 'wolfcub' && e.up > 0) e.up -= dt;
    else if (e.type === 'pup') pupStep(e, p, dt);
  }

  const once = {}, BE = {};
  const put = (c, im, x, y, m) => c.drawImage(im, Math.round((x - G.iw(im) / 2) * R) / R, Math.round((y - G.ih(im) + (m == null ? 4 : m)) * R) / R);
  const live = (c, k, f, x, y, left) => { const F1 = G.critters.get(k, f), X = Math.round(x * R) / R, Y = Math.round((y + 1 - F1.at[1]) * R) / R; if (!left) { c.drawImage(F1.im, X - F1.at[0], Y); return; } c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(F1.im, -F1.at[0], Y); c.restore(); };
  function drawEnt(c, st, e, x, y) {
    const t = st.t || 0, FR = G.townFrame, W = G.skin; void W;
    switch (e.type) {
      case 'lampstand': { const on = s(LQ[e.n]) === 2; put(c, FR('stand', on ? e.n * 16 + (Math.floor(t * 6 + e.n * 2) % 4) : -1), x, y); break; }
      case 'station': put(c, FR('station'), x, y); break;
      case 'gather': { const o = ORE[e.id]; live(c, o ? 'ore' + o[2] : 'bamboo', Math.floor(t * 6 + e.x) % 8, x, y + (o ? 1 : 0)); const k = (t * 0.8 + e.x) % 1; c.globalAlpha = 1 - k; c.fillStyle = o ? '#fff6c8' : '#d8ffb8'; const a = e.x + Math.floor(t * 0.8 + e.x) * 2.4; c.fillRect(x + cos(a) * 9, y - 14 - k * 16, 1.5, 1.5); c.fillRect(x + cos(a) * 9 - 1.5, y - 13.5 - k * 16, 4.5, 0.5); c.globalAlpha = 1; break; }
      case 'icespring': live(c, F()[e.id] ? 'spring1' : 'spring0', F()[e.id] ? Math.floor(t * 7) % 8 : 0, x, y - 6); if (F()[e.id]) steam(c, t, x, y - 8, 0.7); break;
      case 'steam': steam(c, t + e.x, x, y - 4, e.big || 1); break;
      case 'qpick': { const im = G.spr[e.k], z = Math.abs(sin(t * 2.6 + e.x)) * 2.4; c.drawImage(im, x - G.iw(im) / 2, y - G.ih(im) - z); shine(c, t + e.x, x, y - 8 - z); break; }
      case 'plank': { const im = FR('planks'); c.drawImage(im, x - G.iw(im) / 2 + sin(t * 0.9 + e.x) * 2, y - G.ih(im) + 4 + Math.round(sin(t * 1.7 + e.x) * R) / R); shine(c, t + e.x, x, y - 8); break; }
      case 'camel': live(c, e.lost ? 'camelLie' : 'camel', Math.floor(t * 5 + e.x) % 16, x, y, (e.x >> 4) % 2 === 1); break;
      case 'pup': if (e.run != null) live(c, 'wolf', Math.floor(t * 24) % 12, x, y, e.face < 0); else live(c, 'sit', Math.floor(t * 4) % 12 === 7 ? 11 : Math.floor(t * 4) % 12 === 3 ? 13 : 10, x + (F().pupN > 1 && pupFoe(e) ? Math.round(Math.sin(t * 40)) * 0.5 : 0), y, !F().pupN); break;
      case 'pupf': live(c, e.go > 0 ? 'wolf' : 'sit', e.go > 0 ? Math.floor(t * 18) % 12 : Math.floor(t * 8) % 16, x, y, e.face < 0); break;
      case 'wolfcub': live(c, e.up > 0 ? 'sit' : 'nap', Math.floor(t * (e.up > 0 ? 9 : 5)) % 16, x, y); break;
      case 'wind': live(c, 'wind', e.mv ? Math.floor(t * 11) % 8 : 8, x, y, e.v < 0); break;
      case 'runlamp': runLamp(c, st, x + 12, y, t); break;
    }
  }
  const shine = (c, t, x, y) => { const k = (t * 0.6) % 1; if (k > 0.3) return; const a = sin(k / 0.3 * Math.PI), z = 5 * a; c.fillStyle = `rgba(255,255,240,${a})`; c.fillRect(x + 5 - z / 2, y - 0.5, z, 1); c.fillRect(x + 4.5, y - z / 2, 1, z); };
  function steam(c, t, x, y, k) { for (let i = 0; i < 3; i++) { const u = (t * 0.28 + i / 3) % 1, r = (8 + u * 14) * k, X = x + sin(t * 0.8 + i * 2.1) * 5 * k + (i - 1) * 6 * k, Y = y - u * 34 * k, g = c.createRadialGradient(X, Y, 0, X, Y, r), a = sin(u * Math.PI) * 0.92; g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); } }

  const BK = [['cellar', 'bamboo'], ['palace', 'catfish'], ['lavacave', 'crow'], ['icepalace', 'wolf'], ['tomb', 'general'], ['sandcity', 'queen'], ['tower', 'drum'], ['bogcave', 'toad'], ['gearworks', 'mecha'], ['cloudpalace', 'demon']];
  function shadeOf(k) { if (BE[k] !== undefined) return BE[k]; BE[k] = null; try { const F0 = G.beasts.pick({ type: 'boss', kind: k, boss: true, enemy: true, state: 'idle', st: 0, t: 0, x: 0, y: 0, hp: 9, max: 9, phase: 1, vis: 1, face: -1, dir: 0, cd: 1 }, 0); BE[k] = F0 && F0.im ? G.paint.tint(F0.im, '#5a2410') : null; } catch (err) { BE[k] = null; } return BE[k]; }
  function runLamp(c, st, x, y, t) {
    const im = G.townFrame('lampRun', 0), X = x - G.iw(im) / 2, Y = y - G.ih(im) + 4; c.drawImage(im, X, Y); const L = BK.filter(q => beat(q[0])), m = L.length; if (!m) return;
    c.save(); c.beginPath(); c.rect(X + 10, Y + 21, 32, 31); c.clip(); c.globalAlpha *= 0.62; const gap = 26, W0 = m * gap; for (let i = 0; i < m; i++) { const q = shadeOf(L[i][1]); let u = (i * gap - t * 9) % W0; if (u < -gap) u += W0; if (u > 44 || !q) continue; const h = 22, w = G.iw(q) * h / G.ih(q); c.drawImage(q, X + 12 + u - 4, Y + 51 - h, Math.min(w, 30), h); } c.restore();
  }

  const LC = [[255, 236, 200], [150, 210, 255], [255, 150, 90], [255, 170, 190], [255, 206, 110], [255, 190, 120]];
  function lightOf(st, e) { if (e.eater && e.flame) return [66, [255, 176, 90], 1]; if (e.type === 'lampstand') return s(LQ[e.n]) === 2 ? [76, LC[e.n], 1] : null; if (e.type === 'glowlamp') return [96, [255, 170, 90], 0.9]; if (e.type === 'runlamp') return [110, [255, 200, 110], 1]; if (e.type === 'gather') return [34, e.k === 'ore' ? [255, 220, 160] : [150, 255, 140], 0.6]; return null; }


  function sky(b, t) { for (let i = 0; i < 16; i++) { const u = (t * (0.035 + (i % 5) * 0.006) + i * 0.137) % 1, z = 0.6 + (i % 4) * 0.22, x = 14 + (i * 61.7) % 296 + sin(t * 0.5 + i) * 7, y = 196 - u * 215, a = Math.min(1, u * 6, (1 - u) * 5); if (a <= 0) continue; const g = b.createRadialGradient(x, y, 0, x, y, 15 * z); g.addColorStop(0, `rgba(255,190,96,${0.5 * a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); b.fillStyle = g; b.fillRect(x - 15 * z, y - 15 * z, 30 * z, 30 * z); b.globalAlpha = a; b.fillStyle = '#7a2c18'; b.fillRect(x - 3.6 * z, y - 5 * z, 7.2 * z, 9.4 * z); b.fillStyle = '#ffb04a'; b.fillRect(x - 3 * z, y - 4.4 * z, 6 * z, 8 * z); b.fillStyle = '#ffe9a0'; b.fillRect(x - 1.6 * z, y - 0.4 * z, 3.2 * z, 3.4 * z); b.globalAlpha = 1; } }
  function overlay(b, U) {
    const st = S(); if (st.fest) sky(b, st.t);
    if (st.match && !st.pause) { const m = st.match, w = Math.max(0, m.t / 90); U.box(212, 26, 102, 46); U.text(`剩 ${Math.ceil(Math.max(0, m.t))} 秒`, 263, 30, { size: 9, align: 'center', color: m.t < 15 ? '#ff9a8a' : '#ffe066' }); b.fillStyle = '#1a1020'; b.fillRect(220, 42, 86, 3); b.fillStyle = m.t < 15 ? '#e0503a' : '#e8b830'; b.fillRect(220, 42, 86 * w, 3); U.text(`你 ${G.cun(m.me)} 寸`, 220, 47, { size: 8.5 }); U.text(`阿爷 ${G.cun(m.him)} 寸`, 220, 58, { size: 8.5, color: '#c9c9d8' }); }
    if (st.beam) { const q = st.beam, k = Math.min(1, q.t / 0.5, (q.max - q.t) / 0.7), p = st.p, x = p.x - st.cam.x, y = p.y - st.cam.y; if (k > 0) { b.save(); b.globalCompositeOperation = 'lighter'; LC.forEach((c, i) => { const x0 = 20 + i * 56, a = Math.max(0, Math.min(1, (q.t - i * 0.12) / 0.4)) * k, g = b.createLinearGradient(x0, 0, x, y); g.addColorStop(0, `rgba(${c},${0.1 * a})`); g.addColorStop(1, `rgba(${c},${0.5 * a})`); b.fillStyle = g; b.beginPath(); b.moveTo(x0 - 9, -6); b.lineTo(x0 + 9, -6); b.lineTo(x + 7, y + 2); b.lineTo(x - 7, y + 2); b.fill(); }); const g = b.createRadialGradient(x, y - 8, 0, x, y - 8, 46); g.addColorStop(0, `rgba(255,240,190,${0.8 * k})`); g.addColorStop(1, 'rgba(255,220,140,0)'); b.fillStyle = g; b.fillRect(x - 46, y - 54, 92, 92); b.restore(); } LC.forEach((c, i) => { const im = G.spr['qlamp' + i], a = i * Math.PI / 3 + q.t * 1.2, r = 26 + 40 * Math.max(0, 1 - q.t / 0.9); b.save(); b.globalAlpha = Math.max(0, k); K.mid(im, x + cos(a) * r, y - 8 + sin(a) * r * 0.55, 0.62); b.restore(); }); }
  }

  function rescue() {
    const st = S(), p = st.p; if (st.map !== 'cloudpalace' || s('festival') !== 2 || st.lampUsed || !st.ents.some(e => e.boss && !e.guard && !e.fake && !e.dead && !e.dying)) return false;
    st.lampUsed = true; p.hp = Math.max(2, Math.ceil(p.maxHp / 2)); p.inv = 5; p.kt = 0; st.beam = { t: 0, max: 3.4 }; K.snd('great'); K.snd('drum3', 1, 0.7, 0.2); st.ents = st.ents.filter(e => !(e.type === 'shot' && !e.friendly));
    K.say(['体力耗尽了……眼前一片漆黑。', '……咦？有光。一盏、两盏、三盏……是六乡的花灯！', hero('＠嘿嘿，大家都还没睡啊。那我可不能先躺下！', '＠大家的灯，还亮着……我还能站起来！'), '（花灯的光把你扶了起来，体力回复了一半！）'], () => { p.inv = 2.5; }, { who: null }); return true;
  }


  const listed = () => QUEST.filter(q => s(q.id) === 1).concat(QUEST.filter(q => s(q.id) === 2));
  function pageStep(o, press) { const L = listed(), m = L.length; if (press.esc || press.act) { K.snd('back'); return true; } if (m && (press.up || press.down)) { o.sel = (o.sel + (press.up ? m - 1 : 1)) % m; K.snd('move'); } return false; }
  function pageDraw(b, U, o) {
    const L = listed(), sel = Math.min(o.sel, Math.max(0, L.length - 1)), q = L[sel], rows = 8, top = Math.max(0, Math.min(sel - 3, L.length - rows)); U.box(8, 7, 304, 186); U.text('— 任务 —', 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    b.fillStyle = 'rgba(232,196,90,0.3)'; b.fillRect(130.5, 28, 0.6, 118); b.fillRect(16, 148, 288, 0.6);
    if (!L.length) { U.text('还没有接到任务。', 70, 66, { size: 9, align: 'center', color: '#a8a8c0' }); U.wrap('在镇上走走，头上冒出“！”的人有事想找你。', 17.5).forEach((l, i) => U.text(l, 140, 60 + i * 13, { size: 9, color: '#e6e6f0' })); }
    L.slice(top, top + rows).forEach((r, i) => { const y = 30 + i * 14.4, on = top + i === sel, d = s(r.id) === 2; if (on) U.bar(14, y - 1.6, 113, 13.4); if (r.lamp != null) K.mid(G.spr['qlamp' + r.lamp], 21, y + 4.6, 0.3); else U.text('・', 21, y + 0.4, { size: 8, align: 'center', color: d ? '#6c70a0' : '#ffe066' }); U.text(r.name, 29, y, { size: 9, color: d ? '#8f93b4' : on ? '#ffe066' : '#fff', mw: d ? 84 : 97 }); if (d) U.text('✔', 122, y + 0.4, { size: 8, align: 'right', color: '#8dff9a' }); });
    if (top > 0) U.text('▲', 124, 20, { size: 7, align: 'center', color: '#c8a860' }); if (top + rows < L.length) U.text('▼', 124, 140, { size: 7, align: 'center', color: '#c8a860' });
    if (q) { const d = s(q.id) === 2; U.text(q.name, 138, 29, { size: 11, color: '#ffe066' }); U.text(`${TOWN[q.t] || '云海天路'}　${q.who}`, 138, 44, { size: 8.5, color: '#9ad0ff' }); let y = 58; const f = F(), ls = !d && q.list ? q.list(f) : null;
      if (ls) for (const [a, h, k] of ls) { const ok = h >= k; U.text((ok ? '✔ ' : '・ ') + a, 138, y, { size: 8.5, color: ok ? '#8dff9a' : '#fff' }); U.text(`${h}／${k}`, 300, y, { size: 8.5, align: 'right', color: ok ? '#8dff9a' : '#ffe8a0' }); y += 12; }
      if (ls) y += 4; if (d) U.text('已经完成了。', 138, y, { size: 9, color: '#8dff9a' }); else { const [T, k] = U.para(q.tip(f), 18, G.lang === 'en' ? Math.min(5, Math.floor((134 - y) / 12)) : 5); T.forEach((l, i) => U.text(l, 138, y + i * 12 * k, { size: 8.8 * k, color: '#e6e6f0' })); } U.text('谢礼：' + q.pay, 138, 134, { size: 8.5, color: '#ffe8a0' }); }
    LAMP.forEach((l, i) => { const on = s(LQ[i]) === 2, x = 27 + i * 32; b.save(); b.globalAlpha *= on ? 1 : 0.2; if (on) { const g = b.createRadialGradient(x, 161, 0, x, 161, 13); g.addColorStop(0, `rgba(${LC[i]},0.45)`); g.addColorStop(1, `rgba(${LC[i]},0)`); b.fillStyle = g; b.fillRect(x - 13, 148, 26, 26); } K.mid(G.spr['qlamp' + i], x, 161, 0.62); b.restore(); U.text(on ? l.replace(' Lantern', '') : '？', x, 173, { size: 7, align: 'center', color: on ? '#ffe8b0' : '#6a6a88', mw: 31 }); });
    const f = F(); [['tmap', 'qmap', '寻宝图'], ['tbell', 'qbell', '聚宝铃'], ['tforge', 'qforge', '淬火']].forEach(([k, im, l], i) => { const x = 222 + i * 34; b.fillStyle = 'rgba(8,8,30,0.4)'; b.fillRect(x - 10, 151, 20, 20); if (f[k]) K.mid(G.spr[im], x, 161, 1.1); else U.text('？', x, 156, { size: 9, align: 'center', color: '#5c608c' }); U.text(f[k] ? l : '？？？', x, 173, { size: 7, align: 'center', color: f[k] ? '#ffe8b0' : '#6a6a88', mw: 31 }); });
    U.text('↑↓ 选择　{esc} 返回', 160, 183.4, { size: 7.5, align: 'center', color: '#c9c9d8' });
  }

  const areaOk = () => { const d = G.maps[S().map]; return !!F().tmap && !d.dungeon && !d.indoor; };
  let mini = null;
  function areaDraw(b, U) {
    const st = S(), d = G.maps[st.map], z = Math.min(276 / d.w, 132 / d.h), key = st.map; U.box(8, 7, 304, 186); U.text(`— ${d.name}　寻宝图 —`, 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    if (!mini || mini.key !== key) { const c = G.mk(d.w, d.h), g = c.getContext('2d'), th = { snow: ['#e4ecfa', '#b8c4dc'], desert: ['#e8c888', '#c89858'], ash: ['#7a5a58', '#a07c6c'], mech: ['#8c6a54', '#a89888'], storm: ['#5c7a68', '#9aa0b0'], swamp: ['#5a6a48', '#8a8060'], sky: ['#f0e4f0', '#fff4d8'], grave: ['#5c6e66', '#8a8878'] }[d.theme] || ['#7fae5c', '#d8bc84'];
      for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const q = st.grid[y][x], k = G.tiles[q] || {}; g.fillStyle = k.water || q === 'r' ? '#3f86b8' : q === 'i' ? '#b8e0f4' : k.lava ? '#e8642c' : q === 'p' || q === '&' ? '#8cb03c' : k.quick || q === 'y' ? '#d8a860' : k.fall ? '#5c6ea8' : q === '=' ? '#a8743c' : 'RHD'.includes(q) ? '#b8482e' : '#KW'.includes(q) || q === 'o' || q === 'Q' ? '#54506a' : 'TBE'.includes(q) ? '#2f5c3c' : '_P'.includes(q) ? th[1] : th[0]; g.fillRect(x, y, 1, 1); } mini = { key, c }; }
    const w = d.w * z, h = d.h * z, x0 = 160 - w / 2, y0 = 29 + (134 - h) / 2, bl = Math.floor(st.t * 3) % 2; b.fillStyle = '#5a3a20'; b.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); b.fillStyle = '#e0c088'; b.fillRect(x0 - 2.4, y0 - 2.4, w + 4.8, h + 4.8); b.imageSmoothingEnabled = false; b.drawImage(mini.c, x0, y0, w, h); b.fillStyle = 'rgba(232,200,130,0.24)'; b.fillRect(x0, y0, w, h);
    let left = 0; for (const e of d.ents) if (e.type === 'chest' && !st.flags[e.id]) { left++; const x = x0 + (e.x + 0.5) * z, y = y0 + (e.y + 0.5) * z, r = 3.6 + (bl ? 0.6 : 0); b.fillStyle = '#4a1c10'; b.beginPath(); b.moveTo(x, y - r - 1.2); b.lineTo(x + r + 1.2, y); b.lineTo(x, y + r + 1.2); b.lineTo(x - r - 1.2, y); b.fill(); b.fillStyle = bl ? '#ffe066' : '#f0a830'; b.beginPath(); b.moveTo(x, y - r); b.lineTo(x + r, y); b.lineTo(x, y + r); b.lineTo(x - r, y); b.fill(); }
    U.head(x0 + st.p.x / T * z, y0 + st.p.y / T * z + 2); U.text(left ? `◆ 还没打开的宝箱：${left} 个` : '这一带的宝箱都打开了。', 160, 168, { size: 8.5, align: 'center', color: '#ffe8a0' }); U.text('← → 切换世界地图　{act}／{esc} 返回', 160, 181, { size: 8, align: 'center', color: '#c9c9d8' });
  }



  const endEnts = () => [13, 15, 17, 22, 24, 26].map((x, i) => ({ type: 'lampstand', x: x * T + 8, y: 10 * T + 14, n: i, t: 0, dir: 0 })).concat(s('festival') === 2 ? crowd() : []);
  function endLines() {
    const L = [], a = q => s(q) === 2; if (!lamps()) return L; L.push('── 六乡灯会 ──', `点亮的花灯　${lamps()}／6`, '');
    if (a('festival')) L.push('那天晚上，六盏花灯一直亮到天明。', ''); if (a('letter')) L.push('湾婶和老板娘，每个月轮流到对方家吃饭。', '两个人都说，自己的汤比较好喝。', ''); if (a('forge')) L.push('老铁匠去芦湾村看了徒弟的船，', '敲了敲船底，说：“还行。”', ''); if (a('oldpal')) L.push('“老搭档”的招牌，又挂回了弹弓屋的墙上。', ''); if (a('wager')) L.push('两个老人家还在比谁钓的鱼长，', '不过现在，是坐在同一条板凳上比。', ''); if (a('wolf')) L.push('暖泉村的小狼，学会了自己去泡温泉。', ''); if (a('gearpet')) L.push('阿齿每天跟小齿说一百句话。', '小齿回了他一个泡泡。', ''); if (a('drum')) L.push('打雷的晚上，听雷村会多一个小小的鼓声。', ''); if (a('snowman')) L.push('雪人阿白站了一整个冬天，春天也没有融化。', ''); if (a('monsterbook')) L.push('《降妖大师传》说到第三百回，还是场场客满。', '');
    return L;
  }


  const hook = id => { const L = HOOK[id]; return L && K && L.find(h => h.c(F())); };
  let mk = {}, mt = -9;
  G.quests = {
    init(k) { K = k; }, QUEST, LQ, crowd, endEnts, endLines, rescue, burn, hit, use, step, addPup, ground, drawEnt, lightOf, overlay, sky, areaOk, areaDraw, pageStep, pageDraw, s, wager, drumGame, bowlGame, festival, HOOK, GUEST,
    mark(id) { const st = S(); if (!K || !st.p || st.mode !== 'play' || st.dialog || st.fest || !HOOK[id]) return false; if (Math.abs(st.t - mt) > 0.3) { mt = st.t; mk = {}; } if (mk[id] == null) { const h = hook(id); mk[id] = !!(h && h.m) || (id === 'fishkid' && !F().kidFish && !!st.p.basket.catfish); } return mk[id]; },
    talk(id) { const h = hook(id); mt = -9; if (!h) return false; h.run(F()); return true; },
    busy: () => !!game, game: () => game, gameStep(dt, press) { if (game.kind === 'drum') drumStep(dt, press); else bowlStep(dt, press); }, gameDraw(b, U) { if (game.kind === 'drum') drumDraw(b, U); else bowlDraw(b, U); }, stop() { game = null; mini = null; },
    tick(dt) { const st = S(); if (st.match) matchStep(dt); if (st.beam && (st.beam.t += dt) > st.beam.max) st.beam = null; },
    caught(f) { const m = S().match; if (m && f.fish !== 'sandal') { m.me += f.size; m.cnt++; } },
    news() { const L = [['lampBell', '铜铃坊的走马灯转起来了！听说晚上全镇都亮着。'], ['lampPoplar', '有骆驼商队进镇了！小孩子都跑去看，连我都跑去看。'], ['lampSpring', '暖泉村的澡堂开张了，好多人坐驿站的马车去泡汤呢。'], ['lampThunder', '昨天半夜，我好像听到远远的鼓声，是听雷村吗？'], ['lampReed', '芦湾村的船又开来了！今天早上的鱼好新鲜。'], ['lampHub', '广场上的云灯亮了！我小时候好像看过。那时候有六盏吧？']].find(q => s(q[0]) === 2); return L ? [L[1]] : []; }
  };
})();
