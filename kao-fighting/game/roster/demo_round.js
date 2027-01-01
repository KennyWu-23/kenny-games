// 測試用人物：壯、有肚子。
KAO.addFighter({
  id: 'demo_round', name: '圓滾滾', title: '測試用：壯、有肚子', draft: true,
  body: { cm: 170, head: 1, build: 1.35, belly: 1, arms: 1, legs: 0.94 },
  head: { skin: '#e8b88e', hair: '#55504e', style: 'bald' },
  outfit: { top: '#e0a03a', bottom: '#5a4a3c', shoes: '#3a3434', sleeve: 'short', pants: 'short' },
  stats: { hp: 106, power: 1.04, speed: 0.9, jump: 0.92 },
  skills: { '236K': KAO.special('dash', { name: '飛身撞' }), '236236P': KAO.special('superShot') },
  lines: { win: '測試用的勝利台詞' },
});
