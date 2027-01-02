// 共用的底：命名空間、常數、小工具、人物和場景的登記處。
// 沒有用 ES module，因為點兩下 index.html（file://）時瀏覽器不讓 module 載入；全部掛在 KAO 底下。
const KAO = globalThis.KAO = {
  W: 1280, H: 720,          // 畫面的邏輯大小，實際大小由 main.js 縮放
  FPS: 60,                  // 規則每秒跑 60 格，所有招式都用「格」算
  GROUND: 620,              // 地板在畫面上的高度（鏡頭沒放大時）
  STAGE: 2000,              // 場地寬度，x 從 0 到 2000；y＝0 是地板、往上是負的
  GRAVITY: 0.9,
  BOOST: 1.1,               // 攻擊力提升的時候，傷害乘多少（安妮的活動開跑）
  ROUND_SEC: 60, WINS: 2,   // 一回合 60 秒、先贏兩回合
  SUPER: 100,               // 大絕招要多少氣；一般絕招不用氣
  HOME: { power: 1.1, energy: 20 },   // 主場加成：力氣變幾倍、每回合開場多多少氣（場景的 home 寫是誰的主場）
  ASSETS: 'assets/',        // 設定集在別的資料夾，會改掉這個
  roster: [], stages: [],
};
KAO.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
KAO.lerp = (a, b, k) => a + (b - a) * k;
KAO.ease = k => k * k * (3 - 2 * k);
KAO.sin = d => Math.sin(d * Math.PI / 180);
KAO.cos = d => Math.cos(d * Math.PI / 180);
// 可以重現的亂數：規則裡只准用這個，同一個種子打出來的結果會一模一樣
KAO.rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// 人物沒寫的欄位用這些預設值
const BASE = {
  title: '', draft: false,
  body: { cm: 165, head: 1, build: 1, belly: 0, arms: 1, legs: 1 },
  head: { skin: '#f2caa4', hair: '#2a2224', style: 'short', glasses: false, img: null, scale: 1, dx: 0, dy: 0 },
  outfit: { top: '#4878b0', bottom: '#34394a', shoes: '#f4f1ea', sleeve: 'short', pants: 'long', collar: 'round', watch: false },
  alt: { top: '#b0563f', bottom: '#5a4a3c', shoes: '#33302e' },   // 兩邊選同一個人時，2P 換這套顏色
  stats: { hp: 100, power: 1, speed: 1, jump: 1 },
  moves: {}, lines: { win: '' },
};
KAO.addFighter = def => {
  if (!def.id || !def.name) throw new Error('人物要有 id 和 name');
  if (KAO.roster.some(c => c.id === def.id)) throw new Error('人物 id 重複：' + def.id);
  const c = { ...BASE, ...def };
  for (const k of ['body', 'head', 'outfit', 'alt', 'stats', 'lines']) c[k] = { ...BASE[k], ...def[k] };
  // 招式＝共用招式＋這個人自己改的部分
  c.moves = {}; for (const k in KAO.MOVES) c.moves[k] = { ...KAO.MOVES[k], ...def.moves?.[k] };
  // 絕招：skills 的名字是指令（見 input.js 的 SLOTS）。每個人至少要有遠程和兩招大絕招，沒寫就用共用的
  const skills = { '236P': KAO.special('shot'), '236236P': KAO.special('superShot'), '236236K': KAO.special('superDash'), ...def.skills };
  for (const id in skills) { if (!KAO.SLOTS.some(s => s[0] === id)) throw new Error(`${def.name}：沒有這種指令 ${id}`); c.moves[id] = skills[id]; }
  c.poses = { ...KAO.POSES, ...def.poses };                     // 自己的姿勢；寫同名的就是換掉共用的
  KAO.roster.push(c); return c;
};
KAO.cost = mv => mv.cost ?? (mv.rank > 3 ? KAO.SUPER : 0);
KAO.fighter = id => KAO.roster.find(c => c.id === id);
KAO.addStage = s => KAO.stages.push(s);
