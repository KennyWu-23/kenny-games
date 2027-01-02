// 設定集的台詞：直接從劇本讀，遊戲改了、重新 build 就會跟著變
import { readLines } from './lines.js';
import scene1 from 'script:scene1.js'; import scene2 from 'script:scene2.js'; import scene3 from 'script:scene3.js'; import scene4 from 'script:scene4.js'; import scene5 from 'script:scene5.js'; import scene6 from 'script:scene6.js';
import scene7 from 'script:scene7.js'; import scene8 from 'script:scene8.js'; import scene9 from 'script:scene9.js'; import scene10 from 'script:scene10.js'; import scene11 from 'script:scene11.js'; import scene12 from 'script:scene12.js';
import scene13 from 'script:scene13.js'; import scene14 from 'script:scene14.js'; import scene15 from 'script:scene15.js'; import scene16 from 'script:scene16.js'; import scene17 from 'script:scene17.js'; import scene18 from 'script:scene18.js';
import scene19 from 'script:scene19.js'; import scene20 from 'script:scene20.js'; import scene21 from 'script:scene21.js'; import scene22 from 'script:scene22.js'; import scene23 from 'script:scene23.js'; import scene24 from 'script:scene24.js';
import scene25 from 'script:scene25.js'; import scene26 from 'script:scene26.js'; import scene27 from 'script:scene27.js'; import scene28 from 'script:scene28.js'; import scene29 from 'script:scene29.js'; import scene30 from 'script:scene30.js';
import scene31 from 'script:scene31.js'; import scene32 from 'script:scene32.js'; import scene33 from 'script:scene33.js'; import scene34 from 'script:scene34.js'; import scene35 from 'script:scene35.js'; import scene36 from 'script:scene36.js';
import scene37 from 'script:scene37.js'; import scene38 from 'script:scene38.js'; import scene39 from 'script:scene39.js'; import scene40 from 'script:scene40.js'; import scene41 from 'script:scene41.js'; import scene42 from 'script:scene42.js';
import scene43 from 'script:scene43.js'; import scene44 from 'script:scene44.js'; import scene45 from 'script:scene45.js'; import scene46 from 'script:scene46.js'; import scene47 from 'script:scene47.js'; import scene48 from 'script:scene48.js';
import scene49 from 'script:scene49.js'; import scene50 from 'script:scene50.js'; import scene51 from 'script:scene51.js'; import scene52 from 'script:scene52.js'; import scene53 from 'script:scene53.js'; import scene54 from 'script:scene54.js';
import scene55 from 'script:scene55.js'; import scene56 from 'script:scene56.js'; import scene57 from 'script:scene57.js'; import scene58 from 'script:scene58.js'; import scene59 from 'script:scene59.js'; import scene60 from 'script:scene60.js';
import scene61 from 'script:scene61.js'; import scene62 from 'script:scene62.js'; import scene63 from 'script:scene63.js'; import scene64 from 'script:scene64.js'; import scene65 from 'script:scene65.js'; import scene66 from 'script:scene66.js';
import scene67 from 'script:scene67.js'; import scene68 from 'script:scene68.js'; import scene69 from 'script:scene69.js'; import scene70 from 'script:scene70.js'; import scene71 from 'script:scene71.js'; import scene72 from 'script:scene72.js';
import scene73 from 'script:scene73.js'; import scene74 from 'script:scene74.js'; import scene75 from 'script:scene75.js'; import scene76 from 'script:scene76.js'; import scene77 from 'script:scene77.js'; import scene78 from 'script:scene78.js';
import scene79 from 'script:scene79.js'; import scene80 from 'script:scene80.js'; import scene81 from 'script:scene81.js'; import scene82 from 'script:scene82.js'; import scene83 from 'script:scene83.js'; import scene84 from 'script:scene84.js';
import scene85 from 'script:scene85.js'; import scene86 from 'script:scene86.js'; import scene87 from 'script:scene87.js'; import scene88 from 'script:scene88.js'; import scene89 from 'script:scene89.js'; import scene90 from 'script:scene90.js';
import scene91 from 'script:scene91.js'; import scene92 from 'script:scene92.js'; import scene93 from 'script:scene93.js'; import scene94 from 'script:scene94.js'; import scene95 from 'script:scene95.js'; import scene96 from 'script:scene96.js';
import siegefolk from 'script:siegefolk.js'; import maxfolk from 'script:maxfolk.js'; import sikafolk from 'script:sikafolk.js'; import spirefolk from 'script:spirefolk.js'; import minefolk from 'script:minefolk.js'; import riftfolk from 'script:riftfolk.js';
import stone from 'script:stone.js'; import fortfolk from 'script:fortfolk.js'; import esderfolk from 'script:esderfolk.js'; import town from 'script:townfolk.js'; import abbey from 'script:abbey.js'; import city from 'script:city.js';
import road from 'script:road.js'; import palace from 'script:palace.js'; import outer from 'script:outer.js'; import capfolk from 'script:capfolk.js'; import sebfolk from 'script:sebfolk.js'; import gypsy from 'script:gypsy.js';
import moorfolk from 'script:moorfolk.js';

