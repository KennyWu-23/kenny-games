'use strict';
// Steam 上架資料的唯一原稿：商店頁文案、標籤、成就。改這裡，再跑 node tools/steam_docs.js 更新設定集的「Steam 上架準備」。
//   繁中、英文手寫；簡中由 tools/i18n 的轉換表產生，不要另外寫。
//   成就的 test 是達成條件：f＝存檔的 flags、p＝主角、G＝遊戲。全部都能從現在的存檔判斷，舊存檔讀進來也補得到。
//   檢查：bash tools/checks/q_run.sh q_ach.js r_dom（新存檔一個都不該達成；照條件補齊紀錄後要全部達成）
const boss = (id, map, tw, en, who, whoEn) => ({ id, tw, en, d: `打倒${who}`, de: `Defeat the ${whoEn}`, test: f => !!f['boss_' + map], how: '打倒的當下', icon: ['bosses', who] });
const side = (id, q, tw, en, d, de, icon, more) => Object.assign({ id, tw, en, d, de, test: f => f['s_' + q] === 2, how: '任務完成的當下', icon, side: q }, more);

const ACH = [
  ['主線', [
    boss('ACH_BOSS_01', 'cellar', '竹林開路', 'Out of the Bamboo', '青竹妖', 'Bamboo Fiend'),
    boss('ACH_BOSS_02', 'palace', '水落石出', 'Low Tide', '鯰魚大王', 'Catfish King'),
    boss('ACH_BOSS_03', 'lavacave', '燒不壞的膽子', 'Fireproof', '火鴉王', 'Fire Crow King'),
    boss('ACH_BOSS_04', 'icepalace', '破冰', 'Icebreaker', '霜狼', 'Frost Wolf'),
    boss('ACH_BOSS_05', 'tomb', '將軍請安息', 'At Ease, General', '殭屍將軍', 'Jiangshi General'),
    boss('ACH_BOSS_06', 'sandcity', '小心尾巴', 'Mind the Tail', '沙蠍女王', 'Scorpion Queen'),
    boss('ACH_BOSS_07', 'tower', '鼓聲停了', 'The Drumming Stops', '雷鼓獸', 'Thunder Drummer'),
    boss('ACH_BOSS_08', 'bogcave', '百毒不侵', 'Poison? What Poison?', '蟾蜍王', 'Toad King'),
    boss('ACH_BOSS_09', 'gearworks', '拆解完成', 'Some Disassembly Required', '木甲將軍', 'Wooden General'),
    { id: 'ACH_END_WUKONG', tw: '老孫來也', en: 'Make Way for Wukong', d: '用孫悟空打倒幻天魔君', de: 'Defeat Lord Mirage as Sun Wukong', test: (f, p) => !!f.boss_cloudpalace && p.hero === 0, how: '打倒的當下，看現在是哪位主角', icon: ['heroes', '孫悟空講話時'], hide: 1 },
    { id: 'ACH_END_DRAGON', tw: '雲開見日', en: 'Clear Skies', d: '用小龍女打倒幻天魔君', de: 'Defeat Lord Mirage as Little Dragon', test: (f, p) => !!f.boss_cloudpalace && p.hero === 1, how: '打倒的當下，看現在是哪位主角', icon: ['heroes', '小龍女講話時'], hide: 1 }
  ]],
  ['小鎮和支線', [
    { id: 'ACH_TOWNS', tw: '六鄉走透透', en: 'Six Towns, One Pair of Shoes', d: '走訪全部六座小鎮', de: 'Visit all six towns', test: f => ['hub', 'reedbay', 'drumvil', 'hotspring', 'poplar', 'bellwork'].every(m => f['vis_' + m]), how: '走進第六座小鎮的時候', icon: ['items', '地圖'] },
    side('ACH_LAMP', 'lampHub', '第一盞燈', 'First Light', '替雲來鎮點亮花燈', "Light Yunlai's lantern", ['fix', 'lantern']),
    side('ACH_FESTIVAL', 'festival', '燈會又亮了', 'The Lanterns Return', '點亮六盞花燈，辦成六鄉燈會', 'Light all six lanterns and hold the Lantern Festival', ['npcs', '土地公'], { hide: 1 }),
    { id: 'ACH_QUESTS', tw: '有求必應', en: 'Happy to Help', d: '完成全部 20 個支線任務', de: 'Finish all 20 side quests', test: (f, p, G) => G.quests.QUEST.every(q => q.id === 'skate' || q.id === 'lamb' || G.quests.s(q.id) === 2), how: '最後一個任務完成的當下（滑冰、踩雲另外算）', icon: ['items', '土地公令牌'], stat: 'STAT_QUESTS／20' },
    side('ACH_WOLF', 'wolf', '回家吧，小狼', 'Homeward Pup', '把落單的狼崽帶回暖泉村', 'Bring the lost wolf pup back to Warmspring Village', ['enemies', '雪狼崽']),
    side('ACH_FORGE', 'forge', '最後一爐火', 'One Last Fire', '讓老鐵匠重新開爐，把新槌子送到船匠手上', "Relight the Old Smith's forge and deliver the new hammer", ['items', '兵器淬火']),
    { id: 'ACH_LETTER', tw: '最後一封信', en: 'The Last Letter', d: '幫阿快找到最後一封信的收信人', de: "Find out who Swift's last letter is for", test: f => f.lastmail === 2, how: '收信人讀完信的當下', icon: ['npcs', '破碗爺'], hide: 1 },
    { id: 'ACH_TUNE', tw: '這首曲子叫什麼', en: 'Name That Tune', d: '替胡琴師傅的新曲子取名字', de: "Name the fiddler's new tune", test: f => f.tune != null, how: '選好曲名的當下', icon: ['npcs', '胡琴師傅'] },
    { id: 'ACH_PEARL', tw: '天底下最棒的彈珠', en: 'Best Marble in the World', d: '把「祖傳的夜明珠」交給真正喜歡它的人', de: 'Pass the "heirloom" Glow Pearl to someone who truly loves it', test: f => f.gem === 2, how: '交給他的當下', icon: ['npcs', '寶石商人'] },
    { id: 'ACH_DONATE', tw: '添磚添瓦', en: 'Pillar of the Community', d: '替雲來鎮出錢種花、種荷、掛燈籠、蓋牌坊', de: 'Pay for the flowers, lotuses, lanterns and archway in Yunlai', test: (f, p, G) => G.FIX.every(q => f['fix_' + q.id]), how: '捐完第四項的當下', icon: ['items', '銀兩'] },
    { id: 'ACH_DYE', tw: '五彩雲霞', en: 'Rainbow Cloud', d: '買下五種顏色輪流換的刀光染料', de: 'Buy the slash dye that cycles through five colors', test: f => !!f.dye_rainbow, how: '買下的當下', icon: ['fix', 'dye'] },
    { id: 'ACH_PETS', tw: '摸摸頭', en: 'Good Boy, Good Kitty', d: '把六座小鎮裡肯給摸的動物都摸過一遍（貓要多點耐心）', de: 'Pet every animal in the six towns that will let you (cats need patience)', test: (f, p, G) => { const P = G.folk.PETS, L = {}; for (const m in G.maps) for (const e of G.maps[m].ents || []) if (e.type === 'pet' && P[e.k].pat) L[e.k + (e.i || 0)] = P[e.k].coy ? 3 : 1; const K = Object.keys(L); return K.length > 0 && K.every(k => (f['pat_' + k] || 0) >= L[k]); }, how: '摸到最後一種的當下', icon: ['npcs', '黃狗休息'] }
  ]],
  ['妖怪', [
    { id: 'ACH_BESTIARY_15', tw: '見多識廣', en: 'Field Notes', d: '打倒過 15 種妖怪', de: 'Defeat 15 kinds of monsters', test: (f, p, G) => G.bestiary.filter(([k]) => (f.kills || {})[k]).length >= 15, how: '打倒新種類的當下', icon: ['enemies', '霧鬼'], stat: 'STAT_MONSTER_KINDS／15' },
    { id: 'ACH_BESTIARY_ALL', tw: '降妖大師', en: 'Monster Queller', d: '打倒過全部 54 種妖怪，填滿妖怪圖鑑', de: 'Defeat all 54 kinds of monsters and fill the Bestiary', test: (f, p, G) => G.bestiary.filter(([k]) => (f.kills || {})[k]).length >= G.bestiary.length, how: '打倒新種類的當下', icon: ['enemies', '天狗'], stat: 'STAT_MONSTER_KINDS／54' },
    { id: 'ACH_BOUNTY', tw: '懸賞全領', en: 'Paid in Full', d: '領完告示牌上全部 10 張懸賞', de: 'Collect all 10 bounties on the notice board', test: f => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(i => f['q' + i]), how: '領到最後一張的當下', icon: ['enemies', '沙狐賊'], stat: 'STAT_BOUNTIES／10' },
    { id: 'ACH_DREAM', tw: '夢裡再打一次', en: 'In Your Dreams', d: '在破碗爺的夢裡，打贏全部 10 隻魔王', de: "Defeat all 10 bosses again in the Old Beggar's dreams", test: f => !!f.bowl && Object.keys(f.bowl.best || {}).length >= 10, how: '夢裡打贏第十隻的當下', icon: ['bosses', '幻天魔君'], hide: 1, stat: 'STAT_DREAMS／10' }
  ]],
  ['釣魚和小遊戲', [
    { id: 'ACH_FISH_1', tw: '願者上鉤', en: 'First Bite', d: '釣到第一尾魚', de: 'Catch your first fish', test: f => Object.keys(f.book || {}).length >= 1, how: '釣起來的當下', icon: ['fish', '小鯽魚'] },
    { id: 'ACH_FISH_ALL', tw: '釣魚大師', en: 'Master Angler', d: '釣魚圖鑑 20 種全部釣到', de: 'Catch all 20 entries in the Fish Log', test: (f, p, G) => Object.keys(G.fish).every(k => (f.book || {})[k]), how: '釣到最後一種的當下', icon: ['items', '金魚鉤'], stat: 'STAT_FISH_KINDS／20' },
    side('ACH_WAGER', 'wager', '三十年的賭約', 'A Thirty-Year Wager', '在釣魚比賽贏過蘆灣村的阿爺', 'Out-fish Grandpa in Reedbay Village', ['fish', '金鬚鯰']),
    { id: 'ACH_SLING', tw: '神射手', en: 'Sharpshooter', d: '在彈弓屋的「神射手」難度，一局打中三盞燈籠', de: 'Hit all three lanterns on Sharpshooter at the Slingshot House', test: f => !!(f.slingBest && f.slingBest['\u9ad8\u7d1a']), how: '那一局結束的當下', icon: ['npcs', '彈弓屋老闆'] },
    { id: 'ACH_SKATE', tw: '冰上飛', en: 'Ice Legs', d: '滑冰贏小雪球三次', de: 'Beat Snowball at ice skating three times', test: f => (f.skateWin || 0) >= 3, how: '贏第三次的當下', icon: ['npcs', '小雪球'] },
    { id: 'ACH_LAMB', tw: '踩著雲走', en: 'Cloud Walker', d: '跟著小雲羊踩雲，走完三次', de: "Follow Cloud Lamb's trail of clouds three times", test: f => (f.lambWin || 0) >= 3, how: '走完第三次的當下', icon: ['items', '筋斗雲'] },
    side('ACH_BOWLS', 'bowls', '好眼力', 'Eagle Eye', '猜碗猜到碗攤老闆認輸', 'Win the bowl game until the Bowl Vendor gives up', ['npcs', '碗攤老闆'])
  ]],
  ['收集', [
    { id: 'ACH_PEACH', tw: '蟠桃吃到飽', en: 'All the Peaches', d: '體力上限加到 16 顆心', de: 'Raise your health to 16 hearts', test: (f, p) => p.maxHp >= 32, how: '吃下最後一顆蟠桃的當下', icon: ['items', '蟠桃'] },
    { id: 'ACH_GOURD', tw: '一人四葫蘆', en: 'Four of a Kind', d: '找齊 4 個葫蘆瓶', de: 'Find all 4 Gourd Bottles', test: (f, p) => p.gourds.length >= 4, how: '拿到第四個的當下', icon: ['items', '葫蘆瓶'] }
  ]]
];

