// 測試用人物：小朋友，頭大身體小。
KAO.addFighter({
  id: 'demo_kid', name: '小朋友', title: '測試用：矮、頭大', draft: true,
  body: { cm: 115, head: 1.05, build: 0.95, belly: 0.15, arms: 1, legs: 1 },
  head: { skin: '#f9d9ba', hair: '#3a2620', style: 'bun' },
  outfit: { top: '#6cb56a', bottom: '#d8604a', shoes: '#f2d24a', sleeve: 'short', pants: 'short' },
  stats: { hp: 104, power: 1.1, speed: 1.2, jump: 1.12 },
  skills: { '236K': KAO.special('dash', { name: '火箭頭槌', dmg: 12 }), '236236P': KAO.special('superShot', { name: '超級大哭', color: '#ffb0d0' }) },
  lines: { win: '測試用的勝利台詞' },
});
