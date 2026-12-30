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
  fire: { name: '火球', ap: 7, xp: 5, tip: '凝聚一團火焰砸過去，不用跑到敵人面前' },
};
export const ITEMS = { heal: { name: '恢復劑', hp: 30, cost: 30, tip: '恢復 30 點 HP' }, revive: { name: '甦生藥', up: .5, cost: 500, tip: '讓倒下的人站起來，恢復一半 HP' }, heal2: { name: '高恢復劑', hp: 100, cost: 100, tip: '恢復 100 點 HP' }, magic: { name: '魔法劑', apUp: 50, cost: 70, tip: '恢復 50 點 AP' },
  // 重要的東西：不能用、不能賣
  letter: { name: '院長的信', key: true, tip: '克蕾米歐院長寫給愛利歐思教團的信，要交給馬達里教會的修絲' }, candy: { name: '糖果', key: true, tip: '從小男孩那裡……拿來的糖果。看起來很甜' }, flower: { name: '一朵白花', key: true, tip: '跟利達買的花。派蒂亞說很好看' }, neck: { name: '銀項鍊', key: true, tip: '貴族小姐在路上掉的項鍊，墜子上刻著家徽' }, pass0: { name: '通行證', key: true, tip: '愛利西阿給的通行證。只能讓一個人進去' }, pass: { name: '通行證（兩張）', key: true, tip: '一張是真的，一張是阿菲德畫的。看不出哪張是哪張' } };
