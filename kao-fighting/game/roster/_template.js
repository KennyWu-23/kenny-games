// 人物範本：複製成 roster/名字.js、填好，再到 game/index.html、docs/game_guide.html 各加一行 <script>。沒寫的欄位用預設值（core.js 的 BASE）。
KAO.addFighter({
  id: 'someone',                       // 英文代號，不可重複
  name: '顯示的名字', title: '一句話介紹',
  about: { dl: [['職業', '…']], list: ['外觀：…', '個性：…'] },   // 設定集的介紹
  body: {
    cm: 165,                           // 身高（公分）
    head: 1,                           // 頭的大小：大人 1、小孩 1.05
    build: 1,                          // 胖瘦：瘦 0.85、一般 1、壯 1.2～1.4
    belly: 0,                          // 肚子：0 沒有、1 很圓
    arms: 1, legs: 1,                  // 手腳長短，0.9～1.1
  },
  head: {
    // 頭像：640×640 的去背 PNG，用 tools/heads/ 的程式產生（照 juju.py 改），放在 game/assets/heads/。只有 normal 也可以，其他表情沒有就用 normal
    img: { normal: 'someone.png' /* , attack: '…', hurt: '…', win: '…' */ },
    scale: 1, dx: 0, dy: 0,            // 頭像大小、往前、往下微調（dx、dy 的 1＝半顆頭）
    skin: '#f2caa4', hair: '#2a2224',  // 手腳的膚色；hair、style、glasses 只有還沒放頭像時用
    style: 'short', glasses: false,    // short long bun bald
  },
  outfit: { top: '#4878b0', bottom: '#34394a', shoes: '#f4f1ea', sleeve: 'short', pants: 'long', collar: 'round', watch: false },
  // 袖子 none short long、褲子 short long、領子 round polo；band、low 是上衣中段和下段換別的顏色，可以不寫
  alt: { top: '#b0563f', bottom: '#5a4a3c', shoes: '#33302e' },                                     // 兩邊選同一個人時 2P 的顏色
  stats: { hp: 100, power: 1, speed: 1, jump: 1 },
  // 絕招，名字是指令。全家同一個指令盡量放同一類，換人玩也會打；每個人至少要有兩招遠程
  skills: {
    '236P': KAO.special('shot', { name: '遠程', color: '#7fd4ff' }),       // 下前＋拳：直直飛的遠程
    '214P': KAO.special('shot', { name: '第二招遠程', shot: { speed: 5.4, up: 5, g: 0.5, hop: 10, hops: 4 } }),   // 下後＋拳：不一樣的遠程，例如會彈的
    '236K': KAO.special('dash', { name: '衝撞' }),                         // 下前＋腳
    '623P': KAO.special('rise', { name: '往上打' }),                       // 前下前＋拳
    // '214K'、'623K'：自己的特別招式，可以不寫
    '236236P': KAO.special('superShot', { name: '大絕招' }),               // 下前下前＋拳：遠程的大絕招。superShot superDash superRise
    '236236K': KAO.special('superDash', { name: '第二招大絕招' }),         // 下前下前＋腳：不寫就是衝過去的大絕招；也可以換成自己的（看 juju 的壓哨三分）
  },
  lines: { win: '贏的時候說的話' },
  // moves: { punch: { dmg: 6 } },     // 改這個人的普通招式，欄位見 src/moves.js
  // drawBody(g, m, o) {},             // 在衣服上加圖案，原點是腰、往上是負的
  // drawShoe(g, { ft, tp, cu, F, u, w, o, top, tint }) {},   // 自己的鞋子花紋，看小瓶子的毛毛蟲鞋；鞋底顏色是 outfit 的 sole、鞋子大小是 body 的 feet
  // winProp: { prop },                // 勝利時手上拿的東西，prop 跟招式的道具一樣寫
  // poses: { win: KAO.P(…) },         // 自己的姿勢；道具、喊話等寫法看 juju.js
});
