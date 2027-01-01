// 檢查地圖怎麼相連（在遊戲裡執行，見 links.sh）：從每個進來的地方出發，出口、寶箱、怪物、站著的人都要走得到；落點不可以卡在牆裡，也不可以一進來就又踩到出口
(async want => {
  const g = __sw.g; g.done.fort = 1; const M = g.maps, out = [], say = (k, t) => out.push(`${k}：${t}`), S = .25, key = (x, z) => Math.round(x / S) + ',' + Math.round(z / S);
  const list = want.length ? want : ['forest', 'camp', 'vale', 'yard', 'town', 'east', 'outfall', 'swest', 'sroad', 'sebis', 'uritt', 'hill', 'crag', 'crest', 'gypsy', 'glen', 'moor', 'blue', 'dry'].filter(k => M[k]);
  for (const k of list) {
    await g.need(k); g.fill(k, true); const m = g[k], o = M[k], starts = Object.entries(M).flatMap(([f, q]) => (q.exits || []).filter(e => e.to === k && e.at).map(e => [f, ...e.at])); if (!starts.length) { say(k, '沒有路進來'); continue; }
    const seen = new Map(), todo = [[starts[0][1], starts[0][2]]]; while (todo.length) { const [x, z] = todo.pop(), q = key(x, z); if (seen.has(q) || Math.abs(x) > 60 || Math.abs(z) > 60 || !m.walkable(x, z)) continue; seen.set(q, [x, z]); for (const [a, b] of [[S, 0], [-S, 0], [0, S], [0, -S]]) todo.push([Math.round(x / S) * S + a, Math.round(z / S) * S + b]); }
    const cells = [...seen.values()], near = (x, z, r) => cells.some(([a, b]) => Math.hypot(a - x, b - z) < r);
    for (const [f, x, z] of starts) { if (!m.walkable(x, z)) say(k, `從 ${f} 進來的落點走不動 ${x},${z}`); else if (!near(x, z, .5)) say(k, `從 ${f} 進來的落點跟其他地方不通`); const king = g.done.king; if (f === 'cap') g.done.king = 1; const e = o.exits.find(e => e.on({ x, z })); g.done.king = king; if (e) say(k, `從 ${f} 一進來就踩到出口 ${e.to || e.id}`); }
    for (const e of o.exits || []) { const n = e.id || e.to; if (!cells.some(([x, z]) => [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].some(([a, b]) => e.on({ x: x + a, z: z + b })))) say(k, `走不到出口 ${n}`); if (e.back && !near(...e.back, .6)) say(k, `出口 ${n} 擋下來時退回的位置走不到`); if (e.back && e.on({ x: e.back[0], z: e.back[1] })) say(k, `出口 ${n} 退回來還在出口上`); }
    (o.chests || []).forEach(([x, z, , r = 1.5], i) => { if (!near(x, z, r - .1)) say(k, `第 ${i + 1} 個寶箱拿不到 ${x},${z}`); }); (o.herd || []).forEach(([x, z], i) => { if (!near(x, z, .6)) say(k, `第 ${i + 1} 群怪物站在走不到的地方 ${x},${z}`); if (starts.some(s => Math.hypot(s[1] - x, s[2] - z) < 4)) say(k, `第 ${i + 1} 群怪物離入口太近`); });
    for (const a of m.folk || []) { if (a.talk && !near(a.x, a.z, 1.3 + (a.far || 0))) say(k, `${a.npc} 講不到話 ${a.x},${a.z}`); for (const [x, z] of a.path || []) if (!near(x, z, .5)) say(k, `${a.npc} 巡邏的路走不到 ${x},${z}`); }
    for (const [x, z, , r = 1.4] of o.signs || []) if (!near(x, z, r)) say(k, '路標看不到');
  }
  return { maps: list.length, out };
})