// 裝備。slot：武器、頭、身體、披風、腳、飾品；who：誰能用（沒寫就是兩個人都行）。名稱、價錢、數值照原作商店畫面，影片裡沒拍到的不放
export const SLOT = { weapon: '武器', head: '頭', body: '身體', cape: '披風', foot: '腳', neck: '飾品' };
export const EQUIP = {
  desword: { name: '迪斯伯特之劍', slot: 'weapon', who: 'doulun', atk: 12, tip: '市民團隊長的佩劍。劍柄上的家徽被人磨掉了' },
  long: { name: '長劍', slot: 'weapon', who: 'doulun', atk: 10, cost: 150, tip: '哪裡都買得到的好劍' }, scimitar: { name: '彎刀', slot: 'weapon', who: 'doulun', atk: 15, cost: 300, tip: '刀身彎彎的，揮起來很順手' }, broad: { name: '大刀', slot: 'weapon', who: 'doulun', atk: 25, cost: 2000, tip: '又寬又沉，砍下去沒什麼擋得住' },
  staff: { name: '橡木拐杖', slot: 'weapon', who: 'patia', atk: 8, cost: 120, tip: '敲起來意外地痛' }, rod: { name: '水晶拐杖', slot: 'weapon', who: 'patia', atk: 16, cost: 650, tip: '頂端的水晶會微微發光' },
  helm: { name: '鐵盔', slot: 'head', def: 3, cost: 50, tip: '有點重，但總比沒有好' }, gilt: { name: '鍍金盔', slot: 'head', def: 10, cost: 200, tip: '看起來很貴，其實還好' },
  mail: { name: '鐵鎧甲', slot: 'body', who: 'doulun', def: 8, cost: 100, tip: '結實耐用' }, mystic: { name: '神秘鎧甲', slot: 'body', who: 'doulun', def: 15, dex: -3, cost: 300, tip: '不知道是誰打的，總之很硬' },
  cloak: { name: '布披風', slot: 'cape', def: 5, cost: 50, tip: '擋風擋雨，也擋一點傷' }, hide: { name: '皮披風', slot: 'cape', def: 12, dex: 2, cost: 150, tip: '又輕又韌' }, robe: { name: '神聖祭服', slot: 'body', who: 'patia', def: 20, dex: 5, cost: 300, tip: '修女們親手縫的，穿起來很暖' },
  boots: { name: '牛皮鞋', slot: 'foot', def: 2, dex: 5, cost: 50, tip: '好走的鞋子' }, swift: { name: '神秘靴', slot: 'foot', def: 6, dex: 5, cost: 100, tip: '腳步會變輕' }, skull: { name: '骷髏項鍊', slot: 'neck', def: 5, cost: 1500, tip: '有點可怕，但據說可以避邪' },
};
export const stat = (d, k) => (d[k] || 0) + Object.values(d.eq || {}).reduce((n, e) => n + (EQUIP[e]?.[k] || 0), 0);
export const armor = d => 40 / (40 + stat(d, 'def'));               // 防禦越高、受的傷越小：40 點剛好一半
export const quick = d => d.spd * (1 + stat(d, 'dex') * .012);      // 敏捷：集氣條跑得快一點
export const newParty = () => ({ money: 0, bag: { heal: 0, revive: 0, heal2: 0, magic: 0 }, gear: [], list: [
  { id: 'patia', name: '派蒂亞', lv: 4, exp: 0, hp: 35, hpMax: 35, ap: 20, apMax: 20, xp: 0, atk: 20, hits: 1, spd: .205, skills: ['steal'], eq: {} },
  { id: 'doulun', name: '多倫', lv: 4, exp: 0, hp: 63, hpMax: 63, ap: 18, apMax: 18, xp: 0, atk: 13, hits: 2, spd: .178, skills: ['four', 'focus'], eq: {} },
] });
export const need = lv => Math.floor(49 * 1.5 ** (lv - 4));          // 升下一級要的經驗值，跟原作一樣：49、73、110……
// 升一級加多少（戰鬥中升級、從中間的段落開始都用這個）
export const grow = d => { d.lv++; d.hpMax += 10; d.apMax += 5; d.ap += 5; d.atk += d.hits > 1 ? 2 : 3; };
export const FOES = {
  big: { name: '大巴宜', size: 1, hp: 150, atk: [3, 5], spd: .125, exp: 30, money: 20, loot: 0 },
  blue: { name: '青巴宜', size: .60, tint: 0x9db4ff, hp: 30, atk: [4, 6], spd: .105, exp: 10, money: 10, loot: .25 },
  gold: { name: '黃巴宜', size: .60, tint: 0xffd66e, hp: 38, atk: [5, 8], spd: .125, exp: 12, money: 11, loot: .35 },
  red: { name: '紅巴宜', size: .64, tint: 0xff8f7a, hp: 46, atk: [7, 10], spd: .14, exp: 14, money: 12, loot: .4 },
  // 西倫森林：pic 用哪張圖、cols 幾格、tall 多高、wide 多寬；crawl：貼著地面衝過來，不用跳的。名字和數值是暫定的（影片裡沒有顯示怪物的名字）
  cap: { name: '斑傘菇', pic: 'mcap', cols: 3, size: 1, tall: 1.0, wide: .62, hp: 52, atk: [6, 9], spd: .125, exp: 15, money: 14, loot: .4 },
  bird: { name: '長嘴鳥', pic: 'mbird', cols: 3, size: 1, tall: .85, wide: .55, hp: 36, atk: [5, 7], spd: .17, exp: 13, money: 13, loot: .25 },
  worm: { name: '藍紋毛蟲', pic: 'mworm', cols: 3, size: 1, tall: .6, wide: .8, crawl: true, hp: 66, atk: [7, 10], spd: .10, exp: 16, money: 15, loot: .3 },
  beetle: { name: '白天牛', pic: 'mbeet', cols: 3, size: 1, tall: .95, wide: .95, crawl: true, hp: 150, atk: [20, 28], spd: .14, exp: 60, money: 50, loot: .6 },
  // 人：man 是用誰的圖（跟我方同一套動作），hits 一次砍幾下
  mil: { name: '市民團員', man: 'mil', hp: 52, atk: [7, 10], spd: .095, exp: 20, money: 18, loot: .4 }, mil2: { name: '市民團員', man: 'mil2', hp: 48, atk: [6, 9], spd: .11, exp: 20, money: 18, loot: .4 },
  mil3: { name: '市民團員', man: 'mil3', hp: 50, atk: [6, 10], spd: .10, exp: 20, money: 18, loot: .4 },
  des: { name: '迪斯伯特', man: 'des', hp: 130, atk: [7, 9], hits: 2, spd: .10, exp: 60, money: 60, loot: 0, glow: 0xffe9b0 },
  // 回到市民團那次：老朋友們
  zhen: { name: '阿真', man: 'mil2', hp: 250, atk: [14, 20], spd: .125, exp: 130, money: 0, loot: 0 }, fei: { name: '菲莉', man: 'mil', hp: 170, atk: [12, 17], spd: .13, exp: 90, money: 0, loot: 0 }, sun: { name: '孫', man: 'mil3', hp: 180, atk: [13, 18], spd: .115, exp: 90, money: 0, loot: 0 },
  bk: { name: '黑騎士', man: 'bk', hp: 200, atk: [25, 32], spd: .10, exp: 60, money: 40, loot: .3, arc: 2.8, glow: 0xc0c8ff }, kris: { name: '克里斯', man: 'kris', hp: 9999, atk: [64, 80], hits: 2, spd: .22, exp: 0, money: 0, loot: 0, arc: 3.4, glow: 0xff5a5a },
};