const SHORT = {
  tw: '保佑雲來鎮的鎮雲珠被黑雲奪走，碎成九片。選孫悟空或小龍女，走過十個地區，破解十座迷宮，打倒十隻魔王，把天空要回來。累了就去釣魚、打彈弓，或是幫六座小鎮把花燈重新點亮。一款溫暖又好笑的中國神話像素動作冒險。',
  en: 'A black cloud has stolen the Cloud Pearl and broken it into nine shards. Play as Sun Wukong or Little Dragon, solve ten dungeons, face ten bosses and win back the sky. Or go fishing, and help six towns relight their lanterns. A warm, funny pixel adventure from Chinese myth.'
};

const ABOUT = {
  tw: `[h2]天上的黑雲，大半年沒有散過[/h2]
那一夜，黑雲裡伸出一隻手，奪走了保佑雲來鎮的鎮雲珠。珠子碎成九片，被各地的妖怪撿了去。
妖怪越來越兇，路斷了，六座小鎮也不再往來。
這時候，鎮上來了一位陌生的客人。

[h2]選一位主角[/h2]
[list]
[*][b]孫悟空[/b]：揮著金箍棒，衝動、愛逞強，天不怕地不怕。
[*][b]小龍女[/b]：背著一把長劍，沉穩有禮，話不多，劍很快。
[/list]
兩位主角的台詞不一樣，鎮上的人對他們說的話也不一樣。

[h2]十座迷宮，十種機關[/h2]
竹林地窖、河底水府、熔岩窟、冰晶宮……每一座迷宮都有自己的形狀和招牌機關。用火葫蘆點火，用寒冰珠凍出一條路，用照妖鏡照出藏起來的東西。
一共 13 種道具，解謎用得到，打架也用得到。

[h2]十隻魔王，十種打法[/h2]
有的要引牠一頭撞上柱子，有的要等牠的尾巴卡在沙裡，有的要把牠吹熄的燭火一座一座點回來。輸了，可以從魔王房門口馬上再來一次。

[h2]也可以先不要打架[/h2]
[list]
[*]在五個地方釣 20 種魚，填滿釣魚圖鑑
[*]在彈弓屋打燈籠、跟小雪球比滑冰、跟著小雲羊踩雲
[*]認識六座小鎮的 63 位居民，幫他們完成 20 個支線任務
[*]摸摸路邊的狗。貓要摸三次才肯理你
[/list]
六盞花燈都點亮的那天晚上，停辦多年的燈會，會再辦一次。

[h2]其他[/h2]
[list]
[*]54 種妖怪，打倒過就會記進妖怪圖鑑
[*]40 首國樂冒險風格的原創音樂，會跟著白天晚上和戰況變化
[*]支援繁體中文、簡體中文、英文
[*]鍵盤或手把都能玩，鍵盤按鍵可以自己改
[/list]`,
  en: `[h2]The black cloud has not moved in over half a year[/h2]
One night, a hand reached out of a black cloud and seized the Cloud Pearl, the treasure that protects Yunlai Town. It broke into nine shards, and monsters all over the land picked them up.
The monsters grew meaner, the roads were cut off, and the six towns lost touch with one another.
Then a stranger walked into town.

[h2]Choose your hero[/h2]
[list]
[*][b]Sun Wukong[/b] swings a golden staff. He is loud, proud and afraid of nothing.
[*][b]Little Dragon[/b] carries a long sword. She is calm and polite, and very quick with a blade.
[/list]
Each hero has their own lines, and the townsfolk talk to them differently.

[h2]Ten dungeons, each with its own trick[/h2]
The Bamboo Cellar, the Sunken Palace, the Lava Cavern, the Crystal Palace... Every dungeon has its own shape and its own signature mechanism. Light fires with the Fire Gourd, freeze a path with the Frost Pearl, and reveal hidden things with the Demon Mirror.
There are 13 tools in all, as handy in a fight as they are in a puzzle.

[h2]Ten bosses, ten ways to win[/h2]
Bait one headfirst into a pillar. Wait for another to get its tail stuck in the sand. Relight the candles a third keeps blowing out. If you lose, you can try again right from the boss room door.

[h2]Or skip the fighting for a while[/h2]
[list]
[*]Fish in five different places and fill a log of 20 catches
[*]Shoot lanterns at the Slingshot House, race Snowball on the ice, and follow a lamb across the clouds
[*]Meet 63 townsfolk in six towns and finish 20 side quests
[*]Pet the dogs. The cats will ignore you the first two times
[/list]
On the night all six lanterns are lit, a festival nobody has held for years will begin again.

[h2]Also[/h2]
[list]
[*]54 kinds of monsters to meet, beat and record in the Bestiary
[*]40 original tracks inspired by traditional Chinese music, shifting with day, night and battle
[*]Traditional Chinese, Simplified Chinese and English
[*]Play with a keyboard or a controller, with remappable keys
[/list]`
};

// 標籤：前 5 個最重要（決定推薦給誰），實際名稱以後台的標籤精靈為準
const TAGS = [['Action-Adventure', '動作冒險'], ['Pixel Graphics', '像素風格'], ['Exploration', '探索'], ['Mythology', '神話'], ['Puzzle', '解謎'], ['2D', '2D'], ['Top-Down', '俯視'], ['Adventure', '冒險'], ['Action', '動作'], ['Fantasy', '奇幻'], ['Singleplayer', '單人'], ['Cute', '可愛'], ['Funny', '好笑'], ['Colorful', '色彩繽紛'], ['Fishing', '釣魚'], ['Atmospheric', '有氣氛'], ['Story Rich', '劇情豐富'], ['Minigames', '小遊戲'], ['Indie', '獨立製作'], ['Controller', '手把']];

module.exports = { ACH, SHORT, ABOUT, TAGS };
