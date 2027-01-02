// Sprint 02～04 每個步驟的開關（只管 assets/hd/ 那幾個兩倍細的人）：哪一步不要，改成 false 再建置一次，就只退回那一步，其他照常
export const STEP = {
  shadow: true,      // 1 接地陰影：兩隻鞋底各自的陰影、地上的人形影子（shade.js、feet.js）。關掉＝舊的圓影子＋長條影子
  crisp: true,       // 2 清晰度：人物取樣、輪廓淺邊、超過 1440 高的螢幕自己放大（crisp.js）。關掉＝一般取樣、交給瀏覽器放大
  tone: true,        // 3 色彩融合：帶一點現場光的顏色、收亮部、墊暗部（tone.js）。關掉＝圖片原本的明暗
  facet: true,       // 4 側面立體感：受光、中間、背光、最暗四塊（facet.js）。關掉＝原本的平滑明暗
  view: true,        // 5 俯視的透視：頭肩大一點、腳小一點（depth.js）
  crowd: true,       // 6 重疊時後面的人暗一點（depth.js）
  breath: true,      // 7 站著的呼吸平順起伏（life.js）。關掉＝兩格輪流
  metal: true,       // 8 阿路思的鎧甲有金屬的亮邊（life.js）
  round: true,       // 9 正面、背面的明暗柔一點，不要從中間切成兩半（actor.js）
  clear: true,       // 10 左上角的陽光收在角落，不要一路罩到畫面中間、把人洗白（post.js）；場景的薄霧在人身上只上四成，暗部才不會浮起來（actor.js）
};
