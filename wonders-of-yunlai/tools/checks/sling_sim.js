// node sling_sim.js ["速度/判定/忽快忽慢幅度/變速節奏 …"]：彈弓三種難度的命中率。假人看燈籠「現在的位置和速度」抓提前量，加上手的誤差。規則照 game.js 的 updateMini（60 分之 1 秒一格）
const L0 = { 生手: [0.6, 9, 4, 0], 老手: [1, 7, 3, 0], 神射手: [1.5, 5.5, 3, 0.35, 1], '神射手（2026-12-31 以前）': [1.5, 5, 3, 0.6] };
const C = { ...L0 }; if (process.argv[2]) for (const s of process.argv[2].split(' ')) C[s] = s.split('/').map(Number).reduce((a, v, i) => (a[[0, 1, 3, 4][i]] = v, a), [0, 0, 3, 0, 0]);
const P = { 新手: [0.09, 0.2], 一般: [0.06, 0.13], 熟練: [0.035, 0.08] }; // 按鍵時間誤差（秒）、提前量抓錯的比例
let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R())) * Math.cos(6.2832 * R());
function game([spd, win, shots, wob, fr = 2.3], [sT, sV]) {
  const T = [[60, 70], [160, -95], [250, 120]].map(([x, v], i) => ({ x, v: v * spd, ph: i * 2.1, lead: 1 + N() * sV })), dt = 1 / 60; let t = 0, stone = null, hits = 0, plan = 0, side = [];
  t = 0; for (let k = 0; k < 60 * 90 && (shots || stone); k++) {
    t += dt; T.forEach(q => { q.s = q.v * (1 + wob * Math.sin(t * fr + q.ph)); q.x += q.s * dt; if (q.x < 40) { q.x = 40; q.v = Math.abs(q.v); } if (q.x > 280) { q.x = 280; q.v = -Math.abs(q.v); } });
    if (stone) { stone.y -= 190 * dt; for (const q of T) if (!q.lit && Math.abs(q.x - 168) < win && Math.abs(stone.y - 40) < 7) { q.lit = 1; hits++; stone.y = 0; } if (stone.y < 30) { stone = null; T.forEach(q => q.lead = 1 + N() * sV); } }
    if (plan && t >= plan && !stone) { stone = { y: 128 }; shots--; plan = 0; }
    T.forEach((q, i) => { const e = q.x + q.s * 0.463 * q.lead - 168, was = side[i]; side[i] = Math.sign(e); if (t > 1.2 && !q.lit && !stone && !plan && shots && was && was !== side[i] && Math.sign(q.s) === side[i]) plan = t + Math.max(0, 0.12 + N() * sT) - 0.12; });
  } return hits;
}
const K = 3000; console.log('難度'.padEnd(16), Object.keys(P).map(k => k + '：每盞／三盞全中').join('   '));
for (const [n, c] of Object.entries(C)) console.log(n.padEnd(16), Object.values(P).map(p => { let h = 0, a = 0; for (let i = 0; i < K; i++) { const g = game(c, p); h += g; a += g === 3; } return `${(h / K / 3 * 100).toFixed(0)}%／${(a / K * 100).toFixed(0)}%`.padEnd(16); }).join(' '));
