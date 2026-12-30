// 戰鬥的數值：人物、特技、道具、敵人。設定集（docs/game_guide.html）也讀這一份，改這裡兩邊一起變
export const F = { idle: 0, run: 4, a: 16, b: 19, hurt: 22, guard: 23, cast: 24, use: 25, win: 26, down: 27 }, DASH = 12;       // 戰鬥小人的格子；DASH：衝刺一輪幾格
export const STEPS = 24, REST = 49;                                // 地圖小人：走一輪、跑一輪各幾格；第 0 格站著、1～24 走、25～48 跑、49 站著吸氣（tools/art/actors.py 的 N）
export const GAIT = { walk: { at: 1, step: .9 }, run: { at: 1 + STEPS, step: 3.05 } };      // at：從圖集第幾欄開始；step：走一輪（左右各一步）前進多少。照原作：跑一輪約 0.73 秒、跨出兩個多身高；慢走步子小
export const RUN = 4.2, STROLL = 1.4;                              // 每秒走多遠；原作在地圖上一律用跑的
export const SLOW = 1 / 3, CHAIN = 1.35, STEP = .14;          // 選指令時的快慢；幾秒內接著打中算連擊；每多一下傷害加多少
export const SKILLS = {
  steal: { name: '神偷術', ap: 2, xp: 5, tip: '摸走敵人身上的東西，不會傷到牠' },
  four: { name: '四連擊', ap: 10, xp: 30, tip: '蓄滿力氣，雙刀連斬四下' },
  focus: { name: '聚氣術', ap: 10, xp: 0, self: true, tip: '靜下心聚氣，XP 增加 50' },
};
export const ITEMS = { heal: { name: '恢復劑', hp: 30, tip: '恢復 30 點 HP' }, revive: { name: '甦生藥', up: .5, tip: '讓倒下的人站起來，恢復一半 HP' } };
export const newParty = () => ({ money: 0, bag: { heal: 0, revive: 0 }, list: [
  { id: 'patia', name: '派蒂亞', lv: 4, exp: 0, hp: 35, hpMax: 35, ap: 20, apMax: 20, xp: 0, atk: 20, hits: 1, spd: .205, skills: ['steal'] },
  { id: 'doulun', name: '多倫', lv: 4, exp: 0, hp: 63, hpMax: 63, ap: 18, apMax: 18, xp: 0, atk: 13, hits: 2, spd: .178, skills: ['four', 'focus'] },
] });
export const need = lv => Math.floor(49 * 1.5 ** (lv - 4));          // 升下一級要的經驗值，跟原作一樣：49、73、110……
export const FOES = {
  big: { name: '大巴宜', size: 1, hp: 150, atk: [3, 5], spd: .125, exp: 30, money: 20, loot: 0 },
  blue: { name: '青巴宜', size: .60, tint: 0x9db4ff, hp: 30, atk: [4, 6], spd: .105, exp: 10, money: 10, loot: .25 },
  gold: { name: '黃巴宜', size: .60, tint: 0xffd66e, hp: 38, atk: [5, 8], spd: .125, exp: 12, money: 11, loot: .35 },
  red: { name: '紅巴宜', size: .64, tint: 0xff8f7a, hp: 46, atk: [7, 10], spd: .14, exp: 14, money: 12, loot: .4 },
};
