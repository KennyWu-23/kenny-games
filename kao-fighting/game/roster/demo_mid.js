// 測試用人物：標準身材、長髮。
KAO.addFighter({
  id: 'demo_mid', name: '標準型', title: '測試用：標準身材', draft: true,
  body: { cm: 162, head: 1, build: 0.92, belly: 0, arms: 1, legs: 1.04 },
  head: { skin: '#f6d2b0', hair: '#4a2c22', style: 'long' },
  outfit: { top: '#d8607a', bottom: '#4a5a80', shoes: '#ffffff', sleeve: 'short', pants: 'long' },
  stats: { hp: 100, power: 0.9, speed: 1.02, jump: 1 },
  skills: { '623P': KAO.special('rise', { name: '衝天拳' }), '236236P': KAO.special('superRise', { name: '超級衝天拳' }) },   // 下前＋拳沒寫，就是共用的氣功彈
  lines: { win: '測試用的勝利台詞' },
});
