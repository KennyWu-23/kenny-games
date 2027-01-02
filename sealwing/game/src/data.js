// 戰鬥的數值：人物、特技、道具、敵人。設定集（docs/game_guide.html）也讀這一份，改這裡兩邊一起變
export const F = { idle: 0, run: 12, a: 24, b: 31, hurt: 38, guard: 39, cast: 40, use: 41, win: 42, down: 43 }, DASH = 12, BREATH = 12;       // 戰鬥小人的格子（tools/art/battle.py）；DASH：衝刺一輪幾格、BREATH：待命呼吸一輪幾格
export const CUT = { up: 1, hit: 3, last: 6 };                          // 一刀 7 格：0 起手、1 舉到底、2 半路、3 砍中、4 過去、5 收到底、6 回來
export const STEPS = 24, REST = 49;                                // 地圖小人：走一輪、跑一輪各幾格；第 0 格站著、1～24 走、25～48 跑、49 站著吸氣（tools/art/actors.py 的 N）
export const GAIT = { walk: { at: 1, step: .75 }, run: { at: 1 + STEPS, step: 2.55 } };      // at：從圖集第幾欄開始；step：走一輪（左右各一步）前進多少。照原作：跑一輪約 0.65 秒（原作約 0.7）、跨出將近兩個身高；慢走步子小
export const RUN = 3.9, STROLL = 1.4;                              // 每秒走多遠；原作在地圖上一律用跑的
export const SLOW = 1 / 3, CHAIN = 1.35, STEP = .14;          // 選指令時的快慢；幾秒內接著打中算連擊；每多一下傷害加多少
export const SKILLS = {
  steal: { name: '神偷術', ap: 2, xp: 5, tip: '摸走敵人身上的東西，不會傷到牠' },
  four: { name: '四連擊', ap: 10, xp: 30, tip: '蓄滿力氣，雙刀連斬四下' },
  focus: { name: '聚氣術', ap: 10, xp: 0, self: true, tip: '靜下心聚氣，XP 增加 50' },
  cure: { name: '恢復術', ap: 6, xp: 0, hp: 55, tip: '向治療之神阿德祈禱，恢復一個人 55 點 HP' },
  triple: { name: '三連擊', ap: 10, xp: 30, tip: '一口氣連砍三劍' },
  roar: { name: '大吼', ap: 15, xp: 10, all: true, tip: '大喝一聲，所有敵人的集氣條都被嚇掉一大截' },
  leaf: { name: '樹靈斬', ap: 24, xp: 16, all: true, tip: '樹精靈分給他的力量。樹根纏住所有敵人，再一刀掃過去' },
  volt: { name: '雷靈斬', ap: 22, xp: 20, tip: '閃電精靈分給他的力量。人還沒到，雷就先劈下去了，再補上兩刀' },
  cheer: { name: '鼓舞', ap: 8, xp: 0, ally: true, tip: '替同伴打氣，那個人的 XP 增加 60' },
  rock: { name: '落石', ap: 9, xp: 5, all: true, tip: '讓大地裂開，石塊砸向所有敵人' },
  flames: { name: '火焰攻擊', ap: 20, xp: 8, all: true, tip: '一個敵人一顆火球，同時砸過去' },
  isle: { name: '火焰島', ap: 24, xp: 5, all: true, tip: '把整個戰場變成火海；之後，火的特技威力變成一倍半' },
  slide: { name: '山崩', ap: 20, xp: 8, all: true, tip: '讓半座山垮下來，比落石重得多' },
  rain: { name: '石雨', ap: 30, xp: 10, all: true, tip: '整片天空的石頭一起掉下來。菲奧林最拿手的魔法' },
  soil: { name: '大地島', ap: 22, xp: 5, all: true, tip: '把戰場變成大地的地盤；之後，石頭的特技威力變成一倍半' },
  bog: { name: '沼澤術', ap: 18, xp: 0, all: true, tip: '地面變成爛泥，所有敵人的集氣條都跑得慢四成' },
  rot: { name: '腐蝕術', ap: 14, xp: 0, tip: '敵人的防禦爛掉，之後受的傷多三成半' },
  hide: { name: '隱石術', ap: 16, xp: 0, ally: true, tip: '用石頭把一個人包起來，接下來四次受的傷減半' },
  storm: { name: '暴風火', ap: 36, xp: 12, all: true, tip: '捲起一陣火焰的風暴，把所有敵人都吞進去' },
  hell: { name: '地獄火球', ap: 26, xp: 10, all: true, tip: '頭上升起一圈火球，一顆接一顆砸下去' },
  aid: { name: '援隊術', ap: 25, xp: 0, all: true, heal: 130, tip: '讓所有人恢復 130 點 HP' },
  raise: { name: '回生術', ap: 22, xp: 0, ally: true, up: .4, tip: '把倒下的人叫回來，恢復四成 HP' },
  phoenix: { name: '不死鳥', ap: 40, xp: 30, all: true, tip: '王家代代相傳的火。一隻火鳥從天上飛下來，掃過整個戰場' },
  // 影片 16～19：升到某一級自己學會的（LEARN）
  water: { name: '水性術', ap: 26, xp: 5, all: true, tip: '把整個戰場變成水。火海會熄掉，敵人的火也變弱' },
  haste: { name: '敏捷術', ap: 18, xp: 0, ally: true, tip: '風托著一個人的腳步，這一場集氣條都跑得快三成五' },
  cure2: { name: '大恢復術', ap: 20, xp: 0, hp: 260, tip: '恢復一個人 260 點 HP' },
  aid2: { name: '大援隊術', ap: 52, xp: 0, all: true, heal: 260, tip: '讓所有人恢復 260 點 HP' },
  qi: { name: '劍氣術', ap: 26, xp: 25, all: true, tip: '站在原地揮劍，劍氣貫穿所有敵人' },
  charge: { name: '突擊術', ap: 24, xp: 35, tip: '什麼都不想，整個人撞過去，一劍定輸贏' },
  wall: { name: '火焰牆', ap: 30, xp: 10, all: true, tip: '在敵人腳下豎起一道火牆。接下來三次，牠們一動手就會先被燒' },
  fire: { name: '火球', ap: 7, xp: 5, tip: '凝聚一團火焰砸過去，不用跑到敵人面前' },
};
export const LEARN = { patia: { 34: 'water', 35: 'haste', 36: 'cure2', 38: 'aid2' }, alus: { 35: 'qi' }, doulun: { 36: 'charge' }, claire: { 37: 'wall' } };      // 升到幾級學會什麼（等級是暫定的，影片只看得到學會了）
export const ITEMS = { herb: { name: '甦生草', hp: 400, apUp: 400, cost: 1000, tip: '恢復 400 點 HP 和 400 點 AP。利達賣的花，其實是藥草' }, heal: { name: '恢復劑', hp: 30, cost: 30, tip: '恢復 30 點 HP' }, revive: { name: '甦生藥', up: .5, cost: 500, tip: '讓倒下的人站起來，恢復一半 HP' }, heal2: { name: '高恢復劑', hp: 100, cost: 100, tip: '恢復 100 點 HP' }, magic: { name: '魔法劑', apUp: 50, cost: 70, tip: '恢復 50 點 AP' }, heal3: { name: '超恢復劑', hp: 999, cost: 500, tip: 'HP 全部恢復' }, magic2: { name: '高魔法劑', apUp: 100, cost: 150, tip: '恢復 100 點 AP' }, magic3: { name: '超魔法劑', apUp: 999, cost: 500, tip: 'AP 全部恢復' },
  // 重要的東西：不能用、不能賣
  scroll: { name: '開門的卷軸', key: true, tip: '賢人哈利卡思寫的卷軸，可以打開藍眼要塞的門' }, tkey: { name: '祭台的鑰匙', key: true, tip: '埃思德倫神殿裡找到的鑰匙，上面刻著八樣花紋' }, water0: { name: '水之原石', key: true, tip: '神殿深處的藍色石頭，握久了手會濕。也許該拿去有水的地方' },
  ice: { name: '冰石', key: true, tip: '特利密亞山頂撿到的石頭，放在太陽底下也不會化。馬達里的鐵匠看到，眼睛會發亮' },
  garlic: { name: '趕走巴宜的項鍊', key: true, tip: '大蒜、十字架……貝加路思用巴宜討厭的東西串成的。味道很重' },
  ore: { name: '鐵之原石', key: true, tip: '樹根洞穴的牆裡挖出來的石頭，沉甸甸的。鐵匠應該會喜歡' },
  letter: { name: '院長的信', key: true, tip: '克蕾米歐院長寫給愛利歐思教團的信，要交給馬達里教會的修絲' }, candy: { name: '糖果', key: true, tip: '從小男孩那裡……拿來的糖果。看起來很甜' }, flower: { name: '一朵白花', key: true, tip: '跟利達買的花。派蒂亞說很好看' }, neck: { name: '銀項鍊', key: true, tip: '貴族小姐在路上掉的項鍊，墜子上刻著家徽' }, pass0: { name: '通行證', key: true, tip: '愛利西阿給的通行證。只能讓一個人進去' }, pass: { name: '通行證（兩張）', key: true, tip: '一張是真的，一張是阿菲德畫的。看不出哪張是哪張' }, toy: { name: '裝飾用劍', key: true, tip: '武器店門口的擺飾。金光閃閃，可是砍不了東西' }, specs: { name: '奶奶的眼鏡', key: true, tip: '賽比斯村西斯塔娜奶奶的老花眼鏡' }, shaman: { name: '沙蔓的項鍊', key: true, tip: '賽比斯墓地的沙蔓送的項鍊，串著很舊的骨珠' }, ekey: { name: '地下室的鑰匙', key: true, tip: '先王留下來的鑰匙，可以打開地牢最裡面的門' }, seal11: { name: '里歐的介紹信', key: true, tip: '蓋著聖麗慈家徽的信。拿給迪馬爾的吟遊詩人看，他就會說實話' }, gem: { name: '倫的寶石', key: true, tip: '藍眼要塞的守謎人給的獎品。看起來很普通' } };