const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10, scene11, scene12, scene13, scene14, scene15, scene16, scene17, scene18, scene19, scene20, scene21, scene22, scene23, scene24, scene25, scene26, scene27, scene28, scene29, scene30, scene31, scene32, scene33, scene34, scene35, scene36, scene37, scene38, scene39, scene40, scene41, scene42, scene43, scene44, scene45, scene46, scene47, scene48, scene49, scene50, scene51, scene52, scene53, scene54, scene55, scene56, scene57, scene58, scene59, scene60, scene61, scene62, scene63, scene64, scene65, scene66, scene67, scene68, scene69, scene70, scene71, scene72, scene73, scene74, scene75, scene76, scene77, scene78, scene79, scene80, scene81, scene82, scene83, scene84, scene85, scene86, scene87, scene88, scene89, scene90, scene91, scene92, scene93, scene94, scene95, scene96];
// 居民和機關的台詞：[名字, 劇本]
const FOLK = [['阿德修道院', abbey], ['馬達里', town], ['首都西郊', road], ['首都耶林（晚上）', city], ['地下村、修道院後面', outer], ['首都耶林（白天）', capfolk], ['賽比斯', sebfolk], ['吉普賽人的營地', gypsy], ['東邊的荒野、魔法師的會議場', moorfolk], ['首都被攻擊的那天和之後、火之神', siegefolk], ['馬克斯家、賢人、雷物克樹林', maxfolk], ['首都南門、牧場、西卡拉', sikafolk], ['西光聖塔', spirefolk], ['藍眼要塞', fortfolk], ['羅德索移、埃思德倫', esderfolk], ['第六十八段以後的首都和皇宮、特利密亞山、另一個次元', riftfolk], ['加里德、公墓、礦山', minefolk], ['水之原石（第六十三段以後，可以不看）', stone]];
export const PLACES = FOLK.map(f => f[0]);
const FACEID = { 哈西德: 'hasi', 虎克瑪: 'hukma', 愛利思娜: 'eli', 奇萊: 'kirai', 貝加路思: 'begg', 捷萊特: 'jel', 巴克: 'buck', 賽琳: 'serin', 雲提娜: 'ven', 修米絲: 'hyumi', 卡莉蓮恩: 'kal', 佩莉亞: 'lady', 女人: 'lady', 多倫: 'doulun', 派蒂亞: 'patia', 阿路思: 'alus', 白髮女子: 'lady', 克蕾亞: 'claire2', 奧登巴克: 'oden', 迪斯伯特: 'des', 克里斯: 'kris', 克蕾米歐: 'abbot', 西斯: 'sis', 西娜: 'sina', 宜波特: 'ibote', 菲奧林: 'fion', '　': 'fion', 喬安: 'joan', 堤利安: 'teri', 閃電精靈: 'spark' };

// 第一～九段寫得比較早，格式不一樣
function early(src) {
  const WHO = { dS: ['多倫', 'doulun'], pS: ['派蒂亞', 'patia'], jS: ['吉絲'], iS: ['宜安'], bd: ['多倫', 'doulun'], bp: ['派蒂亞', 'patia'], aS: ['阿路思', 'alus'], kaS: ['騎士'], kbS: ['騎士'], kcS: ['騎士隊長'], lS: ['阿路思', 'alus'], wS: ['白髮女子', 'lady'], cS: ['克蕾亞', 'claire'], rS: ['里歐'], oS: ['奧登巴克', 'oden'], hdS: ['多倫', 'doulun'], hpS: ['派蒂亞', 'patia'], c1S: ['法莉亞教徒'], c2S: ['法莉亞教徒'], c3S: ['法莉亞教徒'] }, out = [];
  for (const m of src.slice(src.indexOf('// ── ')).matchAll(/\/\/ ── (.+)|\b(dS|pS|jS|iS|bd|bp|aS|lS|wS|cS|rS|oS|hdS|hpS|kaS|kbS|kcS|c1S|c2S|c3S)\('((?:[^'\\]|\\.)*)'(?:, '(\w+)')?(?:, '(\w+)')?(?:, \w+)?\)|g\.play\([^']*'([^']*)'|\bread\(\d, '([^']*)'/g)) {
    if (m[1]) { out.push({ head: m[1].split('：')[0] }); continue; } if (m[6]) { out.push({ tip: m[6] }); continue; }
    if (m[7]) { m[2] = 'pS'; m[3] = m[7]; m[5] = 'verse'; }                                   // 唸石碑的詩
    const [who, id] = WHO[m[2]], has = k => m[4] === k || m[5] === k; out.push({ who, id, face: m[4] || 'calm', text: m[3].replace(/\\n/g, '\n'), think: has('think'), soft: has('soft'), verse: m[5] === 'verse' ? '唸石碑' : m[4] === 'poem' ? '唸預言' : '' });
  }
  return out;
}
const memo = {}, late = src => readLines(src).map(o => o.who ? { ...o, id: FACEID[o.who] } : o);
// 第幾段（數字）或第幾個地方（f0、f1…）的台詞：[{ head }、{ tip }、{ ask }、{ who, id, face, text, think, soft, verse }]
export const script = k => memo[k] ||= typeof k === 'string' ? late(FOLK[+k.slice(1)][1].replace(/\/\/ ── .*/g, '')) : k < 10 ? early(SCENES[k - 1]) : late(SCENES[k - 1]);