// 裝備。slot：武器、頭、身體、披風、腳、飾品；who：誰能用（沒寫就是兩個人都行）。名稱、價錢、數值照原作商店畫面，影片裡沒拍到的不放
export const SLOT = { weapon: '武器', head: '頭', body: '身體', cape: '披風', foot: '腳', neck: '飾品' };
export const EQUIP = {
  kirai: { name: '奇萊之劍', slot: 'weapon', who: 'doulun', atk: 90, def: 10, dex: 10, tip: '獅子騎士團長的劍，劍身上有八樣花紋。別人拿會被詛咒，多倫說他不怕' },
  eyering: { name: '藍眼戒指', slot: 'neck', atk: 12, def: 10, dex: 6, tip: '石頭裡有一隻藍色的眼睛。轉一下手，它好像也跟著看過來' }, oldmail: { name: '要塞的鎧甲', slot: 'body', who: 'doulun alus', def: 62, dex: -8, tip: '幾百年前的騎士留下來的。擦一擦，還是亮的' }, angelr: { name: '營火的護符', slot: 'neck', def: 20, dex: 12, tip: '床底下找到的護符，背面刻著一個小孩的名字' },
  serob: { name: '巫女的祭服', slot: 'body', who: 'patia claire', def: 42, dex: 10, tip: '供奉在神殿裡的白衣，一點灰塵都沒有' }, wingb: { name: '風之靴', slot: 'foot', def: 16, dex: 24, tip: '穿上去，腳步聲會晚一拍才到' }, sagerod: { name: '大地之杖', slot: 'weapon', who: 'patia begg', atk: 78, def: 10, tip: '杖頭的石頭摸起來是溫的，像剛曬過太陽' }, lionh: { name: '獅子頭盔', slot: 'head', who: 'doulun alus', def: 36, tip: '獅子騎士團的頭盔。裡面刻著主人的名字，已經看不清楚了' },
  owlr: { name: '貓頭鷹戒指', slot: 'neck', atk: 8, def: 8, dex: 18, tip: '晚上戴著它，黑的地方也看得清楚一點' }, galeb: { name: '山風披風', slot: 'cape', def: 26, dex: 14, tip: '特利密亞山的牧羊人織的，再大的風也吹不進來' }, icesw: { name: '冰之刀', slot: 'weapon', who: 'doulun alus claire', atk: 82, dex: 12, tip: '用冰石打成的刀。揮過的地方會留下一道白霜' }, voidr: { name: '影魔的角', slot: 'neck', atk: 20, dex: 4, tip: '斷掉的長角，磨成了墜子。摸起來一點溫度都沒有' }, seraph: { name: '天使的祭衣', slot: 'body', who: 'patia claire begg', def: 54, dex: 8, tip: '卡莉蓮恩的宮殿裡收著的白衣。不知道原來是誰的' }, eclip: { name: '日蝕之劍', slot: 'weapon', who: 'doulun alus', atk: 96, def: 6, tip: '劍身全黑，只有劍刃那一條線是亮的' },
  ring80: { name: '湖底的戒指', slot: 'neck', atk: 10, def: 16, dex: 10, tip: '戒面是一滴不會乾的水。下雨以前，會變得涼涼的' }, boot80: { name: '果農的長靴', slot: 'foot', def: 20, dex: 14, tip: '鞋底沾滿了紅土。踩在哪裡都不會滑' }, cape80: { name: '守墓人的披風', slot: 'cape', def: 34, dex: 8, tip: '洗得發白的黑布，口袋裡有一張寫滿名字的紙' }, sword80: { name: '星鐵之劍', slot: 'weapon', who: 'doulun alus claire', atk: 104, dex: 6, tip: '用礦坑最深處挖到的鐵打成的，打它的人沒有出來拿' },
  fionrod: { name: '菲奧林之枴杖', slot: 'weapon', who: 'begg', atk: 60, def: 20, tip: '同一根枴杖，寶石醒過來了。愛利思娜留給繼承者的東西' },
  desword: { name: '迪斯伯特之劍', slot: 'weapon', who: 'doulun', atk: 12, tip: '市民團隊長的佩劍。劍柄上的家徽被人磨掉了' },
  long: { name: '長劍', slot: 'weapon', who: 'doulun alus claire', atk: 10, cost: 150, tip: '哪裡都買得到的好劍' }, scimitar: { name: '彎刀', slot: 'weapon', who: 'doulun alus claire', atk: 15, cost: 300, tip: '刀身彎彎的，揮起來很順手' }, broad: { name: '大刀', slot: 'weapon', who: 'doulun alus claire', atk: 25, cost: 2000, tip: '又寬又沉，砍下去沒什麼擋得住' },
  flamesw: { name: '火焰劍', slot: 'weapon', who: 'doulun alus claire', atk: 60, def: 10, tip: '劍身摸起來是溫的。揮快一點，就會拖出一道火光' }, bloodr: { name: '鮮血之戒', slot: 'neck', def: 12, dex: 3, tip: '鑲著深紅色的石頭。戴上以後，心跳聽得特別清楚' },
  nip: { name: '尼普刀', slot: 'weapon', who: 'doulun alus claire', atk: 50, def: 10, dex: -10, tip: '山頂木屋裡找到的重刀。砍得很深，揮起來很慢' }, hammer: { name: '地獄鎚', slot: 'weapon', who: 'doulun alus', atk: 20, dex: -2, cost: 120, tip: '名字很嚇人，價錢很親切' }, whammer: { name: '戰鎚', slot: 'weapon', who: 'doulun alus', atk: 30, dex: -4, cost: 300, tip: '不會用劍的人也能用' },
  rapier: { name: '王家的細劍', slot: 'weapon', who: 'claire', atk: 14, tip: '密道裡藏著的細劍，劍柄上刻著聖麗慈的紋章' }, pine: { name: '松木戒指', slot: 'neck', atk: 5, def: 5, dex: 5, tip: '用一整塊松木磨出來的戒指，聞起來很香' }, band: { name: '守護戒指', slot: 'neck', def: 4, dex: 4, tip: '內側刻著一行小字：願你平安' }, holy: { name: '聖騎士鎧甲', slot: 'body', who: 'doulun alus', def: 30, dex: -5, cost: 1000, tip: '很久以前的騎士穿的鎧甲。很重，但是很可靠' },
  flowerb: { name: '花郎刀', slot: 'weapon', who: 'doulun alus claire', atk: 55, cost: 5500, tip: '異國的刀，刀身上刻著一朵花' }, axe: { name: '雙刃斧', slot: 'weapon', who: 'doulun alus', atk: 45, dex: -8, cost: 1200, tip: '便宜又夠力，就是重了點' },
  gmail: { name: '鍍金鎧甲', slot: 'body', who: 'doulun alus', def: 45, dex: -10, cost: 4000, tip: '走在太陽底下會刺眼' }, pmail: { name: '白金鎧甲', slot: 'body', who: 'doulun alus', def: 55, dex: -10, cost: 10000, tip: '這才能叫做鎧甲' }, mcape: { name: '魔法披風', slot: 'cape', def: 25, dex: 5, cost: 600, tip: '摸起來暖暖的，好像活著一樣' }, wcape: { name: '大智的披風', slot: 'cape', def: 25, dex: 15, cost: 2000, tip: '賢者們用的披風' }, dcape: { name: '升龍披風', slot: 'cape', def: 35, dex: 15, cost: 3500, tip: '背後繡著一條往上飛的龍' }, hhelm: { name: '聖騎士盔', slot: 'head', def: 25, dex: -5, cost: 2000, tip: '跟聖騎士鎧甲是一套的' }, wboots: { name: '戰靴', slot: 'foot', def: 10, dex: 10, cost: 2000, tip: '鞋底釘了鐵片，跑起來卻很輕' },
  beggar: { name: '貝加路思之枴杖', slot: 'weapon', who: 'begg', atk: 34, tip: '頂端鑲著紫寶石的舊枴杖。跟他同名' }, staff: { name: '橡木拐杖', slot: 'weapon', who: 'patia begg', atk: 8, cost: 120, tip: '敲起來意外地痛' }, rod: { name: '水晶拐杖', slot: 'weapon', who: 'patia begg', atk: 16, cost: 650, tip: '頂端的水晶會微微發光' },
  helm: { name: '鐵盔', slot: 'head', def: 3, cost: 50, tip: '有點重，但總比沒有好' }, gilt: { name: '鍍金盔', slot: 'head', def: 10, cost: 200, tip: '看起來很貴，其實還好' },
  mail: { name: '鐵鎧甲', slot: 'body', who: 'doulun alus', def: 8, cost: 100, tip: '結實耐用' }, mystic: { name: '神秘鎧甲', slot: 'body', who: 'doulun alus', def: 15, dex: -3, cost: 300, tip: '不知道是誰打的，總之很硬' },
  cloak: { name: '布披風', slot: 'cape', def: 5, cost: 50, tip: '擋風擋雨，也擋一點傷' }, hide: { name: '皮披風', slot: 'cape', def: 12, dex: 2, cost: 150, tip: '又輕又韌' }, robe: { name: '神聖祭服', slot: 'body', who: 'patia', def: 20, dex: 5, cost: 300, tip: '修女們親手縫的，穿起來很暖' },
  platina: { name: '白金盔', slot: 'head', def: 15, cost: 400, tip: '擦得發亮，戴起來意外地輕' }, saber: { name: '戰刀', slot: 'weapon', who: 'doulun alus claire', atk: 45, cost: 4000, tip: '騎兵用的長刀，一刀就能分出勝負' }, scepter: { name: '精靈權杖', slot: 'weapon', who: 'patia begg', atk: 30, cost: 2200, tip: '木頭裡面流著微微的光。派蒂亞說它會唱歌' },
  robe2: { name: '院長的祭服', slot: 'body', who: 'patia claire', def: 26, dex: 6, tip: '收在地窖箱子裡的舊祭服，領口繡著阿德的記號' }, boots2: { name: '地下人的軟靴', slot: 'foot', def: 5, dex: 12, tip: '踩在水裡也幾乎沒有聲音' }, boots: { name: '牛皮鞋', slot: 'foot', def: 2, dex: 5, cost: 50, tip: '好走的鞋子' }, swift: { name: '神秘靴', slot: 'foot', def: 6, dex: 5, cost: 100, tip: '腳步會變輕' }, sagering: { name: '書庫的戒指', slot: 'neck', def: 10, dex: 8, tip: '夾在一本舊書裡的戒指。戴上以後，字看得特別清楚' }, darkr: { name: '暗黑之戒', slot: 'neck', atk: 10, def: 6, tip: '黑色的石頭裡，好像有什麼東西在看著你' }, skull: { name: '骷髏項鍊', slot: 'neck', def: 5, cost: 1500, tip: '有點可怕，但據說可以避邪' },
};
export const stat = (d, k) => (d[k] || 0) + Object.values(d.eq || {}).reduce((n, e) => n + (EQUIP[e]?.[k] || 0), 0);
export const armor = d => 40 / (40 + stat(d, 'def'));               // 防禦越高、受的傷越小：40 點剛好一半
export const quick = d => d.spd * (1 + stat(d, 'dex') * .012);      // 敏捷：集氣條跑得快一點
export const newParty = () => ({ money: 0, bag: { heal: 0, revive: 0, heal2: 0, magic: 0 }, gear: [], list: [
  { id: 'patia', name: '派蒂亞', lv: 4, exp: 0, hp: 35, hpMax: 35, ap: 20, apMax: 20, xp: 0, atk: 20, hits: 1, spd: .205, skills: ['steal'], eq: {} },
  { id: 'doulun', name: '多倫', lv: 4, exp: 0, hp: 63, hpMax: 63, ap: 18, apMax: 18, xp: 0, atk: 13, hits: 2, spd: .178, skills: ['four', 'focus'], eq: {} },
], bench: [
  { id: 'alus', name: '阿路思', lv: 4, exp: 0, hp: 56, hpMax: 56, ap: 16, apMax: 16, xp: 0, atk: 19, def: 6, hits: 1, spd: .185, skills: ['triple', 'roar'], eq: {} },
  { id: 'claire', name: '克蕾亞', lv: 4, exp: 0, hp: 44, hpMax: 44, ap: 26, apMax: 26, xp: 0, atk: 16, hits: 1, spd: .195, skills: ['fire', 'cheer'], eq: {} },
  { id: 'begg', name: '貝加路思', lv: 4, exp: 0, hp: 40, hpMax: 40, ap: 40, apMax: 40, xp: 0, atk: 12, hits: 1, spd: .15, skills: ['rock'], eq: {} },
] });
export const need = lv => Math.floor(49 * 1.5 ** (lv - 4));          // 升下一級要的經驗值，跟原作一樣：49、73、110……
// 升一級加多少（戰鬥中升級、從中間的段落開始都用這個）
export const grow = d => { d.lv++; const k = LEARN[d.id]?.[d.lv]; if (k && !d.skills.includes(k)) { d.skills.push(k); (d.fresh ||= []).push(k); } d.hpMax += 10; d.apMax += 5; d.ap += 5; d.atk += d.hits > 1 ? 2 : 3; };
// 怪物（tools/art/beast.py 產的圖）：一格 176×128、一排 8 格，每一排一個動作，都面向右邊。[第幾排, 一秒幾格, 從第幾格, 到第幾格, 播完接什麼（沒寫＝停在最後一格）, 一直循環]
export const BW = 176, BH = 128, ACTS = { idle: [0, 7, 0, 7, 'idle', true], walk: [1, 11, 0, 7, 'walk', true], wind: [2, 18, 0, 7], strike: [3, 22, 0, 3], back: [3, 13, 4, 7, 'idle'], hurt: [4, 17, 0, 7, 'idle'], fall: [5, 14, 0, 7], rise: [5, 8, 7, 0, 'idle'] };
export const FOES = {
  big: { name: '大巴宜', size: 1, hp: 150, atk: [3, 5], spd: .125, exp: 30, money: 20, loot: 0 },
  blue: { name: '青巴宜', size: .60, tint: 0x9db4ff, hp: 30, atk: [4, 6], spd: .105, exp: 10, money: 10, loot: .25 },
  gold: { name: '黃巴宜', size: .60, tint: 0xffd66e, hp: 38, atk: [5, 8], spd: .125, exp: 12, money: 11, loot: .35 },
  red: { name: '紅巴宜', size: .64, tint: 0xff8f7a, hp: 46, atk: [7, 10], spd: .14, exp: 14, money: 12, loot: .4 },
  // 西倫森林：pic 用哪張圖、tall 多高、wide 多寬；crawl：貼著地面衝過來，不用跳的；walk：用兩隻腳走過來（其他的用跳的）。名字和數值是暫定的（影片裡沒有顯示怪物的名字）
  cap: { name: '斑傘菇', pic: 'mcap', size: 1, tall: 1.0, wide: .62, hp: 52, atk: [6, 9], spd: .125, exp: 15, money: 14, loot: .4 },
  bird: { name: '長嘴鳥', pic: 'mbird', size: 1, tall: .85, wide: .55, hp: 36, atk: [5, 7], spd: .17, exp: 13, money: 13, loot: .25 },
  worm: { name: '藍紋毛蟲', pic: 'mworm', size: 1, tall: .6, wide: .8, crawl: true, hp: 66, atk: [7, 10], spd: .10, exp: 16, money: 15, loot: .3 },
  beetle: { name: '白天牛', pic: 'mbeet', size: 1, tall: .95, wide: .95, crawl: true, hp: 150, atk: [20, 28], spd: .14, exp: 60, money: 50, loot: .6 },
  // 人：man 是用誰的圖（跟我方同一套動作），hits 一次砍幾下
  mil: { name: '市民團員', man: 'mil', hp: 52, atk: [7, 10], spd: .095, exp: 20, money: 18, loot: .4 }, mil2: { name: '市民團員', man: 'mil2', hp: 48, atk: [6, 9], spd: .11, exp: 20, money: 18, loot: .4 },
  mil3: { name: '市民團員', man: 'mil3', hp: 50, atk: [6, 10], spd: .10, exp: 20, money: 18, loot: .4 },
  des: { name: '迪斯伯特', man: 'des', hp: 130, atk: [7, 9], hits: 2, spd: .10, exp: 60, money: 60, loot: 0, glow: 0xffe9b0 },
  // 回到市民團那次：老朋友們
  zhen: { name: '阿真', man: 'mil2', hp: 250, atk: [14, 20], spd: .125, exp: 130, money: 0, loot: 0 }, fei: { name: '菲莉', man: 'mil', hp: 170, atk: [12, 17], spd: .13, exp: 90, money: 0, loot: 0 }, sun: { name: '孫', man: 'mil3', hp: 180, atk: [13, 18], spd: .115, exp: 90, money: 0, loot: 0 },
  // 皇宮和地下水道
  knight: { name: '騎士', man: 'knight', hp: 120, atk: [11, 16], spd: .095, exp: 160, money: 70, loot: .35, glow: 0xffe0a0 }, jel: { name: '捷萊特', man: 'jel', hp: 460, atk: [15, 21], hits: 2, spd: .15, exp: 1200, money: 200, loot: 0, arc: 2.8, glow: 0xa8e060 },
  und1: { name: '地下人', man: 'mil3', hp: 130, atk: [12, 17], spd: .11, exp: 140, money: 50, loot: .3 },
  pincer: { name: '黃天牛', pic: 'mbeet', size: 1, tall: .95, wide: .95, tint: 0xffe07a, crawl: true, hp: 150, atk: [18, 25], spd: .13, exp: 170, money: 50, loot: .3 },
  shrimp: { name: '水溝蝦', pic: 'mshrimp', size: 1, tall: .5, wide: .9, crawl: true, hp: 110, atk: [12, 17], spd: .12, exp: 130, money: 50, loot: .3 }, leaf: { name: '枯葉蟲', pic: 'mleaf', size: 1, tall: .55, wide: .8, crawl: true, hp: 90, atk: [14, 19], spd: .14, exp: 120, money: 50, loot: .3 },
  // 賽比斯附近和波移富士山（影片 8、9）。名字和數值是暫定的
  moth: { name: '灰白蛾', pic: 'mmoth', size: 1.1, tall: 1.0, wide: .7, hp: 150, atk: [19, 26], spd: .16, exp: 420, money: 60, loot: .3 }, mant: { name: '大螳螂', pic: 'mmant', walk: true, size: 1.55, tall: 1.35, wide: .8, hp: 270, atk: [27, 36], spd: .13, exp: 780, money: 160, loot: .5 },
  gob: { name: '綠妖精兵', pic: 'mgob', walk: true, size: 1.45, tall: 1.45, wide: .6, hp: 210, atk: [24, 32], spd: .12, exp: 640, money: 120, loot: .45 }, rab: { name: '兔耳怪', pic: 'mrab', size: .95, tall: .95, wide: .5, hp: 130, atk: [18, 25], spd: .18, exp: 380, money: 60, loot: .35 },
  brute: { name: '金色巨漢', pic: 'mbrute', walk: true, size: 1.9, tall: 1.8, wide: 1.0, hp: 420, atk: [34, 44], spd: .085, exp: 1200, money: 250, loot: .5 }, garg: { name: '石頭怪', pic: 'mgarg', walk: true, size: 1.7, tall: 1.65, wide: .9, hp: 380, atk: [30, 40], spd: .09, exp: 1100, money: 220, loot: .5 }, rat: { name: '鼠人', pic: 'mrat', walk: true, size: 1.35, tall: 1.3, wide: .7, hp: 230, atk: [25, 33], spd: .14, exp: 700, money: 130, loot: .4 },
  // 影片 9：水晶洞的守衛（打倒會再站起來）、佩莉亞（magic：用魔法，不會跑過來）
  guard9: { name: '水晶守衛', pic: 'mguard', size: 1.8, tall: 1.75, wide: .8, crawl: true, hp: 2600, atk: [34, 44], spd: .16, exp: 900, money: 0, loot: 0 }, guard10: { name: '水晶守衛', pic: 'mguard', size: 1.8, tall: 1.75, wide: .8, crawl: true, hp: 2300, atk: [36, 46], spd: .18, exp: 5200, money: 400, loot: .5 },
  pelia: { name: '佩莉亞', pic: 'mwitch', size: 1.5, tall: 1.75, wide: .8, magic: true, hp: 3000, atk: [32, 42], spd: .17, exp: 9000, money: 300, loot: 1, glow: 0xc8b8ff },
  sala: { name: '沙拉曼德', pic: 'msala', size: 1.0, tall: .95, wide: .7, crawl: true, hp: 300, atk: [30, 40], spd: .15, exp: 900, money: 0, loot: 0 },
  bk: { name: '黑騎士', man: 'bk', hp: 200, atk: [25, 32], spd: .10, exp: 420, money: 40, loot: .3, arc: 2.8, glow: 0xc0c8ff }, kris: { name: '克里斯', man: 'kris', hp: 9999, atk: [64, 80], hits: 2, spd: .22, exp: 0, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a },
  // 影片 11：首都被攻擊。toss：有時候會站在原地丟火球；ember：用火的魔法
  imp: { name: '金角怪', pic: 'mgold', walk: true, toss: true, size: 1.25, tall: 1.25, wide: .6, hp: 260, atk: [27, 36], spd: .14, exp: 1100, money: 130, loot: .4 }, impb: { name: '金角頭目', pic: 'mgold', walk: true, toss: true, size: 1.75, tall: 1.75, wide: .8, tint: 0xffc0a0, hp: 2200, atk: [40, 52], spd: .15, exp: 4200, money: 500, loot: 1 },
  kris11: { name: '克里斯', man: 'kris', hp: 2600, atk: [42, 54], hits: 2, spd: .16, exp: 9000, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a },
  ibote: { name: '宜波特', pic: 'mfire', magic: true, ember: true, size: 2.0, tall: 1.9, wide: .7, hp: 1100, atk: [32, 42], spd: .15, exp: 6000, money: 0, loot: 0 },
  // 影片 12：封印裡的灰龍人和影子、雷物克樹林的幻蟲、賢人養的威斯波
  drak: { name: '灰龍人', pic: 'mgarg', walk: true, toss: true, size: 1.7, tall: 1.65, wide: .9, tint: 0xb8bcd4, hp: 430, atk: [33, 43], spd: .10, exp: 1400, money: 180, loot: .4 }, shade: { name: '影子', pic: 'mshade', walk: true, size: 1.45, tall: 1.35, wide: .7, hp: 330, atk: [31, 41], spd: .16, exp: 1300, money: 120, loot: .35 },
  coco: { name: '阿米馬伊特的幻蟲', pic: 'mcoco', magic: true, size: 2.5, tall: 1.7, wide: 1.5, hp: 4600, atk: [40, 52], spd: .13, exp: 9000, money: 800, loot: 1, glow: 0xffd060 }, worm40: { name: '金紋毛蟲', pic: 'mworm', size: 1.15, tall: .7, wide: .85, tint: 0xffe08a, crawl: true, hp: 320, atk: [30, 40], spd: .13, exp: 1200, money: 120, loot: .4 },
  isol: { name: '移索德', pic: 'misol', magic: true, water: true, size: 2.7, tall: 2.3, wide: 1.1, hp: 5600, atk: [42, 54], spd: .14, exp: 12000, money: 0, loot: 1, glow: 0xa8d8ff }, mare: { name: '惡夢', pic: 'mshade', walk: true, size: 2.0, tall: 1.8, wide: .9, tint: 0xb8a0e8, hp: 900, atk: [30, 40], spd: .13, exp: 3200, money: 0, loot: .6 }, mare2: { name: '惡夢', pic: 'mshade', walk: true, size: 2.3, tall: 2.0, wide: 1.0, tint: 0xe08890, hp: 1700, atk: [36, 47], spd: .14, exp: 5200, money: 0, loot: 1 },
  kris50: { name: '克里斯', man: 'kris', hp: 3200, atk: [44, 56], hits: 2, spd: .165, exp: 11000, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a }, kris50b: { name: '克里斯', man: 'kris', hp: 950, atk: [25, 33], hits: 2, spd: .13, exp: 0, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a }, wing: { name: '黑甲翼人', pic: 'mwing', walk: true, size: 1.8, tall: 1.7, wide: .9, hp: 760, atk: [40, 52], spd: .14, exp: 2600, money: 240, loot: .5 },
  jack: { name: '紅兔木偶', pic: 'mjack', walk: true, size: 1.7, tall: 1.6, wide: .8, hp: 620, atk: [38, 49], spd: .17, exp: 2200, money: 220, loot: .5 }, wood: { name: '大威斯波', pic: 'mape', walk: true, size: 1.5, tall: 1.4, wide: .8, tint: 0xb8c890, hp: 700, atk: [36, 46], spd: .12, exp: 2100, money: 200, loot: .5 },
  quad: { name: '土魔', pic: 'mquad', walk: true, size: 1.35, tall: 1.2, wide: .8, hp: 300, atk: [30, 40], spd: .14, exp: 900, money: 90, loot: .3 }, cultb: { name: '法莉亞信徒', pic: 'mcultb', walk: true, size: 1.75, tall: 1.72, wide: .6, hp: 470, atk: [36, 47], spd: .155, exp: 1700, money: 210, loot: .4 },
  // 影片 16～19：藍眼要塞、羅德索移、埃思德倫。fiery：在火海裡打得更痛，在水裡變弱；sleep：會讓人睡著
  mant2: { name: '要塞螳螂', pic: 'mmant', walk: true, size: 1.75, tall: 1.5, wide: .9, tint: 0xd8ffb0, hp: 620, atk: [40, 52], spd: .15, exp: 2100, money: 210, loot: .4 }, wyv: { name: '黃鱗飛龍', pic: 'mwyv', walk: true, toss: true, size: 1.75, tall: 1.55, wide: 1.0, hp: 720, atk: [42, 54], spd: .14, exp: 2500, money: 260, loot: .45 },
  redb: { name: '小紅巴宜', size: .8, tint: 0xff8f7a, hp: 420, atk: [34, 44], spd: .17, exp: 1500, money: 120, loot: .5 },
  des55: { name: '迪斯伯特', man: 'des', fiery: true, hp: 2900, atk: [44, 57], hits: 2, spd: .15, exp: 9000, money: 0, loot: 0, arc: 3, glow: 0xffb060 }, des56: { name: '迪斯伯特', man: 'des', fiery: true, hp: 2700, atk: [42, 54], hits: 2, spd: .15, exp: 9000, money: 0, loot: 0, arc: 3, glow: 0xffb060 },
  pelia54: { name: '佩莉亞', pic: 'mwitch', size: 1.5, tall: 1.75, wide: .8, magic: true, sleep: true, hp: 5200, atk: [42, 54], spd: .16, exp: 11000, money: 0, loot: 0, glow: 0xc8b8ff },
  pelia57: { name: '佩莉亞', pic: 'mwitch', size: 1.5, tall: 1.75, wide: .8, magic: true, sleep: true, hp: 1150, atk: [30, 39], spd: .13, exp: 9000, money: 0, loot: 0, glow: 0xc8b8ff }, pelia58: { name: '佩莉亞', pic: 'mwitch', size: 1.5, tall: 1.75, wide: .8, magic: true, sleep: true, hp: 6800, atk: [53, 67], spd: .17, exp: 14000, money: 0, loot: 1, glow: 0xc8b8ff },
  hasi: { name: '哈西德', pic: 'misol', magic: true, water: true, size: 2.5, tall: 2.15, wide: 1.0, tint: 0xfff0d0, hp: 1350, atk: [36, 46], spd: .13, exp: 9000, money: 0, loot: 0, glow: 0xffe8b0 },
  blade: { name: '空心的鎧甲', pic: 'mblade', walk: true, size: 1.85, tall: 1.8, wide: .8, hp: 860, atk: [46, 60], spd: .12, exp: 3000, money: 300, loot: .4 }, mist: { name: '戰場的影子', pic: 'mshade', walk: true, size: 1.5, tall: 1.4, wide: .7, tint: 0xffa890, hp: 520, atk: [38, 49], spd: .17, exp: 1900, money: 130, loot: .35 },
  bat: { name: '蝙蝠怪', pic: 'mbat', walk: true, size: 1.75, tall: 1.5, wide: .95, hp: 680, atk: [42, 54], spd: .16, exp: 2500, money: 240, loot: .4 }, bone: { name: '枯木殭屍', pic: 'mbone', walk: true, size: 1.65, tall: 1.55, wide: .75, hp: 900, atk: [45, 58], spd: .11, exp: 2900, money: 260, loot: .4 }, imp2: { name: '金角怪', pic: 'mgold', walk: true, toss: true, size: 1.4, tall: 1.4, wide: .65, hp: 700, atk: [43, 55], spd: .15, exp: 2600, money: 260, loot: .4 }, mist2: { name: '影子', pic: 'mshade', walk: true, size: 1.55, tall: 1.45, wide: .7, hp: 640, atk: [41, 53], spd: .17, exp: 2300, money: 180, loot: .35 },
  isol61: { name: '移索德', pic: 'misol', magic: true, water: true, sleep: true, size: 2.7, tall: 2.3, wide: 1.1, hp: 8000, atk: [56, 72], spd: .165, exp: 16000, money: 0, loot: 1, glow: 0xa8d8ff },
  flam: { name: '起火的影子', pic: 'mbat', walk: true, size: 1.5, tall: 1.3, wide: .8, tint: 0xff9a7a, hp: 260, atk: [27, 35], spd: .12, exp: 1500, money: 280, loot: 0 }, flamw: { name: '黃鱗飛龍', pic: 'mwyv', walk: true, size: 1.5, tall: 1.3, wide: .85, tint: 0xffb080, hp: 300, atk: [29, 38], spd: .11, exp: 1700, money: 300, loot: 0 },
  void1: { name: '長角的影魔', pic: 'mvoid', walk: true, size: 1.75, tall: 1.75, wide: .7, hp: 980, atk: [49, 63], spd: .15, exp: 3300, money: 320, loot: .4 }, void2: { name: '紅角影魔', pic: 'mvoid', walk: true, toss: true, size: 1.6, tall: 1.6, wide: .65, tint: 0xffa08c, hp: 860, atk: [47, 60], spd: .17, exp: 3400, money: 330, loot: .4 }, void3: { name: '次元守衛', pic: 'mvoid', walk: true, size: 2.05, tall: 2.05, wide: .8, tint: 0xa8b8ff, hp: 1350, atk: [54, 70], spd: .11, exp: 4200, money: 420, loot: .5 },
  kris65: { name: '克里斯', man: 'kris', hp: 2300, atk: [40, 51], hits: 2, spd: .15, exp: 15000, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a }, teri67: { name: '堤利安', man: 'des', hp: 1000, atk: [30, 38], hits: 2, spd: .115, exp: 9000, money: 0, loot: 0, arc: 3.2, glow: 0xffd090 },
  golem: { name: '礦石怪', pic: 'mgarg', walk: true, size: 1.85, tall: 1.8, wide: 1.0, tint: 0xc8a890, hp: 1050, atk: [48, 62], spd: .105, exp: 3300, money: 340, loot: .45 }, mole: { name: '礦坑鼠人', pic: 'mrat', walk: true, toss: true, size: 1.4, tall: 1.35, wide: .7, tint: 0xd8c0a8, hp: 620, atk: [42, 54], spd: .17, exp: 2300, money: 260, loot: .4 },
  kalz: { name: '卡莉蓮恩', pic: 'mkalx', magic: true, sleep: true, doom: true, size: 2.7, tall: 2.9, wide: 1.2, hp: 10400, atk: [62, 78], spd: .16, exp: 20000, money: 0, loot: 0, glow: 0xa8c0ff }, kalzf: { name: '卡莉蓮恩', pic: 'mkalx', magic: true, sleep: true, doom: true, size: 2.7, tall: 2.9, wide: 1.2, tint: 0xffe0d4, hp: 11800, atk: [68, 86], spd: .175, exp: 30000, money: 0, loot: 0, glow: 0xff9060 },
  kalx: { name: '卡莉蓮恩', pic: 'mkalx', magic: true, sleep: true, doom: true, size: 2.7, tall: 2.9, wide: 1.2, hp: 14500, atk: [58, 74], spd: .155, exp: 30000, money: 0, loot: 0, glow: 0xd0e0ff },
  kalb: { name: '卡莉蓮恩', pic: 'mkal', tint: 0x9aa4ff, magic: true, sleep: true, size: 1.75, tall: 2.0, wide: .9, hp: 1500, atk: [37, 47], spd: .135, exp: 12000, money: 0, loot: 0, glow: 0xd0c0ff },
  teri: { name: '堤利安', man: 'des', fiery: true, hp: 8200, atk: [58, 74], hits: 2, spd: .20, exp: 18000, money: 0, loot: 0, arc: 3.2, glow: 0xffb060 }, teri2: { name: '堤利安', man: 'des', fiery: true, hp: 1500, atk: [31, 40], hits: 2, spd: .13, exp: 12000, money: 0, loot: 0, arc: 3.2, glow: 0xffb060 },
  shrimp2: { name: '白殼蝦', pic: 'mshrimpw', size: 1.15, tall: .58, wide: 1, crawl: true, hp: 480, atk: [38, 49], spd: .16, exp: 1800, money: 140, loot: .35 }, gob2: { name: '綠妖精兵', pic: 'mgob', walk: true, size: 1.5, tall: 1.5, wide: .6, hp: 720, atk: [42, 54], spd: .15, exp: 2500, money: 240, loot: .45 },
  ape: { name: '威斯波', pic: 'mape', walk: true, toss: true, size: 1.45, tall: 1.4, wide: .7, hp: 460, atk: [34, 45], spd: .15, exp: 1600, money: 160, loot: .4 }, apeb: { name: '大威斯波', pic: 'mape', walk: true, toss: true, size: 2.1, tall: 2.0, wide: .95, tint: 0xffc8a0, hp: 2600, atk: [42, 55], spd: .15, exp: 5200, money: 600, loot: 1 },
  sun11: { name: '孫', man: 'mil3', hp: 620, atk: [28, 37], spd: .115, exp: 1800, money: 0, loot: 0 }, fei11: { name: '菲莉', man: 'mil', hp: 560, atk: [26, 35], spd: .13, exp: 1800, money: 0, loot: 0 }, zhen11: { name: '阿真', man: 'mil2', hp: 760, atk: [30, 40], spd: .125, exp: 2200, money: 0, loot: 0 }, mil11: { name: '市民團員', man: 'mil', hp: 220, atk: [20, 28], spd: .095, exp: 600, money: 60, loot: .2 }, mil12: { name: '市民團員', man: 'mil2', hp: 220, atk: [20, 28], spd: .10, exp: 600, money: 60, loot: .2 },
};
export const CROWD = 'priest nun monk abbot raya suesa mage evan smith witch wife maid lida elicia rosa girl man elder keeper painter maris clerk guard boy kid sina aubon oden und1 und2 old buck hyumi clown lina jessica gari serin begg ding granny gyp gypw shaman frans simi tail oben anni isol hasi rio max emil hali joan josen aino rad mayor tomas leiyin dryad teri qilai olive spark clara fion zeal hukma eli elik clem earf arch quen pgown iren jeik digg wido olde'.split(' ');      // 居民，順序是 FOLK 的編號；設定集也照這個順序
